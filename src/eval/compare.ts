import type { FeedbackCode, SqlValue } from '../runtime/protocol';

export interface ResultSet {
  columns: string[];
  rows: SqlValue[][];
  rowCount: number;
}

export interface Diff {
  ok: boolean;
  code?: FeedbackCode;
  detail?: string;
  meta?: Record<string, number | string | boolean>;
}

/**
 * Strict cell identity: text is never coerced to number, NULL is only NULL,
 * and 1 / 1.0 compare equal because SQLite returns both as JS numbers.
 */
export function canonicalCell(value: SqlValue): string {
  if (value === null) return 'null';
  if (typeof value === 'number') return `num:${Object.is(value, -0) ? 0 : value}`;
  if (typeof value === 'string') return `str:${value}`;
  return `blob:${Array.from(value).join(',')}`;
}

export function canonicalRow(row: readonly SqlValue[]): string {
  return row.map(canonicalCell).join('\u0001');
}

export function formatRow(row: readonly SqlValue[], limit = 4): string {
  const cells = row.slice(0, limit).map((v) => (v === null ? 'NULL' : String(v)));
  const suffix = row.length > limit ? ', …' : '';
  return `(${cells.join(', ')}${suffix})`;
}

/** Column count is always checked; names/order only when the task demands them. */
export function compareColumns(
  actual: readonly string[],
  expected: readonly string[],
  expect: { expectNames: boolean; names?: readonly string[] },
): Diff {
  if (actual.length !== expected.length) {
    return {
      ok: false,
      code: 'EVAL_COLUMN_COUNT',
      detail: `Query menghasilkan ${actual.length} kolom, kontrak meminta ${expected.length}.`,
      meta: { actual: actual.length, expected: expected.length },
    };
  }
  const names = expect.names ?? (expect.expectNames ? expected : undefined);
  if (!names) return { ok: true };
  for (let i = 0; i < names.length; i += 1) {
    if (actual[i] !== names[i]) {
      // A name that appears elsewhere in the contract is a column-order problem;
      // anything else is a naming/alias problem.
      const appearsElsewhere = names.some((n, j) => j !== i && n === actual[i]);
      const code: FeedbackCode = appearsElsewhere ? 'EVAL_COLUMN_ORDER' : 'EVAL_COLUMN_NAME';
      return {
        ok: false,
        code,
        detail: `Kolom ke-${i + 1} bernama "${actual[i] ?? ''}", kontrak meminta "${names[i] ?? ''}".`,
        meta: { position: i + 1 },
      };
    }
  }
  return { ok: true };
}

function multiset(rows: readonly SqlValue[][]): {
  counts: Map<string, number>;
  byKey: Map<string, SqlValue[]>;
} {
  const counts = new Map<string, number>();
  const byKey = new Map<string, SqlValue[]>();
  for (const row of rows) {
    const key = canonicalRow(row);
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (!byKey.has(key)) byKey.set(key, row);
  }
  return { counts, byKey };
}

function setEqual(actual: readonly SqlValue[][], expected: readonly SqlValue[][]): boolean {
  const a = new Set(actual.map(canonicalRow));
  const e = new Set(expected.map(canonicalRow));
  if (a.size !== e.size) return false;
  for (const key of a) if (!e.has(key)) return false;
  return true;
}

/**
 * Multiset comparison — duplicates are preserved, NEVER collapsed into a Set
 * (§7.3 L381). Ordering is only positional when the mission asks for it (§7.2 l.4).
 */
export function compareRows(
  actual: readonly SqlValue[][],
  expected: readonly SqlValue[][],
  opts: { order: 'any' | 'required' },
): Diff {
  const positional = (): Diff => {
    const limit = Math.min(actual.length, expected.length);
    for (let i = 0; i < limit; i += 1) {
      if (canonicalRow(actual[i]!) !== canonicalRow(expected[i]!)) {
        if (setEqual(actual, expected)) {
          return {
            ok: false,
            code: 'EVAL_ORDER',
            detail: `Isi baris sama, tetapi urutannya berbeda pada baris ke-${i + 1}.`,
            meta: { position: i + 1 },
          };
        }
        return {
          ok: false,
          code: 'EVAL_ROWS_VALUE',
          detail: `Baris ke-${i + 1}: kamu menghasilkan ${formatRow(actual[i]!)} sementara kontrak meminta ${formatRow(expected[i]!)}.`,
          meta: { position: i + 1 },
        };
      }
    }
    if (actual.length !== expected.length) return rowSetDiff(actual, expected);
    return { ok: true };
  };

  if (opts.order === 'required') return positional();
  return rowSetDiff(actual, expected);
}

function rowSetDiff(actual: readonly SqlValue[][], expected: readonly SqlValue[][]): Diff {
  const a = multiset(actual);
  const e = multiset(expected);

  const extra: string[] = [];
  const missing: string[] = [];
  const countMismatch: string[] = [];
  for (const [key, count] of a.counts) {
    const want = e.counts.get(key) ?? 0;
    if (count > want) extra.push(key);
    if (count > want && want > 0) countMismatch.push(key);
  }
  for (const [key, count] of e.counts) {
    const have = a.counts.get(key) ?? 0;
    if (have < count) missing.push(key);
    if (have < count && have > 0) countMismatch.push(key);
  }

  if (actual.length > expected.length) {
    const row = a.byKey.get(extra[0]!);
    return {
      ok: false,
      code: 'EVAL_ROWS_EXTRA',
      detail: `Hasil memuat ${actual.length} baris, kontrak meminta ${expected.length}${row ? ` — contoh baris berlebih: ${formatRow(row)}` : ''}.`,
      meta: { actual: actual.length, expected: expected.length },
    };
  }
  if (actual.length < expected.length) {
    const row = e.byKey.get(missing[0]!);
    return {
      ok: false,
      code: 'EVAL_ROWS_MISSING',
      detail: `Hasil hanya ${actual.length} baris, kontrak meminta ${expected.length}${row ? ` — contoh baris yang hilang: ${formatRow(row)}` : ''}.`,
      meta: { actual: actual.length, expected: expected.length },
    };
  }
  if (setEqual(actual, expected)) {
    return { ok: true };
  }
  if (countMismatch.length > 0) {
    return {
      ok: false,
      code: 'EVAL_ROWS_DUPLICATE',
      detail:
        'Jumlah baris benar, tetapi ada baris yang berulang atau hilang berulang. Periksa apakah ada DISTINCT atau penggabungan yang tidak disengaja.',
      meta: { duplicateGroups: countMismatch.length },
    };
  }
  const anExtra = extra[0] ?? missing[0];
  const row = anExtra ? (a.byKey.get(anExtra) ?? e.byKey.get(anExtra)) : undefined;
  return {
    ok: false,
    code: 'EVAL_ROWS_VALUE',
    detail: `Jumlah baris sama, tetapi isinya berbeda${row ? ` — contoh: ${formatRow(row)}` : ''}.`,
    meta: { actual: actual.length, expected: expected.length },
  };
}

/** Values-only comparison used by table-state checks (column names come from pragma). */
export function compareState(
  actual: { rows: SqlValue[][] },
  expected: { rows: SqlValue[][] },
): Diff {
  return rowSetDiff(actual.rows, expected.rows);
}
