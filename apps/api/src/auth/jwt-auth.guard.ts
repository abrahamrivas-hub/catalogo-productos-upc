import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AuthUser, JwtPayload } from './auth-user';

const mutations = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

/** Exige un JWT válido en `Authorization: Bearer` o, en mutaciones, en `body.token`. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>();
    const token = this.extractToken(request);
    if (!token) throw new UnauthorizedException('Falta el token de acceso.');
    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(token);
      request.user = {
        id: payload.sub,
        username: payload.username,
        role: payload.role,
      };
      return true;
    } catch {
      throw new UnauthorizedException('El token es inválido o expiró.');
    }
  }

  private extractToken(request: Request): string | undefined {
    const [scheme, value] = request.headers.authorization?.split(' ') ?? [];
    if (scheme === 'Bearer' && value) return value;
    if (!mutations.has(request.method)) return undefined;
    const body: unknown = request.body;
    if (typeof body === 'object' && body !== null && 'token' in body) {
      const token = (body as { token: unknown }).token;
      if (typeof token === 'string' && token) return token;
    }
    return undefined;
  }
}
