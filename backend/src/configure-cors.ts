import type { INestApplication } from '@nestjs/common';

export function configureCors(
  app: INestApplication,
  configuredOrigins = process.env.CORS_ORIGINS ?? '',
): void {
  const origins = configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (origins.length === 0) return;

  app.enableCors({
    origin: origins,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  });
}
