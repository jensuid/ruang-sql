/**
 * WORKER PROTOCOL v1 — see docs/contracts/WORKER-PROTOCOL.md (frozen).
 * These types are the only vocabulary the main thread and the worker share.
 */

export type SqlValue = string | number | null | Uint8Array;

export interface Limits {
  /** §09 L476 — mission timeout is 5 s by default, dataset-adjustable. */
  timeoutMs: number;
  /** §09 L477 — preview cap, enforced in the worker, not the renderer. */
  maxRows: number;
  /** §09 L489 — cap bytes shipped to the UI. */
  maxBytes: number;
}

export interface SqlError {
  code: string;
  message: string;
  statementIndex: number;
  fragment: string;
}

export type StatementKind = 'read' | 'write' | 'ddl' | 'tx' | 'other';

export interface StatementResult {
  index: number;
  sql: string;
  kind: StatementKind;
  columns: string[];
  rows: SqlValue[][];
  rowCount: number;
  truncated: { rows: boolean; bytes: boolean };
  elapsedMs: number;
}

export interface RunResult {
  elapsedMs: number;
  statements: StatementResult[];
  error?: SqlError;
  sessionChanged: boolean;
}

export interface ColumnInfo {
  name: string;
  type: string;
  notNull: boolean;
  pk: boolean;
  defaultValue: string | null;
}

export interface ForeignKeyInfo {
  column: string;
  refTable: string;
  refColumn: string;
}

export interface TableInfo {
  name: string;
  rowCount: number;
  columns: ColumnInfo[];
  foreignKeys: ForeignKeyInfo[];
  sample: { columns: string[]; rows: SqlValue[][] };
}

export type Seed = { kind: 'sql'; sql: string } | { kind: 'bytes'; bytes: Uint8Array };

export interface CheckSpec {
  solutionSql: string;
  fixtures: { id: string; seedSql: string }[];
  columns: { count: number; names?: string[]; expectNames: boolean };
  order: 'any' | 'required';
  resultSelection: 'last-with-columns' | 'last-statement';
  strictNumeric?: boolean;
  structural?: { requireTokens?: string[]; forbidTokens?: string[] };
  state?:
    | { kind: 'table'; tables: string[] }
    | { kind: 'schema' }
    | { kind: 'plan'; mustContain: string[]; probeSql: string };
}

export type FeedbackCode =
  | 'SQL_SYNTAX'
  | 'SQL_NO_SUCH_TABLE'
  | 'SQL_NO_SUCH_COLUMN'
  | 'SQL_CONSTRAINT'
  | 'EVAL_COLUMN_COUNT'
  | 'EVAL_COLUMN_ORDER'
  | 'EVAL_COLUMN_NAME'
  | 'EVAL_ROWS_EXTRA'
  | 'EVAL_ROWS_MISSING'
  | 'EVAL_ROWS_VALUE'
  | 'EVAL_ROWS_DUPLICATE'
  | 'EVAL_ORDER'
  | 'EVAL_STATE'
  | 'EVAL_PLAN'
  | 'EVAL_STRUCTURE'
  | 'EVAL_FIXTURE_ONLY'
  | 'EVAL_SOLUTION_INVALID'
  | 'TIMEOUT'
  | 'WORKER_CRASH'
  | 'OUTPUT_TRUNCATED';

export interface LayerResult {
  layer: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  ok: boolean;
  code?: FeedbackCode;
  detail?: string;
  /** visible-fixture summary used to build user-facing copy */
  meta?: Record<string, number | string | boolean>;
}

export interface CheckResult {
  verdict: 'pass' | 'fail' | 'error';
  layers: LayerResult[];
  fixtures: { id: string; ok: boolean; firstFailingLayer?: number }[];
  diagnosis?: { code: FeedbackCode; params?: Record<string, string | number> };
  actual?: { columns: string[]; rows: SqlValue[][]; rowCount: number; truncated: boolean };
  expectedRowCount?: number;
  elapsedMs: number;
}

/* ------------------------------ messages ------------------------------ */

export interface InitMsg {
  type: 'init';
  seed: Seed;
  limits: Limits;
}

export interface RunMsg {
  type: 'run';
  id: string;
  sql: string;
}

export interface CheckMsg {
  type: 'check';
  id: string;
  sql: string;
  spec: CheckSpec;
}

export interface ResetMsg {
  type: 'reset';
  id: string;
}

export interface SnapshotMsg {
  type: 'snapshot';
  id: string;
}

export interface PingMsg {
  type: 'ping';
  id: string;
}

export interface SchemaMsg {
  type: 'schema';
  id: string;
}

export type WorkerRequest = InitMsg | RunMsg | CheckMsg | ResetMsg | SnapshotMsg | PingMsg | SchemaMsg;

export interface ReadyMsg {
  type: 'ready';
  sqliteVersion: string;
  tables: TableInfo[];
}

export interface ResultMsg {
  type: 'result';
  id: string;
  result: RunResult;
}

export interface CheckResultMsg {
  type: 'checkResult';
  id: string;
  result: CheckResult;
}

export interface SnapshotResultMsg {
  type: 'snapshotResult';
  id: string;
  bytes: Uint8Array;
}

export interface PongMsg {
  type: 'pong';
  id: string;
}

export interface SchemaResultMsg {
  type: 'schemaResult';
  id: string;
  tables: TableInfo[];
}

export interface FailureMsg {
  type: 'failure';
  id: string;
  code: string;
  message: string;
}

export type WorkerResponse =
  | ReadyMsg
  | ResultMsg
  | CheckResultMsg
  | SnapshotResultMsg
  | PongMsg
  | SchemaResultMsg
  | FailureMsg;
