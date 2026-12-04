# CONTRACT — EVALUATOR v1.1 (frozen)

**Changelog:** v1.1 (2026-12-04) — plan checks carry `probeSql`; layer 7 also hosts the
opt-in structural (token) checks, since both answer "is the query shaped as the lesson requires".

Owner: `src/eval/*`. Consumers: worker (`check`), unit tests, mission content authoring.
The evaluator answers "does this query answer the question", not "is this query text equal to mine".

## 1. Layers (§7.2 L365–376)

| # | Layer | Check | Fails when |
|---|---|---|---|
| 1 | Execution | user SQL runs without error within limits | any statement errors |
| 2 | Result schema | column count always; order always; names only if `columns.expectNames` | mismatch |
| 3 | Values & rows | multiset comparison per column, NULL explicit, duplicates preserved | any row differs |
| 4 | Ordering | positional comparison only if `order === 'required'` | same multiset, wrong order |
| 5 | Data variants | every fixture's expected must match | user passes visible, fails hidden |
| 6 | State | DML/DDL: final DB state equals expected state | table contents or schema differ |
| 7 | Query plan | `EXPLAIN QUERY PLAN` contains required text | plan does not use the index |

Aggregation: **all** layers must pass. `verdict = 'error'` when layer 1 fails; otherwise `pass`/`fail`.
A fail reports the **first failing layer** plus every fixture's result (FR-09).

## 2. Expected values

Expected rows are produced by executing `spec.solutionSql` on a **fresh clone of the same fixture**,
inside the same worker. No expected rows are stored in content. Consequences:

- Hidden fixtures work without extra authoring.
- A query that hardcodes values passes fixture A and fails fixture B (RG-03).
- A reference solution that itself errors on a fixture is a **content defect**: the check returns
  `verdict: 'error'`, `code: EVAL_SOLUTION_INVALID`, and `DEFECTS.md` must get a row.

## 3. Comparison rules (§7.3 L377–390)

1. **Columns**: `columns.count` must match exactly. When `expectNames`, names must match in order,
   case-sensitively. When `names` is provided, it is authoritative.
2. **Values**: compared per cell with strict typing — `'10' ≠ 10`, `1 ≠ 1.0` only if SQLite returns
   different storage classes (INTEGER vs REAL) **and** the mission sets `strictNumeric: false` to
   relax it. Default: numeric equality across INTEGER/REAL is allowed (`1 = 1.0`), text is never
   coerced to number.
3. **NULL**: `null` equals only `null`; never treated as empty string or 0.
4. **Multiplicity**: rows compare as a multiset — `[[1],[1],[2]] ≠ [[1],[2]]`.
5. **Ordering**: if `order === 'any'`, both sides are canonicalised (stable sort by JSON of cells)
   before comparison. If `'required'`, positional equality; default SQLite order is never a contract.
6. **Selected result set**: `resultSelection` from the mission; defaults to `last-with-columns`.
7. **Mutations**: each attempt runs on a clone seeded from the fixture; after the final statement the
   tables named in `state.tables` are read out in a canonical order (primary key ascending) and
   compared to the same read on the expected clone. Schema tasks compare `sqlite_master` shape
   (table/column names, types, PKs, NOT NULL/CHECK presence) rather than full DDL text.
8. **Structural checks** are opt-in and only where the structure is the lesson (CTE ⇒ `WITH`,
   transaction ⇒ `BEGIN`/`COMMIT` path): `requireTokens` are matched case-insensitively on
   token boundaries; `forbidTokens` likewise. A structural check never replaces a semantic one.
9. **Query plan**: compare `EXPLAIN QUERY PLAN` text with case-insensitive `mustContain`.

## 4. Feedback mapping (codes → copy)

`EVAL_COLUMN_COUNT`, `EVAL_COLUMN_ORDER`, `EVAL_COLUMN_NAME`, `EVAL_ROWS_EXTRA`, `EVAL_ROWS_MISSING`,
`EVAL_ROWS_VALUE`, `EVAL_ROWS_DUPLICATE`, `EVAL_ORDER`, `EVAL_STATE`, `EVAL_PLAN`, `EVAL_STRUCTURE`,
`EVAL_FIXTURE_ONLY` (passes visible, fails hidden — hardcoding signal). Copy lives in
`src/eval/feedback.ts` (Bahasa Indonesia, exploration tone, §4.5 L233–242).

## 5. Fixture matrix (AC-06)

Every graded mission ships:
- 1 visible fixture — the one the learner can inspect;
- ≥2 hidden fixtures — same schema, different content, never rendered.

`tests/unit/missions.test.ts` asserts: ≥2 hidden fixtures, valid fixture SQL, distinct row counts,
and that each hidden fixture changes at least one expected value for that mission.

## 6. Verdicts

```ts
type Verdict = 'pass' | 'fail' | 'error';
type CheckOutcome = {
  verdict: Verdict;
  layers: { layer: 1|2|3|4|5|6|7; ok: boolean; code?: FeedbackCode; detail?: string }[];
  fixtures: { id: string; ok: boolean; firstFailingLayer?: number }[];
  diagnosis?: { code: FeedbackCode; params?: Record<string, string|number> };
};
```
