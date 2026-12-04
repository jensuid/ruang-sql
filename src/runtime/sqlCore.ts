import type { Database, QueryExecResult } from 'sql.js';
import { mapSqlError } from './errorMap';
import type {
  ColumnInfo,
  ForeignKeyInfo,
  Limits,
  RunResult,
  SqlValue,
  StatementKind,
  StatementResult,
  TableInfo,
} from './protocol';

/** Quote an identifier for SQLite (§9.1 L493 — never interpolate raw CSV names). */
export function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

const READ = new Set(['SELECT', 'WITH', 'VALUES', 'EXPLAIN', 'PRAGMA']);
const WRITE = new Set(['INSERT', 'UPDATE', 'DELETE', 'REPLACE', 'UPSERT']);
const DDL = new Set(['CREATE', 'DROP', 'ALTER']);
const TX = new Set(['BEGIN', 'COMMIT', 'ROLLBACK', 'SAVEPOINT', 'RELEASE', 'END']);

function firstKeyword(sql: string): string {
  const body = sql.replace(/^(?:\s|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '');
  const match = body.match(/^([A-Za-z]+)/);
  return (match?.[1] ?? '').toUpperCase();
}

export function classify(sql: string): StatementKind {
  const kw = firstKeyword(sql);
  if (READ.has(kw)) return 'read';
  if (WRITE.has(kw)) return 'write';
  if (DDL.has(kw)) return 'ddl';
  if (TX.has(kw)) return 'tx';
  return 'other';
}

export function byteSize(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

/** Enforce the row and byte caps before anything crosses the worker boundary (NFR-09). */
export function capRows(
  rows: SqlValue[][],
  limits: Limits,
): { rows: SqlValue[][]; truncated: { rows: boolean; bytes: boolean } } {
  let out = rows;
  let truncatedRows = false;
  if (out.length > limits.maxRows) {
    out = out.slice(0, limits.maxRows);
    truncatedRows = true;
  }
  let truncatedBytes = false;
  let size = byteSize(out);
  while (size > limits.maxBytes && out.length > 1) {
    out = out.slice(0, Math.max(1, Math.floor(out.length * 0.8)));
    truncatedBytes = true;
    size = byteSize(out);
  }
  return { rows: out, truncated: { rows: truncatedRows, bytes: truncatedBytes } };
}

export interface ExecuteOptions {
  limits: Limits;
  /** Absolute epoch ms after which no new statement may start. */
  deadline?: number;
}

/** Execute a (possibly multi-statement) script, stopping at the first error. */
export function executeSql(db: Database, sql: string, opts: ExecuteOptions): RunResult {
  const started = performance.now();
  const fragments = splitSafe(sql);
  const statements: StatementResult[] = [];
  let error: RunResult['error'];
  let changed = false;

  for (let index = 0; index < fragments.length; index += 1) {
    const fragment = fragments[index]!;
    if (opts.deadline !== undefined && Date.now() > opts.deadline) {
      error = {
        code: 'TIMEOUT',
        message: 'Query melewati batas waktu.',
        statementIndex: index,
        fragment: fragment.slice(0, 240),
      };
      break;
    }
    const t0 = performance.now();
    try {
      const resultSets: QueryExecResult[] = db.exec(fragment);
      const kind = classify(fragment);
      if (kind !== 'read') changed = true;
      const last = resultSets[resultSets.length - 1];
      const columns = last?.columns ?? [];
      const rawRows = (last?.values ?? []) as SqlValue[][];
      const capped = capRows(rawRows, opts.limits);
      statements.push({
        index,
        sql: fragment,
        kind,
        columns,
        rows: capped.rows,
        rowCount: rawRows.length,
        truncated: capped.truncated,
        elapsedMs: Math.round(performance.now() - t0),
      });
    } catch (err) {
      error = mapSqlError(err, index, fragment);
      break;
    }
  }

  return {
    elapsedMs: Math.round(performance.now() - started),
    statements,
    error,
    sessionChanged: changed,
  };
}

/** Local import indirection keeps the pure module testable without a worker. */
import { splitStatements } from './statements';
function splitSafe(sql: string): string[] {
  return splitStatements(sql).map((f) => f.sql);
}

/** The result set the learner sees and the evaluator compares (§7.3 L387). */
export function selectResultStatement(
  result: RunResult,
  selection: 'last-with-columns' | 'last-statement',
): StatementResult | undefined {
  if (selection === 'last-statement') return result.statements.at(-1);
  return [...result.statements].reverse().find((s) => s.columns.length > 0);
}

function columnInfo(db: Database, table: string): ColumnInfo[] {
  const info = db.exec(`PRAGMA table_info(${quoteIdent(table)})`)[0];
  if (!info) return [];
  return info.values.map((row) => ({
    name: String(row[1]),
    type: String(row[2] ?? ''),
    notNull: Number(row[3]) === 1,
    pk: Number(row[5]) > 0,
    defaultValue: row[4] === null ? null : String(row[4]),
  }));
}

function foreignKeys(db: Database, table: string): ForeignKeyInfo[] {
  const info = db.exec(`PRAGMA foreign_key_list(${quoteIdent(table)})`)[0];
  if (!info) return [];
  return info.values.map((row) => ({
    column: String(row[3]),
    refTable: String(row[2]),
    refColumn: String(row[4]),
  }));
}

function count(db: Database, table: string): number {
  const res = db.exec(`SELECT COUNT(*) FROM ${quoteIdent(table)}`);
  return Number(res[0]?.values[0]?.[0] ?? 0);
}

/** Schema + samples for the schema explorer (FR-03). */
export function introspect(db: Database, sampleLimit = 3): TableInfo[] {
  const tables = db.exec(
    "SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name",
  )[0];
  if (!tables) return [];
  return tables.values.map((row) => {
    const name = String(row[0]);
    const sample = db.exec(`SELECT * FROM ${quoteIdent(name)} LIMIT ${sampleLimit}`)[0];
    return {
      name,
      rowCount: count(db, name),
      columns: columnInfo(db, name),
      foreignKeys: foreignKeys(db, name),
      sample: {
        columns: sample?.columns ?? [],
        rows: (sample?.values ?? []) as SqlValue[][],
      },
    };
  });
}

/**
 * Canonical snapshot of table contents for DML/state checks (§7.2 layer 6).
 * Ordering is by every column so ties (identical rows) are order-independent.
 */
export function readTableState(
  db: Database,
  table: string,
): { columns: string[]; rows: SqlValue[][] } {
  const info = db.exec(`PRAGMA table_info(${quoteIdent(table)})`)[0];
  const columnNames = (info?.values ?? []).map((row) => String(row[1]));
  if (columnNames.length === 0) return { columns: [], rows: [] };
  const order = columnNames.map((_, i) => i + 1).join(', ');
  const res = db.exec(`SELECT * FROM ${quoteIdent(table)} ORDER BY ${order}`);
  return { columns: columnNames, rows: (res[0]?.values ?? []) as SqlValue[][] };
}

/** Canonical schema signature for DDL checks (§7.2 layer 6, RG-05). */
export function schemaSignature(db: Database): string {
  const tables = db.exec(
    "SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  )[0];
  const parts: string[] = [];
  const normalise = (sql: string): string =>
    sql
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/\s*([(),])\s*/g, '$1')
      .trim();
  for (const row of tables?.values ?? []) {
    const name = String(row[0]);
    const ddl = normalise(String(row[1] ?? ''));
    const cols = columnInfo(db, name)
      .map((c) => `${c.name}:${c.type.toLowerCase()}${c.notNull ? ':nn' : ''}${c.pk ? ':pk' : ''}`)
      .join(',');
    // The normalised CREATE text carries CHECK / UNIQUE / FK clauses that the
    // pragma view cannot show. Formatting differences are normalised away.
    parts.push(`${name}(${cols})[${ddl}]`);
  }
  return parts.join('|');
}

/** EXPLAIN QUERY PLAN text for index missions (§7.2 layer 7). */
export function queryPlan(db: Database, sql: string): string {
  const res = db.exec(`EXPLAIN QUERY PLAN ${sql}`);
  if (!res[0]) return '';
  const rows = res[0].values;
  return rows
    .map((row) => String(row.at(-1) ?? ''))
    .join('\n')
    .toLowerCase();
}
