import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import type { Response } from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/database/prisma.service';
import type {
  Category,
  Prisma,
  Subcategory,
  User,
} from '../src/generated/prisma/client';
import type { ProductWithSubcategory } from '../src/products/product.response';

export const productInput = {
  upcCode: '010433218194',
  upcDescription: 'Leche',
  categoryCode: 'LAC',
  subCategoryCode: 'LAC-LEC',
};

export const product: ProductWithSubcategory = {
  id: 1,
  sourceId: null,
  upcCode: productInput.upcCode,
  upcDescription: productInput.upcDescription,
  subcategoryCode: productInput.subCategoryCode,
  subcategory: { code: 'LAC-LEC', categoryCode: 'LAC' },
  dateAdded: new Date('2026-12-03T20:00:00.123Z'),
  updatedDate: new Date('2026-12-03T21:00:00.987Z'),
  addedBy: 'administrador',
  modifiedBy: 'administrador',
};

export function createPrismaMock() {
  return {
    user: {
      findUnique: jest.fn<Promise<User | null>, [Prisma.UserFindUniqueArgs]>(),
    },
    product: {
      findMany: jest.fn<
        Promise<ProductWithSubcategory[]>,
        [Prisma.ProductFindManyArgs]
      >(),
      findUnique: jest.fn<
        Promise<ProductWithSubcategory | null>,
        [Prisma.ProductFindUniqueArgs]
      >(),
      create: jest.fn<
        Promise<ProductWithSubcategory>,
        [Prisma.ProductCreateArgs]
      >(),
      update: jest.fn<
        Promise<ProductWithSubcategory>,
        [Prisma.ProductUpdateArgs]
      >(),
      delete: jest.fn<
        Promise<ProductWithSubcategory>,
        [Prisma.ProductDeleteArgs]
      >(),
    },
    category: {
      findUnique: jest.fn<
        Promise<Category | null>,
        [Prisma.CategoryFindUniqueArgs]
      >(),
    },
    subcategory: {
      findUnique: jest.fn<
        Promise<Subcategory | null>,
        [Prisma.SubcategoryFindUniqueArgs]
      >(),
    },
    $connect: jest.fn<Promise<void>, []>().mockResolvedValue(undefined),
    $disconnect: jest.fn<Promise<void>, []>().mockResolvedValue(undefined),
  };
}

export function useHttpTestApp() {
  let app: INestApplication<Server>;
  let jwt: JwtService;
  let adminToken: string;
  let managerToken: string;
  const prisma = createPrismaMock();
  const previousSecret = process.env.JWT_SECRET;
  const previousExpiry = process.env.JWT_EXPIRES_IN;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'hu-e1-secreto-exclusivo-de-pruebas';
    process.env.JWT_EXPIRES_IN = '8h';
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();
    app = module.createNestApplication<INestApplication<Server>>();
    app.useLogger(false);
    configureApp(app);
    await app.init();
    jwt = app.get(JwtService);
    adminToken = jwt.sign({ sub: 1, username: 'administrador', role: 'admin' });
    managerToken = jwt.sign({ sub: 2, username: 'consulta', role: 'manager' });
  });

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.$connect.mockResolvedValue(undefined);
    prisma.$disconnect.mockResolvedValue(undefined);
    prisma.product.findMany.mockResolvedValue([product]);
    prisma.product.findUnique.mockResolvedValue(product);
    prisma.product.create.mockResolvedValue(product);
    prisma.product.update.mockResolvedValue(product);
    prisma.product.delete.mockResolvedValue(product);
    prisma.category.findUnique.mockResolvedValue({ code: 'LAC' });
    prisma.subcategory.findUnique.mockResolvedValue(product.subcategory);
  });

  afterAll(async () => {
    if (app) await app.close();
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
    if (previousExpiry === undefined) delete process.env.JWT_EXPIRES_IN;
    else process.env.JWT_EXPIRES_IN = previousExpiry;
  });

  return {
    prisma,
    get server() {
      return app.getHttpServer();
    },
    get jwt() {
      return jwt;
    },
    get adminToken() {
      return adminToken;
    },
    get managerToken() {
      return managerToken;
    },
  };
}

export function expectHttpError(
  response: Response,
  statusCode: number,
  path: string,
  error: string,
): string[] {
  const body: unknown = response.body;
  expect(response.status).toBe(statusCode);
  expect(body).toEqual({
    statusCode,
    error,
    message: expect.any(Array),
    path,
    timestamp: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/),
  });
  if (
    typeof body !== 'object' ||
    body === null ||
    !('message' in body) ||
    !Array.isArray(body.message)
  ) {
    throw new Error('El error HTTP debe incluir message como arreglo');
  }
  const messages: unknown[] = body.message;
  expect(messages.length).toBeGreaterThan(0);
  for (const message of messages) expect(typeof message).toBe('string');
  return messages.map(String);
}
