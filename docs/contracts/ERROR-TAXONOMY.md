# CONTRACT — ERROR TAXONOMY v1 (frozen)

Every failure crossing a boundary carries one of these codes. No ad-hoc strings in UI logic.
`severity`: `info` | `warn` | `error` | `fatal`. Copy is Bahasa Indonesia, exploration tone (§4.5).

## Runtime / SQL

| Code | Severity | Meaning | UI treatment |
|---|---|---|---|
| `SQL_SYNTAX` | error | sqlite reported a syntax error | show message + highlighted fragment + one check step |
| `SQL_NO_SUCH_TABLE` | error | unknown table | link to schema explorer, suggest checking the name |
| `SQL_NO_SUCH_COLUMN` | error | unknown column | link to schema explorer, suggest alias/name check |
| `SQL_CONSTRAINT` | error | constraint violation (PK/NOT NULL/UNIQUE/CHECK/FK) | name the constraint and the offending value |
| `SQL_MULTIPLE_STATEMENTS` | info | statements ran in order; only the selected one is shown | badge in result viewer |
| `TIMEOUT` | warn | exceeded `timeoutMs`; worker terminated | banner + reset option (§9.1 L487) |
| `WORKER_CRASH` | fatal | worker died unexpectedly | recovery banner + respawn from snapshot |
| `OUTPUT_TRUNCATED` | info | row/byte cap hit | explicit "dipotong" badge (FR-07) |
| `EVAL_SOLUTION_INVALID` | fatal | reference solution failed on a fixture | logged to DEFECTS; user sees a neutral message |

## Evaluation

| Code | Severity | Meaning |
|---|---|---|
| `EVAL_COLUMN_COUNT` | warn | wrong number of output columns |
| `EVAL_COLUMN_ORDER` | warn | right columns, wrong order |
| `EVAL_COLUMN_NAME` | warn | alias/name mismatch where the task demands it |
| `EVAL_ROWS_EXTRA` | warn | more rows than expected |
| `EVAL_ROWS_MISSING` | warn | fewer rows than expected |
| `EVAL_ROWS_VALUE` | warn | same shape, different values |
| `EVAL_ROWS_DUPLICATE` | warn | multiplicity mismatch (deduped when it shouldn't be) |
| `EVAL_ORDER` | warn | correct set, wrong order where ordering is required |
| `EVAL_STATE` | warn | final DB state does not match for DML/DDL |
| `EVAL_PLAN` | warn | plan does not use the required index |
| `EVAL_STRUCTURE` | warn | required construct (WITH/BEGIN) missing where the concept is the lesson |
| `EVAL_FIXTURE_ONLY` | warn | passes the visible fixture, fails a hidden one (hardcoding signal) |

## Data / import / storage

| Code | Severity | Meaning |
|---|---|---|
| `IMPORT_UNSUPPORTED` | error | file type/encoding not supported |
| `IMPORT_TOO_LARGE` | error | exceeds the size limit (default 10 MB) |
| `IMPORT_ODD_COLUMNS` | error | inconsistent column count across rows |
| `IMPORT_DUPLICATE_HEADER` | warn | duplicate header names were disambiguated, shown to the user |
| `IMPORT_UNSAFE_IDENTIFIER` | warn | table/column name was quoted/normalised |
| `STORAGE_FULL` | warn | IndexedDB quota exceeded (NFR-08) |
| `STORAGE_UNAVAILABLE` | warn | IndexedDB blocked (private mode) — app runs in memory |
| `EXPORT_FORMULA_NEUTRALISED` | info | a value starting with `= + - @` or tab/CR was escaped (FR-19) |

## Mapping rule

Worker/SQL errors map from sqlite messages in `src/runtime/errorMap.ts`; a message that matches no
pattern becomes `SQL_SYNTAX` with the raw message appended. Never guess a cause that was not observed
(§7.5 L406).
