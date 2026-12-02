import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type { Prisma } from '../generated/prisma/client';

const productWithCategory = {
  subCategory: { select: { categoryCode: true } },
} satisfies Prisma.ProductInclude;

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

  async getProduct(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: productWithCategory,
    });
    if (!product) throw new NotFoundException('Producto no encontrado.');
    return presentProduct(product);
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
}
