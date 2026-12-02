import {
  Body,
  Controller,
  Header,
  HttpCode,
  Post,
  ValidationPipe,
} from '@nestjs/common';
import { Public } from './auth.decorators';
import { AuthService } from './auth.service';
import { LoginDto } from './login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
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
