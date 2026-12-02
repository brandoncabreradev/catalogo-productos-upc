import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { hash } from 'bcrypt';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureCors } from '../src/configure-cors';
import { PrismaService } from '../src/database/prisma.service';
import { Prisma } from '../src/generated/prisma/client';
import { Role } from '../src/generated/prisma/enums';

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError('Internal database details', {
    code,
    clientVersion: 'test',
  });
}

describe('Autenticación y permisos del catálogo (e2e)', () => {
  const secret = 'secret-exclusivo-de-pruebas-automatizadas';
  const jwt = new JwtService({ secret });
  const password = 'Test123!';
  const admin = { id: 1, role: Role.ADMIN, username: 'admin@prueba.local' };
  const manager = {
    id: 2,
    role: Role.MANAGER,
    username: 'manager@prueba.local',
  };
  const date = new Date('2026-01-15T14:30:00Z');
  const product = {
    id: 1,
    upcCode: '010433218194',
    upcDescription: 'Agua',
    subCategoryCode: 'BEB-AGU',
    subCategory: { categoryCode: 'BEB' },
    dateAdded: date,
    updatedDate: date,
    addedBy: 'origen',
    modifiedBy: 'origen',
  };
  const input = {
    upcCode: '000000000123',
    upcDescription: 'Agua mineral',
    categoryCode: 'BEB',
    subCategoryCode: 'BEB-AGU',
  };
  const products = new Map([[product.id, product]]);
  const pageCount =
    jest.fn<(args: { where: Prisma.ProductWhereInput }) => number>();
  const pageRows =
    jest.fn<(args: Prisma.ProductFindManyArgs) => (typeof product)[]>();
  const create = jest.fn(
    ({ data }: { data: Omit<typeof product, 'id' | 'subCategory'> }) => {
      if ([...products.values()].some((row) => row.upcCode === data.upcCode)) {
        throw prismaError('P2002');
      }
      const created = { id: 2, subCategory: product.subCategory, ...data };
      products.set(created.id, created);
      return created;
    },
  );
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;
  let adminToken: string;
  let managerToken: string;
  const healthQuery = jest.fn<() => Promise<unknown>>();

  beforeAll(async () => {
    const passwordHash = await hash(password, 4);
    const users = [admin, manager].map((user) => ({ ...user, passwordHash }));
    const subCategories = [{ code: 'BEB-AGU', categoryCode: 'BEB' }];
    const settings = new Map([
      ['JWT_SECRET', secret],
      ['JWT_EXPIRES_IN', '15m'],
    ]);

    const module = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: (key: string, fallback: string) => settings.get(key) ?? fallback,
        getOrThrow: (key: string) => {
          const value = settings.get(key);
          if (!value) throw new Error(`Missing test setting ${key}`);
          return value;
        },
      })
      .overrideProvider(PrismaService)
      .useValue({
        $queryRaw: healthQuery,
        $transaction: (run: (tx: unknown) => unknown) =>
          run({ product: { count: pageCount, findMany: pageRows } }),
        user: {
          findUnique: ({
            where,
          }: {
            where: { username?: string; id?: number };
          }) =>
            users.find(
              (user) =>
                where.username === user.username || where.id === user.id,
            ) ?? null,
        },
        category: {
          findMany: () => [{ code: 'BEB', name: null }],
          findUnique: ({ where }: { where: { code: string } }) =>
            where.code === 'BEB' ? { subCategories } : null,
        },
        subCategory: {
          findUnique: ({
            where,
          }: {
            where: { code: string; categoryCode: string };
          }) =>
            subCategories.find(
              (sub) =>
                where.code === sub.code &&
                where.categoryCode === sub.categoryCode,
            ) ?? null,
        },
        product: {
          findMany: () => [...products.values()],
          findUnique: ({ where }: { where: { id: number } }) =>
            products.get(where.id) ?? null,
          create,
          update: ({
            where,
            data,
          }: {
            where: { id: number };
            data: Partial<typeof product>;
          }) => {
            const previous = products.get(where.id);
            if (!previous) throw prismaError('P2025');
            if (
              [...products.values()].some(
                (row) => row.id !== where.id && row.upcCode === data.upcCode,
              )
            ) {
              throw prismaError('P2002');
            }
            const updated = { ...previous, ...data, updatedDate: new Date() };
            products.set(where.id, updated);
            return updated;
          },
          delete: ({ where }: { where: { id: number } }) => {
            if (!products.delete(where.id)) throw prismaError('P2025');
          },
        },
      })
      .compile();

    app = module.createNestApplication();
    configureCors(app, ' http://localhost:3001, https://catalogo.example ');
    await app.init();
    http = request(app.getHttpServer());
    adminToken = await login(admin.username);
    managerToken = await login(manager.username);
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('GET /health', () => {
    beforeEach(() => {
      healthQuery.mockReset();
    });

    it('runs SELECT 1 and returns 200 without authentication', async () => {
      healthQuery.mockResolvedValue([{ result: 1 }]);
      await http
        .get('/health')
        .expect('Cache-Control', 'no-store')
        .expect(200, { api: 'up', database: 'up' });
      expect(healthQuery).toHaveBeenCalledTimes(1);
      expect(healthQuery).toHaveBeenCalledWith(['SELECT 1']);
    });

    it('returns 503 without exposing the database error', async () => {
      healthQuery.mockRejectedValue(new Error('Private connection error'));
      await http.get('/health').expect(503, { api: 'up', database: 'down' });
      healthQuery.mockResolvedValue([{ result: 1 }]);
      await http.get('/health').expect(200, { api: 'up', database: 'up' });
    });

    it('times out a pending query and recovers when the query settles', async () => {
      let complete!: (value: unknown) => void;
      healthQuery.mockReturnValue(
        new Promise((resolve) => (complete = resolve)),
      );

      await Promise.all([
        http.get('/health').expect(503, { api: 'up', database: 'down' }),
        http.get('/health').expect(503, { api: 'up', database: 'down' }),
      ]);
      expect(healthQuery).toHaveBeenCalledTimes(1);

      complete([{ result: 1 }]);
      await http.get('/health').expect(200, { api: 'up', database: 'up' });
      expect(healthQuery).toHaveBeenCalledTimes(2);
    });
  });

  describe('GET /products/paginated', () => {
    const path = '/products/paginated';
    const bearer = { type: 'bearer' } as const;

    beforeEach(() => {
      pageCount.mockReset().mockReturnValue(23);
      pageRows.mockReset().mockReturnValue([product]);
    });

    it('requires authentication and uses stable, bounded defaults', async () => {
      await http.get(path).expect(401);
      expect(pageCount).not.toHaveBeenCalled();
      const response = await http
        .get(path)
        .auth(managerToken, bearer)
        .expect(200);
      expect(response.body).toMatchObject({
        items: [{ id: 1, categoryCode: 'BEB' }],
        total: 23,
        page: 1,
        pageSize: 10,
        totalPages: 3,
      });
      expect(pageRows).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
          orderBy: { id: 'asc' },
          skip: 0,
          take: 10,
        }),
      );
    });

    it('counts and reads the same full-catalog filter with literal search', async () => {
      await http
        .get(path)
        .query({ page: 2, pageSize: 5, search: '  A%_  ' })
        .auth(adminToken, bearer)
        .expect(200);
      const match = { contains: 'A\\%\\_', mode: 'insensitive' };
      const where = {
        OR: [
          { upcCode: match },
          { upcDescription: match },
          { subCategoryCode: match },
          { subCategory: { categoryCode: match } },
        ],
      };
      expect(pageCount).toHaveBeenCalledTimes(1);
      expect(pageCount).toHaveBeenCalledWith({ where });
      expect(pageRows).toHaveBeenCalledTimes(1);
      expect(pageRows).toHaveBeenCalledWith(
        expect.objectContaining({ where, skip: 5, take: 5 }),
      );
    });

    it('clamps an out-of-range page and handles empty results', async () => {
      pageCount.mockReturnValue(20);
      const response = await http
        .get(path)
        .query({ page: 3 })
        .auth(adminToken, bearer)
        .expect(200);
      expect(response.body).toMatchObject({
        page: 2,
        totalPages: 2,
        total: 20,
      });
      expect(pageRows).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 10, take: 10 }),
      );
      pageRows.mockClear();
      pageCount.mockReturnValue(0);
      await http
        .get(path)
        .query({ page: 3 })
        .auth(adminToken, bearer)
        .expect(200, {
          items: [],
          page: 1,
          pageSize: 10,
          total: 0,
          totalPages: 0,
        });
      expect(pageRows).not.toHaveBeenCalled();
    });

    it.each([
      'page=0',
      'page=1.5',
      'page=2147483648',
      'page=1&page=2',
      'pageSize=51',
      'pageSize=',
      'pageSize=1e1',
      'search=%00',
      'search=a&search=b',
      'unknown=1',
      `search=${'a'.repeat(121)}`,
    ])('rejects invalid query %s before hitting Prisma', async (query) => {
      await http.get(`${path}?${query}`).auth(managerToken, bearer).expect(400);
      expect(pageCount).not.toHaveBeenCalled();
    });
  });

  async function login(username: string): Promise<string> {
    const response = await http
      .post('/auth/login')
      .send({ username, password })
      .expect('Cache-Control', 'no-store')
      .expect(200);
    const body = response.body as { accessToken: string };
    expect(Object.keys(body)).toEqual(['accessToken']);
    return body.accessToken;
  }

  it('firma tokens con HS256, el rol correcto y 15 minutos de vigencia', () => {
    for (const [user, token] of [
      [admin, adminToken],
      [manager, managerToken],
    ] as const) {
      const { sub, role, iat, exp } = jwt.verify<{
        sub: number;
        role: Role;
        iat: number;
        exp: number;
      }>(token, { algorithms: ['HS256'] });
      expect({ sub, role, lifetime: exp - iat }).toEqual({
        sub: user.id,
        role: user.role,
        lifetime: 900,
      });
    }
  });

  it('responde igual si el usuario no existe o la contraseña es incorrecta', async () => {
    const wrongPassword = await http
      .post('/auth/login')
      .send({ username: admin.username, password: 'incorrecta' })
      .expect(401);
    const unknownUser = await http
      .post('/auth/login')
      .send({ username: 'inexistente@prueba.local', password })
      .expect(401);
    expect(wrongPassword.body).toEqual(unknownUser.body);
  });

  it('rechaza cuerpos incompletos y contraseñas de más de 72 bytes', async () => {
    await http
      .post('/auth/login')
      .send({ username: admin.username })
      .expect(400);
    await http
      .post('/auth/login')
      .send({ username: admin.username, password: 'á'.repeat(37) })
      .expect(400);
  });

  it('exige Bearer y rechaza tokens inválidos, vencidos e incompletos', async () => {
    await http.get('/products').expect(401);
    await http.get('/products').set('X-Jwt-Secret', secret).expect(401);
    const claims = { sub: admin.id, role: admin.role };
    const invalid = [
      'malformado',
      jwt.sign(claims, { secret: 'otra-clave', expiresIn: '15m' }),
      jwt.sign(claims, { expiresIn: -60 }),
      jwt.sign(claims),
      jwt.sign(claims, { algorithm: 'HS384', expiresIn: '15m' }),
      jwt.sign({ ...claims, role: 'UNKNOWN' }, { expiresIn: '15m' }),
    ];
    for (const token of invalid) {
      await http.get('/categories').auth(token, { type: 'bearer' }).expect(401);
    }
  });

  it('permite que ambos roles consulten el catálogo y devuelve 404 para IDs ausentes', async () => {
    for (const token of [adminToken, managerToken]) {
      const bearer = { type: 'bearer' } as const;
      const result = await http
        .get('/products')
        .auth(token, bearer)
        .expect(200);
      expect(result.body).toEqual([
        {
          id: 1,
          upcCode: product.upcCode,
          upcDescription: 'Agua',
          categoryCode: 'BEB',
          subCategoryCode: 'BEB-AGU',
          dateAdded: '2026-01-15T14:30:00Z',
          updatedDate: '2026-01-15T14:30:00Z',
          addedBy: 'origen',
          modifiedBy: 'origen',
        },
      ]);
      await http.get('/products/1').auth(token, bearer).expect(200);
      await http.get('/products/2').auth(token, bearer).expect(404);
      await http.get('/categories').auth(token, bearer).expect(200);
      await http
        .get('/categories/BEB/subcategories')
        .auth(token, bearer)
        .expect(200, [{ code: 'BEB-AGU', categoryCode: 'BEB' }]);
    }
  });

  it('aplica los permisos de rol y reserva las mutaciones al administrador', async () => {
    const bearer = { type: 'bearer' } as const;
    await http.post('/products').send(input).expect(401);
    await http
      .post('/products')
      .auth(managerToken, bearer)
      .send(input)
      .expect(403);
    await http
      .put('/products/1')
      .auth(managerToken, bearer)
      .send(input)
      .expect(403);
    await http.delete('/products/1').auth(managerToken, bearer).expect(403);
    expect(products.get(product.id)).toEqual(product);
  });

  it('permite crear, consultar, editar y eliminar un producto con auditoría del servidor', async () => {
    const bearer = { type: 'bearer' } as const;
    const created = await http
      .post('/products')
      .auth(adminToken, bearer)
      .send(input)
      .expect(201);
    const createdBody = created.body as {
      id: number;
      dateAdded: string;
      updatedDate: string;
    };
    const path = `/products/${createdBody.id}`;
    expect(created.body).toMatchObject({
      ...input,
      addedBy: admin.username,
      modifiedBy: admin.username,
      dateAdded: createdBody.updatedDate,
    });
    expect(createdBody.dateAdded).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/,
    );
    await http
      .get(path)
      .auth(managerToken, bearer)
      .expect(200, created.body as object);
    const changed = { ...input, upcDescription: 'Agua mineral 1 L' };
    const updated = await http
      .put(path)
      .auth(adminToken, bearer)
      .send(changed)
      .expect(200);
    expect(updated.body).toMatchObject({
      ...changed,
      addedBy: admin.username,
      modifiedBy: admin.username,
      dateAdded: createdBody.dateAdded,
    });
    await http.delete(path).auth(adminToken, bearer).expect(204, '');
    await http.get(path).auth(managerToken, bearer).expect(404);
    await http.put(path).auth(adminToken, bearer).send(input).expect(404);
    await http.delete(path).auth(adminToken, bearer).expect(404);
  });

  it('valida el cuerpo completo y protege la auditoría y la clasificación', async () => {
    const bearer = { type: 'bearer' } as const;
    for (const invalid of [
      {},
      { ...input, upcCode: 123456789012 },
      { ...input, upcCode: '12345678901' },
      { ...input, upcCode: '00000000012O' },
      { ...input, upcCode: '000000000123\n' },
      { ...input, upcDescription: '   ' },
      { ...input, categoryCode: 'PAN' },
      { ...input, subCategoryCode: 'SIN-SUB' },
      { ...input, addedBy: 'usuario falso' },
      { ...input, token: 'token en el cuerpo' },
    ]) {
      await http
        .post('/products')
        .auth(adminToken, bearer)
        .send(invalid)
        .expect(400);
    }
    await http
      .put('/products/1')
      .auth(adminToken, bearer)
      .send({ upcCode: input.upcCode })
      .expect(400);
  });

  it('traduce el UPC duplicado a 409 y oculta detalles de errores inesperados', async () => {
    const bearer = { type: 'bearer' } as const;
    const duplicate = { ...input, upcCode: product.upcCode };
    const conflict = await http
      .post('/products')
      .auth(adminToken, bearer)
      .send(duplicate)
      .expect(409);
    expect(conflict.body).toMatchObject({
      message: 'El UPC ya existe en el catálogo.',
    });
    const created = await http
      .post('/products')
      .auth(adminToken, bearer)
      .send(input)
      .expect(201);
    const id = (created.body as { id: number }).id;
    await http
      .put(`/products/${id}`)
      .auth(adminToken, bearer)
      .send(duplicate)
      .expect(409);
    await http.delete(`/products/${id}`).auth(adminToken, bearer).expect(204);

    create.mockImplementationOnce(() => {
      throw new Error('Detalle interno de PostgreSQL');
    });
    const unexpected = await http
      .post('/products')
      .auth(adminToken, bearer)
      .send(input)
      .expect(500);
    expect(unexpected.body).toEqual({
      statusCode: 500,
      message: 'Internal server error',
    });
  });

  it('autoriza preflight de los orígenes configurados', async () => {
    const allowed = await http
      .options('/products/1')
      .set('Origin', 'http://localhost:3001')
      .set('Access-Control-Request-Method', 'DELETE')
      .set('Access-Control-Request-Headers', 'authorization')
      .expect(204)
      .expect('Access-Control-Allow-Origin', 'http://localhost:3001')
      .expect('Access-Control-Allow-Headers', 'Authorization,Content-Type');
    expect(allowed.headers['access-control-allow-methods']).toContain('DELETE');
    const denied = await http
      .options('/products/1')
      .set('Origin', 'https://otro.example')
      .set('Access-Control-Request-Method', 'DELETE');
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });
});
