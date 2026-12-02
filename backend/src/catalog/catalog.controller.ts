import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  Req,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { Roles } from '../auth/auth.decorators';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import { Role } from '../generated/prisma/enums';
import {
  CategoryResponseDto,
  ProductPageResponseDto,
  ProductResponseDto,
  SubcategoryResponseDto,
} from './catalog-response.dto';
import { CatalogService } from './catalog.service';
import { ProductInputDto } from './product-input.dto';
import { ProductPageQueryDto } from './product-page-query.dto';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };
const productInput = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
});

function parseProductId(id: string): number {
  // The catalog uses positive PostgreSQL INTEGER identifiers.
  const productId = Number(id);
  if (!/^[0-9]+$/.test(id) || productId < 1 || productId > 2147483647) {
    throw new NotFoundException('Producto no encontrado.');
  }
  return productId;
}

@Roles([Role.ADMIN, Role.MANAGER])
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token ausente, inválido o vencido.' })
@ApiInternalServerErrorResponse({ description: 'Error inesperado.' })
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('products')
  @ApiTags('Productos')
  @ApiOperation({ summary: 'Listar productos (ADMIN, MANAGER)' })
  @ApiOkResponse({ type: [ProductResponseDto] })
  listProducts() {
    return this.catalog.listProducts();
  }

  @Get('products/paginated')
  @ApiTags('Productos')
  @ApiOperation({ summary: 'Buscar y paginar productos (ADMIN, MANAGER)' })
  @ApiOkResponse({ type: ProductPageResponseDto })
  @ApiBadRequestResponse({ description: 'Parámetros de consulta inválidos.' })
  listProductPage(
    @Query(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    )
    query: ProductPageQueryDto,
  ) {
    return this.catalog.listProductPage(query);
  }

  @Get('products/:id')
  @ApiTags('Productos')
  @ApiOperation({ summary: 'Consultar un producto (ADMIN, MANAGER)' })
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiNotFoundResponse({ description: 'Producto no encontrado.' })
  getProduct(@Param('id') id: string) {
    return this.catalog.getProduct(parseProductId(id));
  }

  @Roles([Role.ADMIN])
  @Post('products')
  @ApiTags('Productos')
  @ApiOperation({ summary: 'Crear un producto (ADMIN)' })
  @ApiCreatedResponse({ type: ProductResponseDto })
  @ApiBadRequestResponse({
    description: 'Datos inválidos o clasificación incompatible.',
  })
  @ApiForbiddenResponse({ description: 'Se requiere el rol ADMIN.' })
  @ApiConflictResponse({ description: 'El UPC ya existe en el catálogo.' })
  createProduct(
    @Body(productInput) input: ProductInputDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.catalog.createProduct(input, request.user.id);
  }

  @Roles([Role.ADMIN])
  @Put('products/:id')
  @ApiTags('Productos')
  @ApiOperation({
    summary: 'Reemplazar los campos editables de un producto (ADMIN)',
  })
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiBadRequestResponse({
    description: 'Datos inválidos o clasificación incompatible.',
  })
  @ApiForbiddenResponse({ description: 'Se requiere el rol ADMIN.' })
  @ApiNotFoundResponse({ description: 'Producto no encontrado.' })
  @ApiConflictResponse({ description: 'El UPC ya existe en el catálogo.' })
  updateProduct(
    @Param('id') id: string,
    @Body(productInput) input: ProductInputDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.catalog.updateProduct(
      parseProductId(id),
      input,
      request.user.id,
    );
  }

  @Roles([Role.ADMIN])
  @Delete('products/:id')
  @HttpCode(204)
  @ApiTags('Productos')
  @ApiOperation({ summary: 'Eliminar un producto (ADMIN)' })
  @ApiNoContentResponse({ description: 'Producto eliminado.' })
  @ApiForbiddenResponse({ description: 'Se requiere el rol ADMIN.' })
  @ApiNotFoundResponse({ description: 'Producto no encontrado.' })
  async deleteProduct(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    await this.catalog.deleteProduct(parseProductId(id), request.user.id);
  }

  @Get('categories')
  @ApiTags('Categorías')
  @ApiOperation({ summary: 'Listar categorías (ADMIN, MANAGER)' })
  @ApiOkResponse({ type: [CategoryResponseDto] })
  listCategories() {
    return this.catalog.listCategories();
  }

  @Get('categories/:categoryCode/subcategories')
  @ApiTags('Categorías')
  @ApiOperation({
    summary: 'Listar subcategorías de una categoría (ADMIN, MANAGER)',
  })
  @ApiOkResponse({ type: [SubcategoryResponseDto] })
  @ApiNotFoundResponse({ description: 'Categoría no encontrada.' })
  listSubcategories(@Param('categoryCode') categoryCode: string) {
    return this.catalog.listSubcategories(categoryCode);
  }
}
