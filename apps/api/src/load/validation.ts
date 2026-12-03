import type { SourceRecord } from './parser';

export type RecordStatus = 'promoted' | 'duplicate' | 'conflict' | 'rejected';
export interface ClassifiedRecord extends SourceRecord {
  status: RecordStatus;
  reasons: string[];
}

export function isUtcDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value))
    return false;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return false;
  const canonical = value.includes('.')
    ? value.replace(
        /\.(\d+)Z$/,
        (_, fraction: string) => `.${fraction.padEnd(3, '0')}Z`,
      )
    : value.replace('Z', '.000Z');
  return date.toISOString() === canonical;
}

export function classifyRecords(records: SourceRecord[]): ClassifiedRecord[] {
  const winners = new Map<string, SourceRecord>();
  return records.map((record) => {
    const reasons: string[] = [];
    const [
      ,
      ,
      upc = '',
      category = '',
      subcategory = '',
      added = '',
      updated = '',
    ] = record.fields;
    if (record.fields.length !== 9) {
      reasons.push(
        `Se esperaban 9 columnas y se encontraron ${record.fields.length}.`,
      );
    } else {
      if (!/^\d{12}$/.test(upc))
        reasons.push(
          'El UPC debe contener exactamente 12 dígitos, sin correcciones.',
        );
      if (!category) reasons.push('La categoría es obligatoria.');
      if (!subcategory) reasons.push('La subcategoría es obligatoria.');
      if (category && subcategory && !subcategory.startsWith(`${category}-`)) {
        reasons.push('La subcategoría no pertenece a la categoría.');
      }
      if (!isUtcDate(added))
        reasons.push('La fecha de alta debe ser una fecha ISO 8601 UTC real.');
      if (!isUtcDate(updated))
        reasons.push(
          'La fecha de modificación debe ser una fecha ISO 8601 UTC real.',
        );
      if (
        isUtcDate(added) &&
        isUtcDate(updated) &&
        new Date(updated) < new Date(added)
      ) {
        reasons.push('La modificación es anterior al alta.');
      }
    }
    if (reasons.length) return { ...record, status: 'rejected', reasons };
    const winner = winners.get(upc);
    if (winner) {
      const identical =
        JSON.stringify(record.fields) === JSON.stringify(winner.fields);
      return {
        ...record,
        status: identical ? 'duplicate' : 'conflict',
        reasons: [
          `${identical ? 'Duplicado exacto' : 'Conflicto de datos'}: prevalece el registro ${winner.recordNumber} con el mismo UPC.`,
        ],
      };
    }
    winners.set(upc, record);
    return { ...record, status: 'promoted', reasons };
  });
}
