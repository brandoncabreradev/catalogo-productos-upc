import { ApiProperty } from '@nestjs/swagger';
import { IsByteLength, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'admin@prueba.local', minLength: 1, maxLength: 254 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(254)
  username!: string;

  @ApiProperty({
    format: 'password',
    writeOnly: true,
    description: 'Contraseña de 1 a 72 bytes.',
  })
  @IsString()
  @IsByteLength(1, 72)
  password!: string;
}
