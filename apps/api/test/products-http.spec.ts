import request from 'supertest';
import { Prisma } from '../src/generated/prisma/client';
import {
  expectHttpError,
  product,
  productInput,
  useHttpTestApp,
} from './http-test-app';

describe('Productos HTTP con AppModule real', () => {
  const context = useHttpTestApp();

  // Comprueba mutaciones del manager: devuelve 403 y no ejecuta create, update ni delete.
  it.each(['post', 'patch', 'delete'] as const)(
    'manager %s products devuelve 403 sin mutaciones',
    async (method) => {
      const path = method === 'post' ? '/products' : '/products/1';
      const response = await request(context.server)
        [method](path)
        .auth(context.managerToken, { type: 'bearer' })
        .send(productInput);
      expectHttpError(response, 403, path, 'Forbidden');
      expect(context.prisma.product.create).not.toHaveBeenCalled();
      expect(context.prisma.product.update).not.toHaveBeenCalled();
      expect(context.prisma.product.delete).not.toHaveBeenCalled();
    },
  );

  // Comprueba lectura del manager: devuelve 200 y el listado serializado de productos.
  it('manager GET products devuelve 200', async () => {
    const response = await request(context.server)
      .get('/products')
      .auth(context.managerToken, { type: 'bearer' })
      .expect(200);
    expect(response.body).toEqual([
      {
        id: 1,
        ...productInput,
        dateAdded: '2026-12-03T20:00:00Z',
        updatedDate: '2026-12-03T21:00:00Z',
        addedBy: 'administrador',
        modifiedBy: 'administrador',
      },
    ]);
    expect(context.prisma.product.findMany).toHaveBeenCalledWith({
      include: { subcategory: true },
      orderBy: { id: 'asc' },
    });
  });

  // Comprueba obligatorios ausentes: devuelve 400 nombrando los tres códigos y no crea productos.
  it('admin POST sin obligatorios devuelve 400 y nombra los campos', async () => {
    const response = await request(context.server)
      .post('/products')
      .auth(context.adminToken, { type: 'bearer' })
      .send({});
    const messages = expectHttpError(response, 400, '/products', 'Bad Request');
    for (const field of ['upcCode', 'categoryCode', 'subCategoryCode']) {
      expect(messages).toEqual(
        expect.arrayContaining([expect.stringContaining(field)]),
      );
    }
    expect(context.prisma.product.create).not.toHaveBeenCalled();
  });

  // Comprueba UPC corto o con letra: devuelve 400 con el mensaje de doce dígitos.
  it.each(['10433218194', '01043321819A'])(
    'admin POST con UPC %s devuelve 400',
    async (upcCode) => {
      const response = await request(context.server)
        .post('/products')
        .auth(context.adminToken, { type: 'bearer' })
        .send({ ...productInput, upcCode });
      expect(
        expectHttpError(response, 400, '/products', 'Bad Request'),
      ).toEqual(['upcCode debe tener exactamente 12 dígitos']);
      expect(context.prisma.product.create).not.toHaveBeenCalled();
    },
  );

  // Comprueba subcategoría de otra categoría: devuelve 400 y no crea productos.
  it('admin POST con subcategoría ajena devuelve 400', async () => {
    context.prisma.subcategory.findUnique.mockResolvedValue({
      code: 'LAC-LEC',
      categoryCode: 'BEB',
    });
    const response = await request(context.server)
      .post('/products')
      .auth(context.adminToken, { type: 'bearer' })
      .send(productInput);
    expect(expectHttpError(response, 400, '/products', 'Bad Request')).toEqual([
      'subCategoryCode no pertenece a categoryCode',
    ]);
    expect(context.prisma.product.create).not.toHaveBeenCalled();
  });

  // Comprueba auditoría enviada al crear: devuelve 201 y persiste usuario del token y fechas del servidor.
  it('admin POST ignora auditoría del cliente y asigna la del servidor', async () => {
    const clientDate = '2000-01-01T00:00:00Z';
    const startedAt = Date.now();
    await request(context.server)
      .post('/products')
      .auth(context.adminToken, { type: 'bearer' })
      .send({
        ...productInput,
        addedBy: 'intruso',
        modifiedBy: 'intruso',
        dateAdded: clientDate,
        updatedDate: clientDate,
      })
      .expect(201);
    const finishedAt = Date.now();
    expect(context.prisma.product.create).toHaveBeenCalledTimes(1);
    const { data } = context.prisma.product.create.mock.calls[0][0];
    expect(data).toEqual({
      upcCode: productInput.upcCode,
      upcDescription: productInput.upcDescription,
      subcategoryCode: productInput.subCategoryCode,
      addedBy: 'administrador',
      modifiedBy: 'administrador',
      dateAdded: expect.any(Date),
      updatedDate: expect.any(Date),
    });
    for (const date of [data.dateAdded, data.updatedDate]) {
      if (!(date instanceof Date))
        throw new Error('Se esperaba fecha del servidor');
      expect(date.getTime()).toBeGreaterThanOrEqual(startedAt);
      expect(date.getTime()).toBeLessThanOrEqual(finishedAt);
      expect(date.toISOString()).not.toBe(new Date(clientDate).toISOString());
    }
  });

  // Comprueba auditoría enviada al editar: devuelve 200 y persiste modifiedBy del token y fecha del servidor.
  it('admin PATCH ignora modifiedBy del cliente y asigna el del token', async () => {
    const startedAt = Date.now();
    await request(context.server)
      .patch('/products/1')
      .auth(context.adminToken, { type: 'bearer' })
      .send({ ...productInput, modifiedBy: 'intruso' })
      .expect(200);
    const finishedAt = Date.now();
    expect(context.prisma.product.update).toHaveBeenCalledTimes(1);
    expect(context.prisma.product.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        upcCode: productInput.upcCode,
        upcDescription: productInput.upcDescription,
        subcategoryCode: productInput.subCategoryCode,
        modifiedBy: 'administrador',
        updatedDate: expect.any(Date),
      },
      include: { subcategory: true },
    });
    const { updatedDate } = context.prisma.product.update.mock.calls[0][0].data;
    if (!(updatedDate instanceof Date))
      throw new Error('Se esperaba fecha del servidor');
    expect(updatedDate.getTime()).toBeGreaterThanOrEqual(startedAt);
    expect(updatedDate.getTime()).toBeLessThanOrEqual(finishedAt);
  });

  // Comprueba campos ajenos al DTO, incluida la auditoría con los nombres del PDF: se descartan y no llegan a Prisma.
  it('admin POST con campos desconocidos los descarta', async () => {
    const response = await request(context.server)
      .post('/products')
      .auth(context.adminToken, { type: 'bearer' })
      .send({
        ...productInput,
        unknownField: 'extra',
        DateAdded: '2000-01-01T00:00:00Z',
        AddedBy: 'falso',
      });
    expect(response.status).toBe(201);
    const data = context.prisma.product.create.mock.calls[0][0].data;
    expect(data).not.toHaveProperty('unknownField');
    expect(data).not.toHaveProperty('DateAdded');
    expect(data.addedBy).not.toBe('falso');
  });

  // Comprueba upcCode ausente: el mensaje dice que es obligatorio.
  it('admin POST sin upcCode indica que es obligatorio', async () => {
    const { upcCode: _omitted, ...withoutUpc } = productInput;
    const response = await request(context.server)
      .post('/products')
      .auth(context.adminToken, { type: 'bearer' })
      .send(withoutUpc);
    expect(expectHttpError(response, 400, '/products', 'Bad Request')).toEqual([
      'upcCode es obligatorio',
    ]);
  });

  // Comprueba P2002 real de Prisma al crear o editar: devuelve 409 por UPC duplicado.
  it.each(['post', 'patch'] as const)(
    'admin %s con UPC duplicado devuelve 409',
    async (method) => {
      const duplicate = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '7.10.1',
          meta: { target: ['upc_code'] },
        },
      );
      const mutation =
        method === 'post'
          ? context.prisma.product.create
          : context.prisma.product.update;
      mutation.mockRejectedValueOnce(duplicate);
      const path = method === 'post' ? '/products' : '/products/1';
      const response = await request(context.server)
        [method](path)
        .auth(context.adminToken, { type: 'bearer' })
        .send(productInput);
      expect(expectHttpError(response, 409, path, 'Conflict')).toEqual([
        'upcCode ya existe',
      ]);
      expect(mutation).toHaveBeenCalledTimes(1);
    },
  );

  // Comprueba producto inexistente en lectura, edición y borrado: devuelve 404 sin mutaciones.
  it.each(['get', 'patch', 'delete'] as const)(
    'admin %s con id inexistente devuelve 404',
    async (method) => {
      context.prisma.product.findUnique.mockResolvedValue(null);
      const response = await request(context.server)
        [method]('/products/999')
        .auth(context.adminToken, { type: 'bearer' })
        .send(productInput);
      expect(
        expectHttpError(response, 404, '/products/999', 'Not Found'),
      ).toEqual(['El producto no existe.']);
      expect(context.prisma.product.findUnique).toHaveBeenCalledWith({
        where: { id: 999 },
        include: { subcategory: true },
      });
      expect(context.prisma.product.update).not.toHaveBeenCalled();
      expect(context.prisma.product.delete).not.toHaveBeenCalled();
    },
  );

  // Comprueba id no numérico en lectura, edición y borrado: devuelve 400 antes de consultar Prisma.
  it.each(['get', 'patch', 'delete'] as const)(
    'admin %s con id abc devuelve 400',
    async (method) => {
      const response = await request(context.server)
        [method]('/products/abc')
        .auth(context.adminToken, { type: 'bearer' })
        .send(productInput);
      expect(
        expectHttpError(response, 400, '/products/abc', 'Bad Request'),
      ).toEqual(['id debe ser un número entero positivo']);
      expect(context.prisma.product.findUnique).not.toHaveBeenCalled();
    },
  );

  // Comprueba creación admin: devuelve 201, auditoría del token y fechas UTC sin milisegundos.
  it('admin crea producto con auditoría del token y fechas UTC', async () => {
    context.prisma.product.create.mockImplementation(async ({ data }) => {
      if (
        !(data.dateAdded instanceof Date) ||
        !(data.updatedDate instanceof Date)
      ) {
        throw new Error('La creación debe asignar fechas de servidor');
      }
      return {
        ...product,
        dateAdded: data.dateAdded,
        updatedDate: data.updatedDate,
        addedBy: String(data.addedBy),
        modifiedBy: String(data.modifiedBy),
      };
    });
    const response = await request(context.server)
      .post('/products')
      .auth(context.adminToken, { type: 'bearer' })
      .send(productInput)
      .expect(201);
    expect(response.body).toEqual({
      id: 1,
      ...productInput,
      addedBy: 'administrador',
      modifiedBy: 'administrador',
      dateAdded: expect.stringMatching(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/,
      ),
      updatedDate: expect.stringMatching(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/,
      ),
    });
    expect(context.prisma.product.create).toHaveBeenCalledWith({
      data: {
        upcCode: productInput.upcCode,
        upcDescription: 'Leche',
        subcategoryCode: 'LAC-LEC',
        addedBy: 'administrador',
        modifiedBy: 'administrador',
        dateAdded: expect.any(Date),
        updatedDate: expect.any(Date),
      },
      include: { subcategory: true },
    });
  });

  // Comprueba borrado admin: devuelve 204 sin cuerpo y elimina el id solicitado.
  it('admin elimina producto y devuelve 204 sin cuerpo', async () => {
    const response = await request(context.server)
      .delete('/products/1')
      .auth(context.adminToken, { type: 'bearer' })
      .expect(204);
    expect(response.text).toBe('');
    expect(context.prisma.product.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  // Comprueba error inesperado de Prisma: devuelve 500 genérico sin filtrar el detalle privado.
  it('oculta detalle privado en errores inesperados y devuelve 500', async () => {
    context.prisma.product.findMany.mockRejectedValueOnce(
      new Error('detalle privado'),
    );
    const response = await request(context.server)
      .get('/products')
      .auth(context.adminToken, { type: 'bearer' });
    expect(
      expectHttpError(response, 500, '/products', 'Internal Server Error'),
    ).toEqual(['Error interno del servidor.']);
    expect(response.text).not.toContain('detalle privado');
  });
});
