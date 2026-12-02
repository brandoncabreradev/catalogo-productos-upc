import {
  Controller,
  Delete,
  Get,
  INestApplication,
  Patch,
  Post,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { hash } from 'bcrypt';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { Roles } from '../src/auth/auth.decorators';
import { PrismaService } from '../src/database/prisma.service';
import { Role } from '../src/generated/prisma/enums';

// Mutations for exercising the real guards without introducing the HU-02 CRUD.
@Roles([Role.ADMIN, Role.MANAGER])
@Controller('test-catalog')
class TestCatalogController {
  @Post()
  create() {
    return { action: 'create' };
  }

  @Patch(':id')
  update() {
    return { action: 'update' };
  }

  @Delete(':id')
  remove() {
    return { action: 'remove' };
  }

  @Roles([Role.ADMIN])
  @Get('admin')
  adminOnly() {
    return { action: 'admin' };
  }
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
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;
  let adminToken: string;
  let managerToken: string;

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
      controllers: [TestCatalogController],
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
        user: {
          findUnique: ({ where }: { where: { username: string } }) =>
            users.find(({ username }) => where.username === username) ?? null,
        },
        category: {
          findMany: () => [{ code: 'BEB', name: null }],
          findUnique: ({ where }: { where: { code: string } }) =>
            where.code === 'BEB' ? { subCategories } : null,
        },
        product: {
          findMany: () => [product],
          findUnique: ({ where }: { where: { id: number } }) =>
            where.id === product.id ? product : null,
        },
      })
      .compile();

    app = module.createNestApplication();
    await app.init();
    http = request(app.getHttpServer());
    adminToken = await login(admin.username);
    managerToken = await login(manager.username);
  });

  afterAll(async () => {
    await app?.close();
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
    for (const [token, allowed] of [
      [managerToken, false],
      [adminToken, true],
    ] as const) {
      await http
        .post('/test-catalog')
        .auth(token, bearer)
        .expect(allowed ? 201 : 403);
      await http
        .patch('/test-catalog/1')
        .auth(token, bearer)
        .expect(allowed ? 200 : 403);
      await http
        .delete('/test-catalog/1')
        .auth(token, bearer)
        .expect(allowed ? 200 : 403);
      await http
        .get('/test-catalog/admin')
        .auth(token, bearer)
        .expect(allowed ? 200 : 403);
    }
  });
});
