import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  NotContains,
} from 'class-validator';

function positiveInteger(value: unknown): number {
  return typeof value === 'string' && /^[0-9]+$/.test(value)
    ? Number(value)
    : NaN;
}

export class ProductPageQueryDto {
  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: 2147483647,
    default: 1,
  })
  @Transform(({ value }) => positiveInteger(value))
  @IsInt()
  @Min(1)
  @Max(2147483647)
  page = 1;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: 50,
    default: 10,
  })
  @Transform(({ value }) => positiveInteger(value))
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize = 10;

  @ApiPropertyOptional({
    type: String,
    maxLength: 120,
    description: 'Fragmento de UPC, descripción o código de clasificación.',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(120)
  @NotContains('\0')
  search = '';
}
