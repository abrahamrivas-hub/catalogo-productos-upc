import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { PrismaService } from '../database/prisma.service';
import type { JwtPayload } from './auth-user';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  /** Valida las credenciales y emite el JWT; cualquier fallo da el mismo 401. */
  async login(username: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { username } });
    const valid = user ? await compare(password, user.passwordHash) : false;
    if (!user || !valid) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos.');
    }
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };
    return {
      token: await this.jwt.signAsync(payload),
      user: { username: user.username, role: user.role },
    };
  }
}
