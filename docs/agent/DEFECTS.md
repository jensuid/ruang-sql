# DEFECTS — Defect Log (P09)

Format: `id · class(product|process) · severity · symptom · root cause · fix · test · status`.
`product` = flaw in this project's code. `process` = flaw in the framework/gates.

| ID | Class | Severity | Symptom | Root cause | Fix | Test | Status |
|---|---|---|---|---|---|---|---|
| `D-001` | product | P2 | Mission questions were imperative commands ("Tampilkan …"), violating MISSION-SCHEMA §"question is one primary question" | Content authored from task framing, not question framing | Rewrote all 17 questions into interrogative form | `missions.test` "fills every required field" | FIXED |
| `D-002` | product | P2 | A renamed column reported `EVAL_COLUMN_ORDER` instead of `EVAL_COLUMN_NAME`, sending learners to reorder columns instead of fixing an alias | Code compared only name equality at the same index | Detect whether the actual name appears elsewhere in the contract; only then report an order problem | `compare.test` "prefers explicit names" / "checks names in order" | FIXED |
| `D-003` | product | P2 | DML state mismatches surfaced as `EVAL_ROWS_VALUE`, so feedback talked about rows instead of database state | State comparison reused the row-diff code | Map every state diff to `EVAL_STATE` | `runCheck.test` "rejects a mutation that hits every row" | FIXED |
| `D-004` | product | P3 | `a-b` became `ab` during CSV header normalisation, silently changing a column name | Non-alphanumeric characters were deleted, not replaced | Replace runs with `_`, trim edge underscores | `csv.test` "normalises unsafe characters" | FIXED |
| `D-005` | product | P1 | DDL state checks could not see `CHECK`/`UNIQUE`/FK clauses, so a table without constraints could pass | `schemaSignature` only used pragma column metadata | Append normalised `CREATE TABLE` text to the signature | `sqlCore.test` "builds a schema signature that includes constraints" | FIXED |
| `D-006` | product | P2 | Clicking "Impor tabel" before the worker was ready did nothing, with no message | Guard returned silently when `client` was null | Explicit `IMPORT` error + disabled button until ready | E2E "CSV import creates a queryable table" | FIXED |
| `D-007` | process | P3 | Playwright's bundled Chromium cannot be installed on this macOS (`not supported on mac13`); browser install also fails on an unwritable `~/Library/Caches` | Environment assumptions in the test setup | Use system Chrome via `channel: 'chrome'` and project-local caches | `pnpm e2e` green | MITIGATED (documented in README) |
| `D-008` | process | P3 | First E2E run reloaded mid-test because Vite's dependency optimizer reloads on first use | E2E targeted the dev server | Test the production preview (`build && preview`) | `playwright.config.ts` webServer | FIXED |
