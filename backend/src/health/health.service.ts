import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type { HealthResponseDto } from './health-response.dto';

const probeTimeoutMs = 2000;

@Injectable()
export class HealthService {
  private pendingProbe?: Promise<unknown>;

  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthResponseDto> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      // Share an outstanding query so probes cannot queue behind a slow connection.
      this.pendingProbe ??= this.prisma.$queryRaw`SELECT 1`.finally(() => {
        this.pendingProbe = undefined;
      });
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(reject, probeTimeoutMs);
      });
      await Promise.race([this.pendingProbe, timeout]);
      return { api: 'up', database: 'up' };
    } catch {
      throw new ServiceUnavailableException({ api: 'up', database: 'down' });
    } finally {
      clearTimeout(timer);
    }
  }
}
