import { UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';
import type { PrismaService } from '../database/prisma.service';
import { Role } from '../generated/prisma/enums';
import { AuthService } from './auth.service';

jest.mock('bcrypt', () => ({ compare: jest.fn() }));
jest.mock('@nestjs/jwt', () => ({ JwtService: jest.fn() }));
jest.mock('../database/prisma.service', () => ({ PrismaService: jest.fn() }));

describe('AuthService', () => {
  const database = { user: { findUnique: jest.fn() } };
  const jwt = { signAsync: jest.fn() };
  const comparePassword = jest.mocked(compare);
  const auth = new AuthService(
    database as unknown as PrismaService,
    jwt as unknown as JwtService,
  );
  const credentials = { username: 'user@prueba.local', password: 'password' };
  const passwordHash = 'stored-hash';

  beforeEach(() => jest.resetAllMocks());

  it.each([Role.ADMIN, Role.MANAGER])(
    'authenticates valid credentials and signs a JWT for %s',
    async (role) => {
      database.user.findUnique.mockResolvedValue({ id: 7, role, passwordHash });
      comparePassword.mockResolvedValue(true);
      jwt.signAsync.mockResolvedValue('signed-token');

      await expect(auth.login(credentials)).resolves.toEqual({
        accessToken: 'signed-token',
      });
      expect(database.user.findUnique).toHaveBeenCalledWith({
        where: { username: credentials.username },
        select: { id: true, role: true, passwordHash: true },
      });
      expect(comparePassword).toHaveBeenCalledWith(
        credentials.password,
        passwordHash,
      );
      expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 7, role });
    },
  );

  it('rejects a wrong password without issuing a token', async () => {
    database.user.findUnique.mockResolvedValue({
      id: 7,
      role: Role.ADMIN,
      passwordHash,
    });
    comparePassword.mockResolvedValue(false);

    await expect(auth.login(credentials)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('rejects an unknown username after a password comparison', async () => {
    database.user.findUnique.mockResolvedValue(null);
    comparePassword.mockResolvedValue(false);

    await expect(auth.login(credentials)).rejects.toThrow(
      'Credenciales inválidas.',
    );
    expect(comparePassword).toHaveBeenCalledTimes(1);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });
});
