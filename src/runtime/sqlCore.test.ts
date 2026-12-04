import { describe, expect, it } from 'vitest';
import { newDb } from '../../tests/helpers/sql';
import { LIMITS } from './limits';
import {
  capRows,
  classify,
  executeSql,
  introspect,
  queryPlan,
  readTableState,
  schemaSignature,
  selectResultStatement,
} from './sqlCore';

const SMALL = { ...LIMITS, timeoutMs: 2000 };

describe('classify', () => {
  it('classifies the first keyword, skipping leading comments', () => {
    expect(classify('SELECT 1')).toBe('read');
    expect(classify('-- hi\nWITH x AS (SELECT 1) SELECT * FROM x')).toBe('read');
    expect(classify('INSERT INTO t VALUES (1)')).toBe('write');
    expect(classify('CREATE TABLE t (a)')).toBe('ddl');
    expect(classify('BEGIN')).toBe('tx');
    expect(classify('PRAGMA table_info(t)')).toBe('read');
  });
});

describe('capRows', () => {
  it('truncates at maxRows and reports it', () => {
    const rows = Array.from({ length: 600 }, (_, i) => [i] as [number]);
    const capped = capRows(rows, { ...SMALL, maxRows: 500 });
    expect(capped.rows).toHaveLength(500);
    expect(capped.truncated.rows).toBe(true);
    expect(capped.truncated.bytes).toBe(false);
  });

  it('truncates by byte budget too', () => {
    const rows = Array.from({ length: 50 }, (_, i) => ['x'.repeat(10_000) + i]);
    const capped = capRows(rows, { ...SMALL, maxRows: 500, maxBytes: 20_000 });
    expect(capped.rows.length).toBeLessThan(50);
    expect(capped.truncated.bytes).toBe(true);
  });
});

describe('executeSql', () => {
  it('returns columns, rows and metadata for a select', async () => {
    const db = await newDb('CREATE TABLE t (a INTEGER, b TEXT); INSERT INTO t VALUES (1, "x");');
    const result = executeSql(db, 'SELECT a, b FROM t', { limits: SMALL });
    expect(result.error).toBeUndefined();
    expect(result.statements).toHaveLength(1);
    expect(result.statements[0]?.columns).toEqual(['a', 'b']);
    expect(result.statements[0]?.rows).toEqual([[1, 'x']]);
    expect(result.statements[0]?.rowCount).toBe(1);
    expect(result.statements[0]?.kind).toBe('read');
    expect(result.sessionChanged).toBe(false);
  });

  it('runs multiple statements and flags session changes', async () => {
    const db = await newDb('CREATE TABLE t (a INTEGER); INSERT INTO t VALUES (1);');
    const result = executeSql(db, 'INSERT INTO t VALUES (2); SELECT COUNT(*) FROM t', {
      limits: SMALL,
    });
    expect(result.error).toBeUndefined();
    expect(result.statements).toHaveLength(2);
    expect(result.statements[1]?.rows).toEqual([[2]]);
    expect(result.sessionChanged).toBe(true);
    expect(result.statements[0]?.kind).toBe('write');
  });

  it('stops at the first error and reports the statement index and fragment', async () => {
    const db = await newDb('CREATE TABLE t (a INTEGER);');
    const result = executeSql(db, 'SELECT 1; SELECT * FROM nope; SELECT 3', { limits: SMALL });
    expect(result.error?.code).toBe('SQL_NO_SUCH_TABLE');
    expect(result.error?.statementIndex).toBe(1);
    expect(result.error?.fragment).toContain('SELECT * FROM nope');
    expect(result.statements).toHaveLength(1);
  });

  it('maps unknown columns to SQL_NO_SUCH_COLUMN', async () => {
    const db = await newDb('CREATE TABLE t (a INTEGER);');
    const result = executeSql(db, 'SELECT zzz FROM t', { limits: SMALL });
    expect(result.error?.code).toBe('SQL_NO_SUCH_COLUMN');
  });

  it('honours the deadline between statements', async () => {
    const db = await newDb('CREATE TABLE t (a INTEGER);');
    const result = executeSql(db, 'SELECT 1; SELECT 2; SELECT 3', {
      limits: SMALL,
      deadline: Date.now() - 1,
    });
    expect(result.error?.code).toBe('TIMEOUT');
    expect(result.statements).toHaveLength(0);
  });

  it('handles an empty script', async () => {
    const db = await newDb();
    const result = executeSql(db, '   -- nothing\n', { limits: SMALL });
    expect(result.statements).toEqual([]);
    expect(result.error).toBeUndefined();
  });

  it('keeps NULL and duplicate rows intact', async () => {
    const db = await newDb("CREATE TABLE t (a); INSERT INTO t VALUES (1), (1), (NULL);");
    const result = executeSql(db, 'SELECT a FROM t', { limits: SMALL });
    expect(result.statements[0]?.rows).toEqual([[1], [1], [null]]);
    expect(result.statements[0]?.rowCount).toBe(3);
  });
});

describe('selectResultStatement', () => {
  it('picks the last statement with columns by default', async () => {
    const db = await newDb('CREATE TABLE t (a INTEGER); INSERT INTO t VALUES (1);');
    const result = executeSql(db, 'SELECT 1 AS x; INSERT INTO t VALUES (2); SELECT a FROM t', {
      limits: SMALL,
    });
    expect(selectResultStatement(result, 'last-with-columns')?.columns).toEqual(['a']);
    expect(selectResultStatement(result, 'last-statement')?.kind).toBe('read');
  });
});

describe('introspect', () => {
  it('describes tables, columns, keys and samples', async () => {
    const db = await newDb(`
      CREATE TABLE pelanggan (id INTEGER PRIMARY KEY, nama TEXT NOT NULL, kota TEXT);
      CREATE TABLE pesanan (id INTEGER PRIMARY KEY, pelanggan_id INTEGER REFERENCES pelanggan(id), total REAL);
      INSERT INTO pelanggan VALUES (1, 'Anisa', 'Bandung'), (2, 'Bima', NULL);
      INSERT INTO pesanan VALUES (1, 1, 100.5);
    `);
    const tables = introspect(db, 5);
    const pelanggan = tables.find((t) => t.name === 'pelanggan');
    expect(pelanggan?.rowCount).toBe(2);
    expect(pelanggan?.columns.map((c) => c.name)).toEqual(['id', 'nama', 'kota']);
    expect(pelanggan?.columns[0]?.pk).toBe(true);
    expect(pelanggan?.columns[1]?.notNull).toBe(true);
    expect(pelanggan?.sample.rows).toHaveLength(2);

    const pesanan = tables.find((t) => t.name === 'pesanan');
    expect(pesanan?.foreignKeys).toEqual([
      { column: 'pelanggan_id', refTable: 'pelanggan', refColumn: 'id' },
    ]);
  });
});

describe('state helpers', () => {
  it('reads table state in a canonical column order', async () => {
    const db = await newDb('CREATE TABLE t (a, b); INSERT INTO t VALUES (2, "y"), (1, "x");');
    const state = readTableState(db, 't');
    expect(state.columns).toEqual(['a', 'b']);
    expect(state.rows).toEqual([
      [1, 'x'],
      [2, 'y'],
    ]);
  });

  it('builds a schema signature that includes constraints', async () => {
    const db = await newDb('CREATE TABLE t (a INTEGER CHECK (a > 0), b TEXT UNIQUE);');
    const sig = schemaSignature(db);
    expect(sig).toContain('t(a:integer');
    expect(sig).toContain('check');
    expect(sig).toContain('unique');
  });

  it('extracts a query plan', async () => {
    const db = await newDb('CREATE TABLE t (a INTEGER); CREATE INDEX idx_a ON t(a);');
    expect(queryPlan(db, 'SELECT * FROM t WHERE a = 1')).toContain('idx_a');
  });
});
