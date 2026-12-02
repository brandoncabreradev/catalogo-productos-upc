import { Injectable } from '@nestjs/common';
import { hash } from 'bcrypt';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PrismaService } from '../database/prisma.service';
import type { Prisma } from '../generated/prisma/client';
import { ImportStatus, Role } from '../generated/prisma/enums';
import { CatalogRow, readCatalog } from './catalog-csv';

const demoUsers = [
  { username: 'admin@prueba.local', password: 'Admin123!', role: Role.ADMIN },
  {
    username: 'manager@prueba.local',
    password: 'Manager123!',
    role: Role.MANAGER,
  },
];

@Injectable()
export class CatalogImportService {
  constructor(private readonly prisma: PrismaService) {}

  async run(path: string) {
    const bytes = await readFile(path);
    const sourceHash = createHash('sha256').update(bytes).digest('hex');
    const rows = readCatalog(bytes);
    const byUpc = new Map<string, CatalogRow[]>();
    for (const row of rows) {
      if (!row.upcCode) continue;
      const group = byUpc.get(row.upcCode) ?? [];
      group.push(row);
      byUpc.set(row.upcCode, group);
    }

    return this.prisma.$transaction(
      async (tx) => {
        const alreadyLoaded = !!(await tx.importRow.findFirst({
          where: { sourceHash },
          select: { id: true },
        }));
        const inserted = {
          categories: 0,
          subcategories: 0,
          products: 0,
          users: 0,
          sourceRows: 0,
        };

        if (!alreadyLoaded) {
          const categories = new Set(
            (await tx.category.findMany({ select: { code: true } })).map(
              ({ code }) => code,
            ),
          );
          const subcategories = new Map(
            (await tx.subCategory.findMany()).map(({ code, categoryCode }) => [
              code,
              categoryCode,
            ]),
          );
          const existingProducts = new Map(
            (
              await tx.product.findMany({
                where: { upcCode: { in: [...byUpc.keys()] } },
              })
            ).map((product) => [product.upcCode, product]),
          );
          const outcomes = rows.map<Prisma.ImportRowCreateManyInput>((row) => ({
            sourceHash,
            rowNumber: row.rowNumber,
            sourceLine: row.sourceLine,
            rawData: row.rawData,
            status: ImportStatus.PENDING,
            reason: row.reason,
            productId: null,
          }));

          for (const [upcCode, group] of byUpc) {
            const [first] = group;
            if (group.some((row) => row.signature !== first.signature)) {
              for (const row of group) {
                const outcome = outcomes[row.rowNumber - 1];
                outcome.reason = [
                  outcome.reason,
                  'UPC en conflicto en el archivo.',
                ]
                  .filter(Boolean)
                  .join(' ');
              }
              continue;
            }
            if (!first.product) continue;
            const { categoryCode, ...product } = first.product;
            const current = existingProducts.get(upcCode);
            const currentCategory = subcategories.get(product.subCategoryCode);
            const outcome = outcomes[first.rowNumber - 1];
            let productId: number | undefined;

            if (current) {
              const identical =
                currentCategory === categoryCode &&
                current.subCategoryCode === product.subCategoryCode &&
                current.upcDescription === product.upcDescription &&
                current.dateAdded.getTime() === product.dateAdded.getTime() &&
                current.updatedDate.getTime() ===
                  product.updatedDate.getTime() &&
                current.addedBy === product.addedBy &&
                current.modifiedBy === product.modifiedBy;
              if (identical) {
                productId = current.id;
              } else {
                outcome.reason = [
                  outcome.reason,
                  'UPC en uso con datos distintos en el catálogo.',
                ]
                  .filter(Boolean)
                  .join(' ');
              }
            } else if (currentCategory && currentCategory !== categoryCode) {
              outcome.reason = [
                outcome.reason,
                'La subcategoría ya pertenece a otra categoría.',
              ]
                .filter(Boolean)
                .join(' ');
            } else {
              if (!categories.has(categoryCode)) {
                await tx.category.create({ data: { code: categoryCode } });
                categories.add(categoryCode);
                inserted.categories++;
              }
              if (!currentCategory) {
                await tx.subCategory.create({
                  data: { code: product.subCategoryCode, categoryCode },
                });
                subcategories.set(product.subCategoryCode, categoryCode);
                inserted.subcategories++;
              }
              const created = await tx.product.create({
                data: product,
                select: { id: true },
              });
              productId = created.id;
              outcome.status = ImportStatus.IMPORTED;
              outcome.productId = created.id;
              inserted.products++;
            }

            if (productId === undefined) continue;
            for (const row of current ? group : group.slice(1)) {
              const duplicate = outcomes[row.rowNumber - 1];
              duplicate.status = ImportStatus.DUPLICATE;
              duplicate.productId = productId;
              duplicate.reason = [
                duplicate.reason,
                'Registro equivalente al producto del catálogo.',
              ]
                .filter(Boolean)
                .join(' ');
            }
          }

          inserted.sourceRows = (
            await tx.importRow.createMany({ data: outcomes })
          ).count;

          for (const { username, password, role } of demoUsers) {
            if (
              await tx.user.findUnique({
                where: { username },
                select: { id: true },
              })
            )
              continue;
            await tx.user.create({
              data: { username, passwordHash: await hash(password, 12), role },
            });
            inserted.users++;
          }
        }

        const statuses = await tx.importRow.groupBy({
          by: ['status'],
          where: { sourceHash },
          _count: { _all: true },
        });
        const counts = new Map(
          statuses.map(({ status, _count }) => [status, _count._all]),
        );
        return {
          sourceHash,
          alreadyLoaded,
          inserted,
          catalog: {
            categories: await tx.category.count(),
            subcategories: await tx.subCategory.count(),
            products: await tx.product.count(),
            users: await tx.user.count(),
          },
          sourceRows: {
            total: statuses.reduce((sum, { _count }) => sum + _count._all, 0),
            imported: counts.get(ImportStatus.IMPORTED) ?? 0,
            duplicates: counts.get(ImportStatus.DUPLICATE) ?? 0,
            pending: counts.get(ImportStatus.PENDING) ?? 0,
          },
        };
      },
      { timeout: 20_000 },
    );
  }
}
