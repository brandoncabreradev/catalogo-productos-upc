import {
  Body,
  Controller,
  Header,
  HttpCode,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Public } from './auth.decorators';
import { AuthService } from './auth.service';
import { LoginDto } from './login.dto';

@ApiTags('Autenticación')
@ApiInternalServerErrorResponse({ description: 'Error inesperado.' })
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @ApiOperation({ summary: 'Iniciar sesión y obtener un JWT' })
  @ApiOkResponse({
    description: 'Token de acceso.',
    schema: {
      type: 'object',
      required: ['accessToken'],
      properties: {
        accessToken: { type: 'string', description: 'JWT firmado con HS256.' },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Cuerpo inválido.' })
  @ApiUnauthorizedResponse({ description: 'Credenciales inválidas.' })
  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  login(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    credentials: LoginDto,
  ) {
    return this.auth.login(credentials);
  }
}
