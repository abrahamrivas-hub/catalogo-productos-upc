import { config } from 'dotenv';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { parseCsv } from './parser';
import { classifyRecords } from './validation';
import { printReport, type Totals } from './report';
import { demoUsers, getTotals, persistLoad } from './upsert';

const root = resolve(__dirname, '../../../..');
config({ path: resolve(root, '.env'), quiet: true });

async function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  let dryRun = false;
  let filePath = resolve(root, 'data/productos.csv');
  for (let index = 0; index < args.length; index++) {
    if (args[index] === '--dry-run') dryRun = true;
    else if (
      args[index] === '--file' &&
      args[index + 1] &&
      !args[index + 1].startsWith('--')
    ) {
      filePath = resolve(process.env.INIT_CWD ?? process.cwd(), args[++index]);
    } else
      throw new Error(
        `Argumento inválido: ${args[index]}. Uso: pnpm db:load [--dry-run] [--file ruta]`,
      );
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL es obligatoria.');
  const content = await readFile(filePath);
  const fileHash = createHash('sha256').update(content).digest('hex');
  const records = classifyRecords(parseCsv(content.toString('utf8')));
  console.log(`Archivo: ${filePath}\nSHA-256: ${fileHash}`);

  if (!dryRun) {
    execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
      cwd: resolve(root, 'apps/api'),
      stdio: 'inherit',
    });
  }
  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  try {
    if (!dryRun) {
      const result = await persistLoad(client, fileHash, filePath, records);
      printReport(
        result.records,
        result.before,
        result.after,
        result.alreadyProcessed,
        false,
      );
      return;
    }
    const pool = new Pool({ connectionString });
    let applied: string[];
    let schemaReady: boolean;
    try {
      const tables = await pool.query<{
        migrations: string | null;
        products: string | null;
      }>(
        "SELECT to_regclass('public._prisma_migrations')::text AS migrations, to_regclass('public.products')::text AS products",
      );
      applied = tables.rows[0].migrations
        ? (
            await pool.query<{ migration_name: string }>(
              'SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL',
            )
          ).rows.map((row) => row.migration_name)
        : [];
      schemaReady = tables.rows[0].products !== null;
    } finally {
      await pool.end();
    }
    const migrations = (
      await readdir(resolve(root, 'apps/api/prisma/migrations'), {
        withFileTypes: true,
      })
    )
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    const pending = migrations.filter(
      (migration) => !applied.includes(migration),
    );
    console.log(
      pending.length
        ? `Migraciones pendientes (sin aplicar): ${pending.join(', ')}`
        : 'Migraciones: al día.',
    );
    const before: Totals = schemaReady
      ? await getTotals(client)
      : {
          products: 0,
          categories: 0,
          subcategories: 0,
          users: 0,
          loadRuns: 0,
          loadRecords: 0,
        };
    const existing = schemaReady
      ? await client.loadRun.findUnique({ where: { fileHash } })
      : null;
    if (existing) {
      const saved = await client.loadRecord.findMany({
        where: { fileHash },
        orderBy: { recordNumber: 'asc' },
      });
      printReport(
        saved.map(({ normalizedFields, ...record }) => ({
          ...record,
          fields: normalizedFields,
        })),
        before,
        before,
        true,
        true,
      );
      return;
    }
    const [products, categories, subcategories, users] = schemaReady
      ? await Promise.all([
          client.product.findMany({ select: { upcCode: true } }),
          client.category.findMany({ select: { code: true } }),
          client.subcategory.findMany({ select: { code: true } }),
          client.user.findMany({ select: { username: true } }),
        ])
      : [[], [], [], []];
    const productCodes = new Set(products.map((product) => product.upcCode));
    const categoryCodes = new Set(categories.map((category) => category.code));
    const subcategoryCodes = new Set(
      subcategories.map((subcategory) => subcategory.code),
    );
    for (const record of records.filter(
      (record) => record.status === 'promoted',
    )) {
      productCodes.add(record.fields[2]);
      categoryCodes.add(record.fields[3]);
      subcategoryCodes.add(record.fields[4]);
    }
    const usernames = new Set(users.map((user) => user.username));
    for (const user of demoUsers()) usernames.add(user.username);
    printReport(
      records,
      before,
      {
        products: productCodes.size,
        categories: categoryCodes.size,
        subcategories: subcategoryCodes.size,
        users: usernames.size,
        loadRuns: before.loadRuns + 1,
        loadRecords: before.loadRecords + records.length,
      },
      false,
      true,
    );
  } finally {
    await client.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Error inesperado en la carga.',
  );
  process.exitCode = 1;
});
