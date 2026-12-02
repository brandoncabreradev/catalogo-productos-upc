import { Reflector } from '@nestjs/core';
import { Role } from '../generated/prisma/enums';

export const Public = Reflector.createDecorator();
export const Roles = Reflector.createDecorator<readonly Role[]>();
