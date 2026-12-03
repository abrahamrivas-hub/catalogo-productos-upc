import { hash } from 'bcryptjs';
import request from 'supertest';
import { expectHttpError, useHttpTestApp } from './http-test-app';

describe('Auth HTTP con AppModule real', () => {
  const context = useHttpTestApp();
  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await hash('clave-correcta', 4);
  });

  // Comprueba credenciales válidas: solo accessToken y JWT con identidad y ocho horas de vigencia.
  it('login correcto devuelve accessToken con identidad y expiración de 8h', async () => {
    context.prisma.user.findUnique.mockResolvedValue({
      id: 1,
      username: 'administrador',
      passwordHash,
      role: 'admin',
    });
    const response = await request(context.server)
      .get('/auth/login')
      .query({ username: 'administrador', password: 'clave-correcta' })
      .expect(200);
    const body = response.body as { accessToken: string };
    expect(body).toEqual({ accessToken: expect.any(String) });
    const payload = context.jwt.verify<{
      sub: number;
      username: string;
      role: string;
      iat: number;
      exp: number;
    }>(body.accessToken);
    expect(payload).toEqual({
      sub: 1,
      username: 'administrador',
      role: 'admin',
      iat: expect.any(Number),
      exp: expect.any(Number),
    });
    expect(payload.exp - payload.iat).toBe(8 * 60 * 60);
    expect(context.prisma.user.findUnique).toHaveBeenCalledWith({
      where: { username: 'administrador' },
    });
  });

  // Comprueba clave mala y usuario inexistente: ambos devuelven 401 con el mismo mensaje.
  it.each(['clave mala', 'usuario inexistente'])(
    'login con %s devuelve 401 genérico',
    async (scenario) => {
      context.prisma.user.findUnique.mockResolvedValue(
        scenario === 'clave mala'
          ? { id: 1, username: 'administrador', passwordHash, role: 'admin' }
          : null,
      );
      const response = await request(context.server)
        .get('/auth/login')
        .query({ username: 'administrador', password: 'clave-incorrecta' });
      expect(
        expectHttpError(response, 401, '/auth/login', 'Unauthorized'),
      ).toEqual(['Usuario o contraseña incorrectos.']);
    },
  );

  // Comprueba login sin parámetros: devuelve 400 y nombra username y password.
  it('login sin parámetros devuelve 400', async () => {
    const response = await request(context.server).get('/auth/login');
    const messages = expectHttpError(
      response,
      400,
      '/auth/login',
      'Bad Request',
    );
    expect(messages).toEqual(
      expect.arrayContaining([
        expect.stringContaining('username'),
        expect.stringContaining('password'),
      ]),
    );
    expect(context.prisma.user.findUnique).not.toHaveBeenCalled();
  });

  // Comprueba ausencia de token: devuelve 401 sin consultar productos.
  it('GET products sin token devuelve 401', async () => {
    const response = await request(context.server).get('/products');
    expectHttpError(response, 401, '/products', 'Unauthorized');
    expect(context.prisma.product.findMany).not.toHaveBeenCalled();
  });

  // Comprueba una firma alterada: devuelve 401 sin consultar productos.
  it('GET products con token alterado devuelve 401', async () => {
    const [header, payload, signature] = context.adminToken.split('.');
    const altered = `${header}.${payload}.${signature[0] === 'a' ? 'b' : 'a'}${signature.slice(1)}`;
    const response = await request(context.server)
      .get('/products')
      .auth(altered, { type: 'bearer' });
    expectHttpError(response, 401, '/products', 'Unauthorized');
    expect(context.prisma.product.findMany).not.toHaveBeenCalled();
  });

  // Comprueba X-Jwt-Secret ajeno: no autoriza un token firmado con ese secreto y devuelve 401.
  it('ignora X-Jwt-Secret y rechaza tokens firmados con otro secreto', async () => {
    const foreignSecret = 'secreto-ajeno';
    const token = context.jwt.sign(
      { sub: 1, username: 'administrador', role: 'admin' },
      { secret: foreignSecret },
    );
    const response = await request(context.server)
      .get('/products')
      .set('X-Jwt-Secret', foreignSecret)
      .auth(token, { type: 'bearer' });
    expectHttpError(response, 401, '/products', 'Unauthorized');
    expect(context.prisma.product.findMany).not.toHaveBeenCalled();
  });
});
