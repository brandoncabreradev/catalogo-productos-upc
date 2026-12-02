import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

export class ProductInputDto {
  @ApiProperty({
    example: '000000000123',
    minLength: 12,
    maxLength: 12,
    pattern: '^[0-9]{12}$',
  })
  @IsString()
  @Length(12, 12, { message: 'upcCode debe contener exactamente 12 dígitos.' })
  @Matches(/^[0-9]{12}$/, {
    message: 'upcCode debe contener exactamente 12 dígitos.',
  })
  upcCode!: string;

  @ApiProperty({ example: 'Agua mineral', pattern: '\\S' })
  @IsString()
  @Matches(/\S/, { message: 'upcDescription es obligatoria.' })
  upcDescription!: string;

  @ApiProperty({ example: 'BEB', pattern: '\\S' })
  @IsString()
  @Matches(/\S/, { message: 'categoryCode es obligatorio.' })
  categoryCode!: string;

  @ApiProperty({ example: 'BEB-AGU', pattern: '\\S' })
  @IsString()
  @Matches(/\S/, { message: 'subCategoryCode es obligatorio.' })
  subCategoryCode!: string;
}
