import { ApiProperty } from '@nestjs/swagger';
import { ProductInputDto } from './product-input.dto';

export class ProductResponseDto extends ProductInputDto {
  @ApiProperty({ type: 'integer', example: 1 })
  id!: number;

  @ApiProperty({ format: 'date-time', example: '2026-01-15T14:30:00Z' })
  dateAdded!: string;

  @ApiProperty({ format: 'date-time', example: '2026-01-15T14:30:00Z' })
  updatedDate!: string;

  @ApiProperty({ example: 'admin@prueba.local' })
  addedBy!: string;

  @ApiProperty({ example: 'admin@prueba.local' })
  modifiedBy!: string;
}

export class CategoryResponseDto {
  @ApiProperty({ example: 'BEB' })
  code!: string;

  @ApiProperty({ type: String, nullable: true, example: 'Bebidas' })
  name!: string | null;
}

export class SubcategoryResponseDto {
  @ApiProperty({ example: 'BEB-AGU' })
  code!: string;

  @ApiProperty({ example: 'BEB' })
  categoryCode!: string;
}
