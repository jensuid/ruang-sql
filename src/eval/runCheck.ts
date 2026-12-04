import type { Database, SqlJsStatic } from 'sql.js';
import {
  executeSql,
  queryPlan,
  readTableState,
  schemaSignature,
  selectResultStatement,
} from '../runtime/sqlCore';
import type {
  CheckResult,
  CheckSpec,
  LayerResult,
  Limits,
  SqlValue,
} from '../runtime/protocol';
import { compareColumns, compareRows, compareState } from './compare';

export interface CheckInput {
  sql: string;
  spec: CheckSpec;
  SQL: SqlJsStatic;
  limits: Limits;
}

interface FixtureOutcome {
  id: string;
  ok: boolean;
  firstFailingLayer?: number;
  layers: LayerResult[];
  actual?: { columns: string[]; rows: SqlValue[][]; rowCount: number; truncated: boolean };
  expectedRowCount?: number;
  sqlErrorCode?: string;
}

function clone(SQL: SqlJsStatic, seedSql: string): Database {
  const db = new SQL.Database();
  db.run(seedSql);
  return db;
}

function tokenPresent(sql: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^A-Za-z0-9_])${escaped}($|[^A-Za-z0-9_])`, 'i').test(sql);
}

function captureState(
  db: Database,
  spec: CheckSpec,
): { kind: 'table'; tables: { table: string; columns: string[]; rows: SqlValue[][] }[] } | { kind: 'schema'; signature: string } | { kind: 'plan'; plan: string } | undefined {
  if (!spec.state) return undefined;
  switch (spec.state.kind) {
    case 'table':
      return {
        kind: 'table',
        tables: spec.state.tables.map((table) => ({ table, ...readTableState(db, table) })),
      };
    case 'schema':
      return { kind: 'schema', signature: schemaSignature(db) };
    case 'plan':
      return { kind: 'plan', plan: queryPlan(db, spec.state.probeSql) };
  }
}

function structuralLayer(sql: string, spec: CheckSpec): LayerResult {
  const rules = spec.structural;
  if (!rules) return { layer: 7, ok: true };
  for (const token of rules.requireTokens ?? []) {
    if (!tokenPresent(sql, token)) {
      return {
        layer: 7,
        ok: false,
        code: 'EVAL_STRUCTURE',
        detail: `Kontrak misi meminta konstruksi ${token.toUpperCase()} untuk konsep ini.`,
        meta: { token },
      };
    }
  }
  for (const token of rules.forbidTokens ?? []) {
    if (tokenPresent(sql, token)) {
      return {
        layer: 7,
        ok: false,
        code: 'EVAL_STRUCTURE',
        detail: `Query memakai ${token.toUpperCase()}, padahal misi ini sengaja menghindarinya.`,
        meta: { token },
      };
    }
  }
  return { layer: 7, ok: true };
}

/**
 * Run the user's SQL and the reference solution on every fixture, then compare
 * layer by layer (EVALUATOR-CONTRACT v1). Nothing here mutates the session DB:
 * every database is a fresh clone (AC-07).
 */
export function runCheck(input: CheckInput): CheckResult {
  const started = performance.now();
  const { sql, spec, SQL, limits } = input;
  const outcomes: FixtureOutcome[] = [];
  const structural = structuralLayer(sql, spec);
  let fatal: CheckResult | undefined;

  for (const fixture of spec.fixtures) {
    const layers: LayerResult[] = [];
    const outcome: FixtureOutcome = { id: fixture.id, ok: true, layers };

    // ---- expected: computed from the reference solution on this fixture ----
    const expectedDb = clone(SQL, fixture.seedSql);
    const expectedRun = executeSql(expectedDb, spec.solutionSql, {
      limits,
      deadline: Date.now() + limits.timeoutMs,
    });
    if (expectedRun.error) {
      fatal ??= {
        verdict: 'error',
        layers: [
          {
            layer: 1,
            ok: false,
            code: 'EVAL_SOLUTION_INVALID',
            detail: `Solusi referensi gagal pada ${fixture.id}: ${expectedRun.error.message}`,
          },
        ],
        fixtures: [],
        elapsedMs: Math.round(performance.now() - started),
      };
      outcome.ok = false;
      outcome.firstFailingLayer = 1;
      outcome.sqlErrorCode = 'EVAL_SOLUTION_INVALID';
      outcomes.push(outcome);
      continue;
    }
    const expectedStmt = selectResultStatement(expectedRun, spec.resultSelection);
    const expectedColumns = expectedStmt?.columns ?? [];
    const expectedRows = expectedStmt?.rows ?? [];
    outcome.expectedRowCount = expectedRows.length;
    const expectedState = captureState(expectedDb, spec);
    expectedDb.close();

    // ---- actual: the learner's SQL on an identical clone ----
    const actualDb = clone(SQL, fixture.seedSql);
    const actualRun = executeSql(actualDb, sql, {
      limits,
      deadline: Date.now() + limits.timeoutMs,
    });
    if (actualRun.error) {
      layers.push({
        layer: 1,
        ok: false,
        code: 'SQL_SYNTAX',
        detail: actualRun.error.message,
        meta: { code: actualRun.error.code, fragment: actualRun.error.fragment },
      });
      outcome.ok = false;
      outcome.firstFailingLayer = 1;
      outcome.sqlErrorCode = actualRun.error.code;
      actualDb.close();
      outcomes.push(outcome);
      continue;
    }
    layers.push({ layer: 1, ok: true });

    const actualStmt = selectResultStatement(actualRun, spec.resultSelection);
    const actualColumns = actualStmt?.columns ?? [];
    const actualRows = actualStmt?.rows ?? [];
    if (fixture.id === spec.fixtures[0]?.id) {
      outcome.actual = {
        columns: actualColumns,
        rows: actualRows,
        rowCount: actualStmt?.rowCount ?? 0,
        truncated: Boolean(actualStmt?.truncated.rows || actualStmt?.truncated.bytes),
      };
    }

    // ---- layer 2: column count / order / names ----
    const columnDiff = compareColumns(actualColumns, expectedColumns, {
      expectNames: spec.columns.expectNames,
      names: spec.columns.names,
    });
    layers.push({ layer: 2, ok: columnDiff.ok, code: columnDiff.code, detail: columnDiff.detail, meta: columnDiff.meta });

    // ---- layer 3/4: rows, then ordering if required ----
    const rowDiff = compareRows(actualRows, expectedRows, { order: spec.order });
    if (rowDiff.code === 'EVAL_ORDER') {
      layers.push({ layer: 3, ok: true });
      layers.push({ layer: 4, ok: false, code: rowDiff.code, detail: rowDiff.detail, meta: rowDiff.meta });
    } else {
      layers.push({ layer: 3, ok: rowDiff.ok, code: rowDiff.code, detail: rowDiff.detail, meta: rowDiff.meta });
      layers.push({ layer: 4, ok: true });
    }

    // ---- layer 6: database state (DML / DDL) ----
    if (spec.state) {
      const actualState = captureState(actualDb, spec);
      if (expectedState?.kind === 'table' && actualState?.kind === 'table') {
        let diff = { ok: true } as ReturnType<typeof compareState>;
        for (let i = 0; i < expectedState.tables.length; i += 1) {
          const want = expectedState.tables[i]!;
          const have = actualState.tables[i]!;
          diff = compareState(have, want);
          if (!diff.ok) {
            diff = { ...diff, detail: `Tabel ${want.table}: ${diff.detail ?? ''}` };
            break;
          }
        }
        layers.push({
          layer: 6,
          ok: diff.ok,
          code: diff.ok ? undefined : 'EVAL_STATE',
          detail: diff.detail,
          meta: diff.meta,
        });
      } else if (expectedState?.kind === 'schema' && actualState?.kind === 'schema') {
        const ok = expectedState.signature === actualState.signature;
        layers.push({
          layer: 6,
          ok,
          code: ok ? undefined : 'EVAL_STATE',
          detail: ok ? undefined : 'Struktur tabel setelah DDL berbeda dari kontrak misi.',
        });
      } else {
        layers.push({ layer: 6, ok: true });
      }
    } else {
      layers.push({ layer: 6, ok: true });
    }

    // ---- layer 7: structure (sql text) + query plan ----
    if (spec.state?.kind === 'plan') {
      const plan = queryPlan(actualDb, spec.state.probeSql);
      const missing = spec.state.mustContain.filter((needle) => !plan.includes(needle.toLowerCase()));
      const ok = missing.length === 0;
      layers.push({
        layer: 7,
        ok: ok && structural.ok,
        code: ok ? structural.code : 'EVAL_PLAN',
        detail: ok
          ? structural.detail
          : `Rencana query belum memakai ${missing.join(', ')}. Jalankan EXPLAIN QUERY PLAN untuk memeriksa.`,
        meta: { plan: plan.slice(0, 400) },
      });
    } else {
      layers.push({ ...structural });
    }

    actualDb.close();

    const failing = layers.find((l) => !l.ok);
    outcome.ok = !failing;
    if (failing) outcome.firstFailingLayer = failing.layer;
    outcomes.push(outcome);
  }

  if (fatal) return fatal;

  // ---- aggregate across fixtures (layer 5 = data variants) ----
  const layerNumbers = [1, 2, 3, 4, 6, 7] as const;
  const aggregated: LayerResult[] = layerNumbers.map((layer) => {
    const all = outcomes.flatMap((o) => o.layers.filter((l) => l.layer === layer));
    const failing = all.find((l) => !l.ok);
    return failing
      ? { ...failing, layer }
      : { layer, ok: true };
  });
  const allFixturesPass = outcomes.every((o) => o.ok);
  aggregated.push({
    layer: 5,
    ok: allFixturesPass,
    code: allFixturesPass ? undefined : 'EVAL_FIXTURE_ONLY',
    detail: allFixturesPass
      ? undefined
      : outcomes.find((o) => !o.ok)?.id === outcomes[0]?.id
        ? undefined
        : 'Query berhasil pada data latihan, tetapi gagal pada data lain dengan skema yang sama. Pastikan query bekerja untuk data apa pun, bukan nilai tertentu.',
  });
  aggregated.sort((a, b) => a.layer - b.layer);

  const visible = outcomes[0];
  const visibleOk = visible?.ok ?? false;
  const hiddenFailure = outcomes.slice(1).find((o) => !o.ok);
  const firstFailure = aggregated.find((l) => !l.ok);

  let verdict: CheckResult['verdict'] = allFixturesPass ? 'pass' : 'fail';
  if (outcomes.some((o) => o.sqlErrorCode && o.sqlErrorCode !== 'EVAL_SOLUTION_INVALID')) {
    verdict = 'error';
  }

  let diagnosis: CheckResult['diagnosis'] | undefined;
  if (hiddenFailure && visibleOk) {
    diagnosis = {
      code: 'EVAL_FIXTURE_ONLY',
      params: { fixture: hiddenFailure.id },
    };
  } else if (firstFailure?.code) {
    const params: Record<string, string | number> = {};
    for (const [key, value] of Object.entries(firstFailure.meta ?? {})) {
      if (typeof value === 'string' || typeof value === 'number') params[key] = value;
    }
    diagnosis = {
      code: firstFailure.code,
      params: Object.keys(params).length > 0 ? params : undefined,
    };
  } else if (verdict === 'error') {
    diagnosis = { code: 'SQL_SYNTAX' };
  }

  return {
    verdict,
    layers: aggregated,
    fixtures: outcomes.map((o) => ({
      id: o.id,
      ok: o.ok,
      firstFailingLayer: o.firstFailingLayer,
    })),
    diagnosis,
    actual: visible?.actual,
    expectedRowCount: visible?.expectedRowCount,
    elapsedMs: Math.round(performance.now() - started),
  };
}
