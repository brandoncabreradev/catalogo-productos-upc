import { BadRequestException, ConflictException } from '@nestjs/common';
import type { PrismaService } from '../database/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { Role } from '../generated/prisma/enums';
import { CatalogService } from './catalog.service';

jest.mock('../database/prisma.service', () => ({ PrismaService: jest.fn() }));

const input = {
  upcCode: '010433218194',
  upcDescription: 'Agua mineral',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-AGU',
};

describe('CatalogService product rules', () => {
  const database = {
    user: { findUnique: jest.fn() },
    subCategory: { findUnique: jest.fn() },
    product: { create: jest.fn(), update: jest.fn() },
  };
  const catalog = new CatalogService(database as unknown as PrismaService);

  beforeEach(() => {
    jest.resetAllMocks();
    database.user.findUnique.mockResolvedValue({
      username: 'admin@prueba.local',
      role: Role.ADMIN,
    });
    database.subCategory.findUnique.mockResolvedValue({ code: 'BEB-AGU' });
  });

  const writes = [
    { name: 'create', run: () => catalog.createProduct(input, 1) },
    { name: 'update', run: () => catalog.updateProduct(7, input, 1) },
  ] as const;

  describe.each(writes)('$name', ({ name, run }) => {
    it('rejects a subcategory that does not belong to the selected category', async () => {
      database.subCategory.findUnique.mockResolvedValue(null);

      await expect(run()).rejects.toThrow(BadRequestException);
      expect(database.subCategory.findUnique).toHaveBeenCalledWith({
        where: {
          code: input.subCategoryCode,
          categoryCode: input.categoryCode,
        },
        select: { code: true },
      });
      expect(database.product[name]).not.toHaveBeenCalled();
    });

    it('maps a duplicate UPC to a conflict', async () => {
      database.product[name].mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: 'test',
          meta: { target: ['upcCode'] },
        }),
      );

      await expect(run()).rejects.toThrow(ConflictException);
    });
  });
});
