import { headers, parseCsv } from './parser';
import { classifyRecords, isUtcDate } from './validation';

const valid = [
  '102',
  'Leche',
  '010433218194',
  'LAC',
  'LAC-LEC',
  '2026-03-10T15:20:00Z',
  '2026-04-02T18:45:00Z',
  'autor',
  'editor',
];

function csvRow(fields: string[]): string {
  return fields.map((field) => `"${field.replaceAll('"', '""')}"`).join(',');
}

function classify(...rows: string[][]) {
  return classifyRecords(
    parseCsv([headers.join(','), ...rows.map(csvRow)].join('\n')),
  );
}

describe('Parser CSV y validación de carga', () => {
  it('conserva comas y comillas escapadas y el registro original', () => {
    const fields = [...valid];
    fields[1] = 'Leche, "entera"';
    const [record] = classify(fields);
    expect(record.fields[1]).toBe('Leche, "entera"');
    expect(record.rawText).toBe(csvRow(fields));
    expect(record.status).toBe('promoted');
  });

  it('conserva y rechaza un registro con diez columnas', () => {
    const [record] = classify([...valid, 'extra']);
    expect(record.fields).toHaveLength(10);
    expect(record.status).toBe('rejected');
    expect(record.reasons).toContain(
      'Se esperaban 9 columnas y se encontraron 10.',
    );
  });

  it('preserva los doce caracteres y el cero inicial del UPC', () => {
    const [record] = classify(valid);
    expect(record.fields[2]).toBe('010433218194');
    expect(record.fields[2]).toHaveLength(12);
    expect(record.status).toBe('promoted');
  });

  it.each(['10433218194', '4.24E+11', '32871O122691'])(
    'rechaza el UPC %s sin corregirlo',
    (upc) => {
      const fields = [...valid];
      fields[2] = upc;
      const [record] = classify(fields);
      expect(record.status).toBe('rejected');
      expect(record.fields[2]).toBe(upc);
    },
  );

  it.each(['2026-02-30T10:00:00Z', '15/03/2026 10:00', '2026-03-10T25:00:00Z'])(
    'rechaza la fecha inválida %s',
    (date) => {
      const fields = [...valid];
      fields[5] = date;
      expect(classify(fields)[0].status).toBe('rejected');
      expect(isUtcDate(date)).toBe(false);
    },
  );

  it('admite fecha bisiesta real y rechaza la imposible', () => {
    expect(isUtcDate('2024-02-29T10:00:00Z')).toBe(true);
    expect(isUtcDate('2026-02-29T10:00:00Z')).toBe(false);
  });

  it('rechaza subcategoría incompatible y clasificaciones faltantes', () => {
    for (const [category, subcategory] of [
      ['BEB', 'LAC-LEC'],
      ['', 'LAC-LEC'],
      ['LAC', ''],
    ]) {
      const fields = [...valid];
      fields[3] = category;
      fields[4] = subcategory;
      expect(classify(fields)[0].status).toBe('rejected');
    }
  });

  it('rechaza modificación anterior al alta', () => {
    const fields = [...valid];
    fields[6] = '2025-01-01T00:00:00Z';
    expect(classify(fields)[0].status).toBe('rejected');
  });

  it('normaliza espacios y códigos y admite descripción vacía', () => {
    const fields = [...valid];
    fields[1] = '  ';
    fields[2] = ' 010433218194 ';
    fields[3] = ' lac ';
    fields[4] = ' lac-lec ';
    const [record] = classify(fields);
    expect(record.status).toBe('promoted');
    expect(record.fields.slice(1, 5)).toEqual([
      '',
      '010433218194',
      'LAC',
      'LAC-LEC',
    ]);
  });

  it('gana el primer UPC válido y clasifica duplicados y conflictos', () => {
    const invalid = [...valid];
    invalid[5] = 'imposible';
    const different = [...valid];
    different[1] = 'Otra descripción';
    const records = classify(invalid, valid, valid, different);
    expect(records.map((record) => record.status)).toEqual([
      'rejected',
      'promoted',
      'duplicate',
      'conflict',
    ]);
    expect(records[3].reasons[0]).toContain('registro 2');
  });

  it('promueve el mismo Id con UPC distintos', () => {
    const different = [...valid];
    different[2] = '123456789012';
    expect(classify(valid, different).map((record) => record.status)).toEqual([
      'promoted',
      'promoted',
    ]);
  });

  it('numera registros lógicos aunque una descripción ocupe varias líneas', () => {
    const multiline = [...valid];
    multiline[1] = 'Primera\nsegunda';
    const records = classify(multiline, valid);
    expect(records.map((record) => record.recordNumber)).toEqual([1, 2]);
    expect(records[0].rawText).toContain('Primera\nsegunda');
  });

  it('rechaza encabezado inesperado sin perder columnas silenciosamente', () => {
    expect(() => parseCsv('id,upc\n1,123')).toThrow('encabezado');
  });
});
