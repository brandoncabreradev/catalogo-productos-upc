import { ConfigService } from '@nestjs/config';

export function getJwtSecret(config: ConfigService): string {
  const secret = config.getOrThrow<string>('JWT_SECRET');
  if (Buffer.byteLength(secret.trim(), 'utf8') < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 bytes.');
  }
  return secret;
}

export function getJwtLifetime(config: ConfigService): number {
  const value = config.get<string>('JWT_EXPIRES_IN', '1h');
  const match = /^(\d+)([smhd]?)$/.exec(value);
  const units: Record<string, number> = {
    '': 1,
    s: 1,
    m: 60,
    h: 3600,
    d: 86400,
  };
  const seconds = match ? Number(match[1]) * units[match[2]] : NaN;
  if (!Number.isSafeInteger(seconds) || seconds < 1) {
    throw new Error('JWT_EXPIRES_IN debe ser una duración positiva.');
  }
  return seconds;
}
