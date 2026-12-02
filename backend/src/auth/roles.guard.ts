import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Role } from '../generated/prisma/enums';
import { Public, Roles } from './auth.decorators';
import type { AuthenticatedUser } from './jwt.strategy';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    if (this.reflector.get(Public, handler) !== undefined) return true;

    const roles = this.reflector.getAllAndOverride(Roles, [
      handler,
      context.getClass(),
    ]) ?? [Role.ADMIN];
    const { user, method } = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();

    if (!user || !roles.includes(user.role)) return false;
    return user.role === Role.ADMIN || method === 'GET' || method === 'HEAD';
  }
}
