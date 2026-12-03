import { hash } from 'bcryptjs';
import type { Prisma, PrismaClient } from '../generated/prisma/client';
import type { ClassifiedRecord } from './validation';
import { countStatuses, type Totals } from './report';

type Database = Prisma.TransactionClient;

export async function getTotals(db: Database): Promise<Totals> {
  const [products, categories, subcategories, users, loadRuns, loadRecords] =
    await Promise.all([
      db.product.count(),
      db.category.count(),
      db.subcategory.count(),
      db.user.count(),
      db.loadRun.count(),
      db.loadRecord.count(),
    ]);
  return { products, categories, subcategories, users, loadRuns, loadRecords };
}

export function demoUsers() {
  return [
    {
      username: 'admin@prueba.local',
      role: 'admin' as const,
      password: process.env.LOAD_ADMIN_PASSWORD ?? 'Admin123!',
    },
    {
      username: 'manager@prueba.local',
      role: 'manager' as const,
      password: process.env.LOAD_MANAGER_PASSWORD ?? 'Manager123!',
    },
  ];
}

export async function persistLoad(
  client: PrismaClient,
  fileHash: string,
  filePath: string,
  records: ClassifiedRecord[],
) {
  const users = await Promise.all(
    demoUsers().map(async ({ password, ...user }) => ({
      ...user,
      passwordHash: await hash(password, 12),
    })),
  );
  return client.$transaction(
    async (db) => {
      await db.$executeRaw`SELECT pg_advisory_xact_lock(71001)`;
      const before = await getTotals(db);
      const existing = await db.loadRun.findUnique({ where: { fileHash } });
      if (existing) {
        const saved = await db.loadRecord.findMany({
          where: { fileHash },
          orderBy: { recordNumber: 'asc' },
        });
        return {
          before,
          after: before,
          alreadyProcessed: true,
          records: saved.map(({ normalizedFields, ...record }) => ({
            ...record,
            fields: normalizedFields,
          })),
        };
      }
      await db.loadRun.create({
        data: { fileHash, filePath, counts: countStatuses(records) },
      });
      for (const record of records) {
        let productId: number | undefined;
        if (record.status === 'promoted') {
          const [
            sourceId,
            upcDescription,
            upcCode,
            categoryCode,
            subcategoryCode,
            dateAdded,
            updatedDate,
            addedBy,
            modifiedBy,
          ] = record.fields;
          await db.category.upsert({
            where: { code: categoryCode },
            create: { code: categoryCode },
            update: {},
          });
          const subcategory = await db.subcategory.upsert({
            where: { code: subcategoryCode },
            create: { code: subcategoryCode, categoryCode },
            update: {},
          });
          if (subcategory.categoryCode !== categoryCode)
            throw new Error(
              `La subcategoría ${subcategoryCode} ya pertenece a otra categoría.`,
            );
          const product = await db.product.upsert({
            where: { upcCode },
            update: {},
            create: {
              sourceId: Number(sourceId),
              upcDescription,
              upcCode,
              subcategoryCode,
              dateAdded: new Date(dateAdded),
              updatedDate: new Date(updatedDate),
              addedBy,
              modifiedBy,
            },
          });
          productId = product.id;
        }
        await db.loadRecord.create({
          data: {
            fileHash,
            recordNumber: record.recordNumber,
            sourceId: record.sourceId,
            rawText: record.rawText,
            normalizedFields: record.fields,
            status: record.status,
            reasons: record.reasons,
            productId,
          },
        });
      }
      for (const user of users) {
        await db.user.upsert({
          where: { username: user.username },
          create: user,
          update: {},
        });
      }
      return {
        before,
        after: await getTotals(db),
        alreadyProcessed: false,
        records,
      };
    },
    { timeout: 30_000 },
  );
}
