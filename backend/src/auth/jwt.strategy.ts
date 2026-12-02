import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Role } from '../generated/prisma/enums';
import { getJwtSecret } from './jwt-settings';

export interface AuthenticatedUser {
  id: number;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: getJwtSecret(config),
      algorithms: ['HS256'],
    });
  }

  validate(payload: unknown): AuthenticatedUser {
    if (typeof payload !== 'object' || payload === null) {
      throw new UnauthorizedException();
    }
    const { sub, role, exp } = payload as Record<string, unknown>;
    if (
      typeof sub !== 'number' ||
      !Number.isSafeInteger(sub) ||
      sub < 1 ||
      (role !== Role.ADMIN && role !== Role.MANAGER) ||
      typeof exp !== 'number' ||
      !Number.isSafeInteger(exp)
    ) {
      throw new UnauthorizedException();
    }
    return { id: sub, role };
  }
}
