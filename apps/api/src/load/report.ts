import type { ClassifiedRecord, RecordStatus } from './validation';

export interface Totals {
  products: number;
  categories: number;
  subcategories: number;
  users: number;
  loadRuns: number;
  loadRecords: number;
}

export function countStatuses(
  records: ClassifiedRecord[],
): Record<RecordStatus, number> {
  const counts = { promoted: 0, duplicate: 0, conflict: 0, rejected: 0 };
  for (const record of records) counts[record.status]++;
  return counts;
}

export function printReport(
  records: ClassifiedRecord[],
  before: Totals,
  after: Totals,
  alreadyProcessed: boolean,
  dryRun: boolean,
): void {
  const counts = countStatuses(records);
  console.log(`Modo: ${dryRun ? 'simulación (sin escrituras)' : 'carga'}`);
  console.log(`Registros leídos: ${records.length}`);
  console.log(
    `Nuevos: ${alreadyProcessed ? 0 : records.length}; ya procesados: ${alreadyProcessed ? records.length : 0}`,
  );
  console.log(
    `Promovidos: ${counts.promoted}; duplicados: ${counts.duplicate}; conflictos: ${counts.conflict}; rechazados: ${counts.rejected}`,
  );
  console.log(
    `Conciliación: ${counts.promoted} + ${counts.duplicate} + ${counts.conflict} + ${counts.rejected} = ${records.length}`,
  );
  const labels: Record<keyof Totals, string> = {
    products: 'Productos',
    categories: 'Categorías',
    subcategories: 'Subcategorías',
    users: 'Usuarios',
    loadRuns: 'Corridas',
    loadRecords: 'Registros staging',
  };
  for (const key of Object.keys(labels) as (keyof Totals)[]) {
    console.log(
      `${labels[key]}: ${dryRun ? 'por crear' : 'creados'} ${after[key] - before[key]}; total en base ${dryRun ? before[key] : after[key]}${dryRun ? `; total previsto ${after[key]}` : ''}`,
    );
  }
  console.log('Registros no promovidos:');
  for (const record of records.filter((item) => item.status !== 'promoted')) {
    console.log(
      `Registro ${record.recordNumber} | Id ${record.sourceId} | UPC ${record.fields[2] ?? ''} | ${record.status} | ${record.reasons.join(' ')}`,
    );
  }
}
