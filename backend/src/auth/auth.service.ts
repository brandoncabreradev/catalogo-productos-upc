import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';
import { PrismaService } from '../database/prisma.service';
import { LoginDto } from './login.dto';

// Keep a bcrypt comparison on both failure paths, with the seed's cost.
const dummyHash =
  '$2b$12$iosi2ZddOJrHGmAd5OZGbugpi.FB2hmV9YVVNxWNym7B9bB/7yZcq';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login({
    username,
    password,
  }: LoginDto): Promise<{ accessToken: string }> {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: { id: true, role: true, passwordHash: true },
    });
    const valid = await compare(password, user?.passwordHash ?? dummyHash);
    if (!user || !valid) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
    });
    return { accessToken };
  }
}
