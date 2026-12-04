# CONTRACT — WORKER PROTOCOL v1.1 (frozen)

**Changelog:** v1.1 (2026-12-04) — `check.spec.state` of kind `plan` gains a required
`probeSql: string` so the evaluator can re-run `EXPLAIN QUERY PLAN` after the learner's DDL.
Additive; no v1 consumer breaks.

Owner: `src/runtime/*`. Consumers: UI state layer, evaluator tests.
Changing any field here requires a versioned amendment (D7.5).

## 1. Transport

`Worker` created with `new Worker(new URL('./sqlWorker.ts', import.meta.url), { type: 'module' })`.
Every message is a plain structured-cloneable object with `type` and `id` (except `init`).
One request in flight at a time; the client serialises requests and rejects unknown ids.

## 2. Messages (main → worker)

```ts
type InitMsg = {
  type: 'init';
  seed: { kind: 'sql'; sql: string } | { kind: 'bytes'; bytes: Uint8Array };
  limits: { timeoutMs: number; maxRows: number; maxBytes: number };
};

type RunMsg = {
  type: 'run';
  id: string;
  sql: string;
  mode: 'session';          // mutates the session DB
};

type CheckMsg = {
  type: 'check';
  id: string;
  sql: string;
  spec: {
    solutionSql: string;
    fixtures: { id: string; seedSql: string }[];   // visible first, hidden after
    columns: { count: number; names?: string[]; expectNames: boolean };
    order: 'any' | 'required';
    resultSelection: 'last-with-columns' | 'last-statement';
    structural?: { requireTokens?: string[]; forbidTokens?: string[] };
    state?: { kind: 'table'; tables: string[] } | { kind: 'schema' } | { kind: 'plan'; mustContain: string[] };
  };
};

type EvalErrorMsg = { type: 'evalError'; id: string; code: string; message: string };
type ResetMsg = { type: 'reset'; id: string };                 // session ← seed
type SnapshotMsg = { type: 'snapshot'; id: string };           // worker → bytes
type PingMsg = { type: 'ping'; id: string };
```

## 3. Messages (worker → main)

```ts
type ReadyMsg = { type: 'ready'; sqliteVersion: string; datasetTables: TableInfo[] };

type RunResultMsg = {
  type: 'result';
  id: string;
  elapsedMs: number;
  statements: StatementResult[];   // in execution order
  error?: SqlError;                // first failing statement; later statements not run
  sessionChanged: boolean;
};

type StatementResult = {
  index: number;
  sql: string;
  kind: 'read' | 'write' | 'ddl' | 'tx' | 'other';
  columns: string[];
  rows: SqlValue[][];          // only for the selected result set, capped
  rowCount: number;            // true count before cap when cheaply known, else === rows.length
  truncated: { rows: boolean; bytes: boolean };
  elapsedMs: number;
};

type CheckResultMsg = {
  type: 'checkResult';
  id: string;
  verdict: 'pass' | 'fail' | 'error';
  layers: LayerResult[];       // 1..7, each { layer, ok, code?, detail? }
  fixtures: { id: string; ok: boolean; firstFailingLayer?: number }[];
  diagnosis?: Diagnosis;       // error taxonomy code + i18n key + params
  actual?: SerializedResult;   // visible fixture only, for the result viewer
  expectedRowCount?: number;   // visible fixture only, for feedback copy
  elapsedMs: number;
};

type SqlValue = string | number | null | Uint8Array;
type SqlError = { code: string; message: string; statementIndex: number; fragment: string };
```

## 4. Statement splitting & result selection

Split on `;` at top level, skipping `'…'`, `"…"`, `` `…` ``, `[…]`, `-- line`, `/* block */`, and
`BEGIN…END` trigger bodies. Empty fragments are dropped. `resultSelection`:
- `last-with-columns` (default): the last statement whose result has ≥1 column; this is what the
  result viewer shows *and* what the evaluator compares.
- `last-statement`: the final statement regardless of columns (used by state tasks).

## 5. Invariants

1. `init` is always the first message; no request is accepted before `ready`.
2. The worker never performs network or file-system access (NFR-03).
3. `check` never mutates the session DB; it works on clones only (AC-07).
4. Row and byte caps are enforced before serialization (NFR-09).
5. A response must never exceed `maxRows` + `maxBytes`; `truncated` flags must be truthful.
6. The client treats `timeoutMs + 250 ms` with no response as a hard timeout, terminates the worker,
   and reports `TIMEOUT`. No partial response is accepted.
7. After a hard timeout, the client respawns and re-inits from the last snapshot (or seed).
