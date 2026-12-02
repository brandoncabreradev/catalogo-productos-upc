import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { Role } from '../generated/prisma/enums';
import type { ProductInputDto } from './product-input.dto';
import type { ProductPageQueryDto } from './product-page-query.dto';

const productWithCategory = {
  subCategory: { select: { categoryCode: true } },
} satisfies Prisma.ProductInclude;

const invalidClassification =
  'La subcategoría no pertenece a la categoría indicada.';

function presentProduct({
  subCategory,
  dateAdded,
  updatedDate,
  ...product
}: Prisma.ProductGetPayload<{ include: typeof productWithCategory }>) {
  return {
    ...product,
    categoryCode: subCategory.categoryCode,
    dateAdded: dateAdded.toISOString().replace(/\.\d{3}Z$/, 'Z'),
    updatedDate: updatedDate.toISOString().replace(/\.\d{3}Z$/, 'Z'),
  };
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async listProducts() {
    const products = await this.prisma.product.findMany({
      include: productWithCategory,
      orderBy: { id: 'asc' },
    });
    return products.map(presentProduct);
  }

  async listProductPage({ page, pageSize, search }: ProductPageQueryDto) {
    // Prisma passes contains to LIKE/ILIKE. Escape SQL pattern characters.
    const contains = search.replace(/[\\%_]/g, '\\$&');
    const match = { contains, mode: 'insensitive' } as const;
    const where: Prisma.ProductWhereInput = search
      ? {
          OR: [
            { upcCode: match },
            { upcDescription: match },
            { subCategoryCode: match },
            { subCategory: { categoryCode: match } },
          ],
        }
      : {};

    return this.prisma.$transaction(
      async (tx) => {
        const total = await tx.product.count({ where });
        const totalPages = Math.ceil(total / pageSize);
        const currentPage = Math.min(page, Math.max(1, totalPages));
        const rows = total
          ? await tx.product.findMany({
              where,
              include: productWithCategory,
              orderBy: { id: 'asc' },
              skip: (currentPage - 1) * pageSize,
              take: pageSize,
            })
          : [];
        return {
          items: rows.map(presentProduct),
          total,
          page: currentPage,
          pageSize,
          totalPages,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  async getProduct(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: productWithCategory,
    });
    if (!product) throw new NotFoundException('Producto no encontrado.');
    return presentProduct(product);
  }

  async createProduct(input: ProductInputDto, actorId: number) {
    const username = await this.getAdminUsername(actorId);
    const data = await this.productData(input);
    const now = new Date();
    try {
      const product = await this.prisma.product.create({
        data: {
          ...data,
          dateAdded: now,
          updatedDate: now,
          addedBy: username,
          modifiedBy: username,
        },
        include: productWithCategory,
      });
      return presentProduct(product);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  async updateProduct(id: number, input: ProductInputDto, actorId: number) {
    const username = await this.getAdminUsername(actorId);
    const data = await this.productData(input);
    try {
      const product = await this.prisma.product.update({
        where: { id },
        data: { ...data, modifiedBy: username },
        include: productWithCategory,
      });
      return presentProduct(product);
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  async deleteProduct(id: number, actorId: number): Promise<void> {
    await this.getAdminUsername(actorId);
    try {
      await this.prisma.product.delete({ where: { id } });
    } catch (error) {
      this.handleWriteError(error);
    }
  }

  listCategories() {
    return this.prisma.category.findMany({ orderBy: { code: 'asc' } });
  }

  async listSubcategories(categoryCode: string) {
    const category = await this.prisma.category.findUnique({
      where: { code: categoryCode },
      select: { subCategories: { orderBy: { code: 'asc' } } },
    });
    if (!category) throw new NotFoundException('Categoría no encontrada.');
    return category.subCategories;
  }

  private async productData({
    categoryCode,
    subCategoryCode,
    upcCode,
    upcDescription,
  }: ProductInputDto) {
    const subcategory = await this.prisma.subCategory.findUnique({
      where: { code: subCategoryCode, categoryCode },
      select: { code: true },
    });
    if (!subcategory) throw new BadRequestException(invalidClassification);
    return { upcCode, upcDescription, subCategoryCode };
  }

  private async getAdminUsername(id: number): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { username: true, role: true },
    });
    if (!user) throw new UnauthorizedException();
    if (user.role !== Role.ADMIN) throw new ForbiddenException();
    return user.username;
  }

  private handleWriteError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002')
        throw new ConflictException('El UPC ya existe en el catálogo.');
      if (error.code === 'P2025')
        throw new NotFoundException('Producto no encontrado.');
      if (error.code === 'P2003')
        throw new BadRequestException(invalidClassification);
    }
    throw error;
  }
}
