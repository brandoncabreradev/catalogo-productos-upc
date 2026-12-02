import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { Roles } from '../auth/auth.decorators';
import { Role } from '../generated/prisma/enums';
import { CatalogService } from './catalog.service';

@Roles([Role.ADMIN, Role.MANAGER])
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('products')
  listProducts() {
    return this.catalog.listProducts();
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    // The catalog uses positive PostgreSQL INTEGER identifiers.
    const productId = Number(id);
    if (!/^[0-9]+$/.test(id) || productId < 1 || productId > 2147483647) {
      throw new NotFoundException('Producto no encontrado.');
    }
    return this.catalog.getProduct(productId);
  }

  @Get('categories')
  listCategories() {
    return this.catalog.listCategories();
  }

  @Get('categories/:categoryCode/subcategories')
  listSubcategories(@Param('categoryCode') categoryCode: string) {
    return this.catalog.listSubcategories(categoryCode);
  }
}
