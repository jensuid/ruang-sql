import { describe, expect, it } from 'vitest';
import { loadSqlJs } from '../../tests/helpers/sql';
import { VISIBLE_SEED } from '../content/datasets';
import { fixtureSeed } from '../content/fixtures';
import { LIMITS } from '../runtime/limits';
import type { CheckSpec } from '../runtime/protocol';
import { runCheck } from './runCheck';

const fixtures = () => [
  { id: 'visible', seedSql: VISIBLE_SEED },
  { id: 'hidden-a', seedSql: fixtureSeed('toko-kecil@1', 'hidden-a') },
];

function spec(over: Partial<CheckSpec>): CheckSpec {
  return {
    solutionSql: 'SELECT nama FROM pelanggan WHERE kota IS NULL',
    fixtures: fixtures(),
    columns: { count: 1, expectNames: false },
    order: 'any',
    resultSelection: 'last-with-columns',
    ...over,
  };
}

async function check(sql: string, over: Partial<CheckSpec> = {}) {
  const SQL = await loadSqlJs();
  return runCheck({ sql, spec: spec(over), SQL, limits: LIMITS });
}

describe('runCheck — happy path', () => {
  it('passes an equivalent query on every fixture', async () => {
    const result = await check('SELECT nama FROM pelanggan WHERE kota IS NULL');
    expect(result.verdict).toBe('pass');
    expect(result.layers.every((l) => l.ok)).toBe(true);
    expect(result.fixtures.map((f) => f.ok)).toEqual([true, true]);
    expect(result.actual?.columns).toEqual(['nama']);
    expect(result.expectedRowCount).toBeGreaterThan(0);
  });

  it('accepts a differently shaped but semantically equal solution', async () => {
    const result = await check(
      'SELECT p.nama FROM pelanggan AS p WHERE NOT (p.kota IS NOT NULL)',
    );
    expect(result.verdict).toBe('pass');
  });

  it('checks column names when the contract demands them', async () => {
    const result = await check('SELECT nama AS orang FROM pelanggan WHERE kota IS NULL', {
      columns: { count: 1, expectNames: true },
    });
    expect(result.verdict).toBe('fail');
    expect(result.layers.find((l) => l.layer === 2)?.code).toBe('EVAL_COLUMN_NAME');
  });
});

describe('runCheck — hardcoding', () => {
  it('passes the visible fixture but fails a hidden one', async () => {
    const hardcoded = 'SELECT nama FROM pelanggan WHERE id IN (5, 17)';
    const result = await check(hardcoded);
    expect(result.verdict).toBe('fail');
    expect(result.fixtures[0]?.ok).toBe(true);
    expect(result.fixtures[1]?.ok).toBe(false);
    expect(result.diagnosis?.code).toBe('EVAL_FIXTURE_ONLY');
    expect(result.layers.find((l) => l.layer === 5)?.ok).toBe(false);
  });
});

describe('runCheck — diagnosis', () => {
  it('flags too many rows', async () => {
    const result = await check('SELECT nama FROM pelanggan');
    expect(result.verdict).toBe('fail');
    const layer = result.layers.find((l) => l.layer === 3);
    expect(layer?.code).toBe('EVAL_ROWS_EXTRA');
    expect(result.diagnosis?.code).toBe('EVAL_ROWS_EXTRA');
  });

  it('accepts a correct LEFT JOIN answer', async () => {
    const solution =
      'SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.id IS NULL';
    const result = await check(solution, { solutionSql: solution });
    expect(result.verdict).toBe('pass');
  });

  it('flags the wrong column count', async () => {
    const result = await check('SELECT id, nama FROM pelanggan WHERE kota IS NULL');
    expect(result.layers.find((l) => l.layer === 2)?.code).toBe('EVAL_COLUMN_COUNT');
  });

  it('flags ordering only when the task requires it', async () => {
    const unordered = 'SELECT DISTINCT kota FROM pelanggan WHERE kota IS NOT NULL';
    const strict = await check(unordered, {
      solutionSql: 'SELECT DISTINCT kota FROM pelanggan WHERE kota IS NOT NULL ORDER BY kota',
      order: 'required',
    });
    expect(strict.layers.find((l) => l.layer === 4)?.code).toBe('EVAL_ORDER');
  });

  it('reports a SQL error as verdict error', async () => {
    const result = await check('SELECT nope FROM pelanggan');
    expect(result.verdict).toBe('error');
    expect(result.layers.find((l) => l.layer === 1)?.ok).toBe(false);
  });

  it('surfaces an invalid reference solution as a contract error', async () => {
    const result = await check('SELECT 1', { solutionSql: 'SELECT * FROM missing_table' });
    expect(result.verdict).toBe('error');
    expect(result.layers[0]?.code).toBe('EVAL_SOLUTION_INVALID');
  });
});

describe('runCheck — state mutations', () => {
  const dml = (): Partial<CheckSpec> => ({
    solutionSql: "UPDATE pelanggan SET kota = 'Bandung' WHERE id = 5",
    resultSelection: 'last-statement',
    columns: { count: 0, expectNames: false },
    state: { kind: 'table', tables: ['pelanggan'] },
  });

  it('accepts a correct mutation', async () => {
    const result = await check("UPDATE pelanggan SET kota = 'Bandung' WHERE id = 5", dml());
    expect(result.verdict).toBe('pass');
    expect(result.layers.find((l) => l.layer === 6)?.ok).toBe(true);
  });

  it('rejects a mutation that hits every row', async () => {
    const result = await check("UPDATE pelanggan SET kota = 'Bandung'", dml());
    expect(result.verdict).toBe('fail');
    expect(result.layers.find((l) => l.layer === 6)?.code).toBe('EVAL_STATE');
  });

  it('checks DDL by schema, not by keyword', async () => {
    const result = await check(
      'CREATE TABLE arsip (id INTEGER PRIMARY KEY, catatan TEXT NOT NULL)',
      {
        solutionSql: 'CREATE TABLE arsip (id INTEGER PRIMARY KEY, catatan TEXT NOT NULL)',
        resultSelection: 'last-statement',
        columns: { count: 0, expectNames: false },
        state: { kind: 'schema' },
      },
    );
    expect(result.verdict).toBe('pass');
  });

  it('rejects a DDL that omits a constraint', async () => {
    const result = await check('CREATE TABLE arsip (id INTEGER, catatan TEXT)', {
      solutionSql: 'CREATE TABLE arsip (id INTEGER PRIMARY KEY, catatan TEXT NOT NULL)',
      resultSelection: 'last-statement',
      columns: { count: 0, expectNames: false },
      state: { kind: 'schema' },
    });
    expect(result.layers.find((l) => l.layer === 6)?.code).toBe('EVAL_STATE');
  });
});

describe('runCheck — query plan', () => {
  const plan = (): Partial<CheckSpec> => ({
    solutionSql: 'CREATE INDEX idx_pesanan_pelanggan ON pesanan(pelanggan_id)',
    resultSelection: 'last-statement',
    columns: { count: 0, expectNames: false },
    state: {
      kind: 'plan',
      mustContain: ['using index'],
      probeSql: 'SELECT * FROM pesanan WHERE pelanggan_id = 3',
    },
  });

  it('passes when the index is used', async () => {
    const result = await check(
      'CREATE INDEX idx_pesanan_pelanggan ON pesanan(pelanggan_id)',
      plan(),
    );
    expect(result.verdict).toBe('pass');
  });

  it('fails when no index is created', async () => {
    const result = await check('SELECT 1', plan());
    expect(result.layers.find((l) => l.layer === 7)?.code).toBe('EVAL_PLAN');
  });
});

describe('runCheck — structural checks', () => {
  it('requires WITH only when the concept is the lesson', async () => {
    const result = await check('SELECT 1 AS x', {
      solutionSql: 'WITH x AS (SELECT 1) SELECT * FROM x',
      structural: { requireTokens: ['with'] },
    });
    expect(result.layers.find((l) => l.layer === 7)?.code).toBe('EVAL_STRUCTURE');
  });
});
