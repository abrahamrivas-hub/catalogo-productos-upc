import type { Role } from '../generated/prisma/client';

/** Usuario autenticado que el guard JWT deja en `request.user`. */
export interface AuthUser {
  id: number;
  username: string;
  role: Role;
}

export interface JwtPayload {
  sub: number;
  username: string;
  role: Role;
}
