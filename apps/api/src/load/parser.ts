import { parse } from 'csv-parse/sync';

export const headers = [
  'Id',
  'UpcDescription',
  'UpcCode',
  'CategoryCode',
  'SubCategoryCode',
  'DateAdded',
  'UpdatedDate',
  'AddedBy',
  'ModifiedBy',
];

export interface SourceRecord {
  recordNumber: number;
  sourceId: string;
  rawText: string;
  fields: string[];
}

export function parseCsv(content: string): SourceRecord[] {
  const rows = parse(content, {
    bom: true,
    raw: true,
    relax_column_count: true,
    skip_empty_lines: false,
  }) as unknown as { record: string[]; raw: string }[];
  const header = rows.shift();
  if (!header || JSON.stringify(header.record) !== JSON.stringify(headers)) {
    throw new Error(
      'El encabezado del CSV no coincide con las nueve columnas esperadas.',
    );
  }
  return rows.map(({ record, raw }, index) => {
    const fields = record.map((value) => value.trim());
    for (const position of [3, 4]) {
      if (fields[position] !== undefined)
        fields[position] = fields[position].toUpperCase();
    }
    return {
      recordNumber: index + 1,
      sourceId: record[0] ?? '',
      rawText: raw,
      fields,
    };
  });
}
