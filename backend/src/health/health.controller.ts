import { Controller, Get, Header } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators';
import { HealthResponseDto } from './health-response.dto';
import { HealthService } from './health.service';

@ApiTags('Salud')
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Public()
  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Comprobar la API y su conexión con PostgreSQL' })
  @ApiOkResponse({
    type: HealthResponseDto,
    example: { api: 'up', database: 'up' },
  })
  @ApiServiceUnavailableResponse({
    type: HealthResponseDto,
    example: { api: 'up', database: 'down' },
  })
  getHealth() {
    return this.health.check();
  }
}
