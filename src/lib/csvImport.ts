/**
 * CSV parsing for import (FR-17, §8.5). Deliberately dependency-free and
 * strict: the preview must show exactly what will be inserted.
 */

export type Delimiter = ',' | ';' | '\t';
export type ColumnType = 'INTEGER' | 'REAL' | 'TEXT';

export interface ParsedCsv {
  delimiter: Delimiter;
  header: string[];
  rows: string[][];
  hadBom: boolean;
}

export const MAX_CSV_BYTES = 10 * 1024 * 1024; // §8.3 L448 — 10 MB starting limit
export const PREVIEW_ROWS = 8;

export function detectDelimiter(text: string): Delimiter {
  const sample = text.slice(0, 20_000).split(/\r?\n/).filter((l) => l.trim().length > 0).slice(0, 5);
  const counts: Record<Delimiter, number> = { ',': 0, ';': 0, '\t': 0 };
  for (const line of sample) {
    for (const delimiter of [',', ';', '\t'] as const) {
      // Count outside quotes only.
      let quoted = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') quoted = !quoted;
        else if (ch === delimiter && !quoted) counts[delimiter] += 1;
      }
    }
  }
  const best = (Object.entries(counts) as [Delimiter, number][]).sort((a, b) => b[1] - a[1])[0]!;
  return best[1] > 0 ? best[0] : ',';
}

/** RFC 4180-ish parser: quotes, doubled quotes, embedded newlines, CRLF. */
export function parseCsv(text: string, delimiter: Delimiter = detectDelimiter(text)): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
      continue;
    }
    if (ch === delimiter) {
      row.push(field);
      field = '';
      continue;
    }
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
      continue;
    }
    field += ch;
  }
  row.push(field);
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  return rows;
}

export function normaliseHeader(raw: string[]): string[] {
  const seen = new Map<string, number>();
  return raw.map((cell, index) => {
    const cleaned = cell
      .replace(/^\uFEFF/, '')
      .trim()
      .replace(/[^\p{L}\p{N}_]+/gu, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60);
    const base = cleaned || `kolom_${index + 1}`;
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base}_${count}`;
  });
}

export function inferType(values: string[]): ColumnType {
  const present = values.filter((v) => v.trim() !== '');
  if (present.length === 0) return 'TEXT';
  if (present.every((v) => /^[+-]?\d+$/.test(v.trim()))) return 'INTEGER';
  if (present.every((v) => /^[+-]?\d*\.?\d+([eE][+-]?\d+)?$/.test(v.trim()))) return 'REAL';
  return 'TEXT';
}

export interface ImportPlan {
  table: string;
  header: string[];
  types: ColumnType[];
  rows: string[][];
  sql: string;
  warnings: string[];
}

export function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

function literal(value: string, type: ColumnType): string {
  if (value.trim() === '') return 'NULL';
  if (type === 'INTEGER' || type === 'REAL') return String(Number(value));
  return `'${value.replace(/'/g, "''")}'`;
}

/**
 * Build the CREATE TABLE + INSERT script. Identifiers are always quoted
 * (§9.1 L493) and empty text becomes NULL explicitly, never silently.
 */
export function planImport(
  rawText: string,
  options: { table: string; delimiter?: Delimiter; hasHeader?: boolean },
): ImportPlan {
  const hadBom = rawText.startsWith('\uFEFF');
  const text = hadBom ? rawText.slice(1) : rawText;
  const delimiter = options.delimiter ?? detectDelimiter(text);
  const all = parseCsv(text, delimiter);
  const warnings: string[] = [];
  if (all.length === 0) throw new Error('IMPORT: file kosong');

  const hasHeader = options.hasHeader ?? true;
  const header = normaliseHeader(hasHeader ? all[0]! : all[0]!.map((_, i) => `kolom_${i + 1}`));
  const body = (hasHeader ? all.slice(1) : all).filter((row) => row.some((c) => c.trim() !== ''));

  const width = header.length;
  for (const [index, row] of body.entries()) {
    if (row.length !== width) {
      throw new Error(
        `IMPORT: baris ${index + 1} punya ${row.length} kolom, header punya ${width}`,
      );
    }
  }
  if (body.length === 0) throw new Error('IMPORT: tidak ada baris data');

  const rawHeader = hasHeader ? all[0]! : header;
  const duplicates = rawHeader.filter((cell, i) => rawHeader.indexOf(cell) !== i);
  if (duplicates.length > 0) {
    warnings.push(`Nama kolom ganda dirapikan: ${[...new Set(duplicates)].join(', ')}`);
  }
  const unsafe = /[^\p{L}\p{N}_ ]/u.test(options.table);
  if (unsafe) warnings.push('Nama tabel mengandung karakter khusus dan akan dikutip.');
  if (hadBom) warnings.push('BOM UTF-8 terdeteksi dan dibuang.');

  const types = header.map((_, columnIndex) => inferType(body.map((row) => row[columnIndex] ?? '')));

  const create = `CREATE TABLE ${quoteIdent(options.table)} (${header
    .map((name, i) => `${quoteIdent(name)} ${types[i]}`)
    .join(', ')});`;
  const inserts = body.map(
    (row) =>
      `INSERT INTO ${quoteIdent(options.table)} (${header
        .map(quoteIdent)
        .join(', ')}) VALUES (${row.map((cell, i) => literal(cell, types[i]!)).join(', ')});`,
  );

  return {
    table: options.table,
    header,
    types,
    rows: body,
    sql: [create, ...inserts].join('\n'),
    warnings,
  };
}
