# ARCHITECTURE — Ruang SQL · Interactive Learning Lab

Version 1.0 · 2026-12-04 · derived from spec `bb557af3…` (§08 L413–471, §05, §07, §11)

## 1. Shape

Single-page, browser-only, local-first app. No backend, no account, no network at runtime.
One SQL runtime serves two contexts — **Mission** (graded, sandboxed, coach on) and **Explore**
(free, persistent, no grading). This is the spec's most important decision (§13.1 L617–624).

```
┌──────────────────────────── main thread (React) ────────────────────────────┐
│  UI shell: Home · Mission Lab · Explore Lab · Skill Map · My Work           │
│  State: app store (reducer) · persistence repo (idb) · a11y announcer        │
└───────────────▲───────────────────────────────┬──────────────────────────────┘
                │ postMessage (typed)           │ spawn/terminate
┌───────────────┴───────────────────────────────▼──────────────────────────────┐
│                         Web Worker (module)                                 │
│  sql.js (pinned, self-hosted wasm)                                          │
│  - session DB (mission sandbox | explore project)                           │
│  - clone-and-run for checks: visible fixture + hidden fixtures              │
│  - statement splitter · result selection · caps · duration                  │
│  - evaluator compare (pure module, shared with tests)                       │
└──────────────────────────────────────────────────────────────────────────────┘
```

## 2. Module map

| Path | Responsibility | Contract |
|---|---|---|
| `src/runtime/protocol.ts` | Message DTOs, invariants, error codes | WORKER-PROTOCOL |
| `src/runtime/sqlWorker.ts` | Worker entry: init, run, check, reset, export/import snapshot | WORKER-PROTOCOL |
| `src/runtime/client.ts` | Worker lifecycle: spawn, request/response by id, hard-timeout → terminate → respawn | WORKER-PROTOCOL |
| `src/runtime/statements.ts` | SQL statement splitting (strings, comments, `BEGIN…END`), result selection | WORKER-PROTOCOL §4 |
| `src/runtime/limits.ts` | 5 s timeout, 500-row / 2 MB caps, named constants + spec refs | §09 L476–477 |
| `src/db/repositories.ts` | IndexedDB stores via `idb` | DATA-SCHEMA |
| `src/eval/compare.ts` | Pure comparison: schema, rows, NULL, multiplicity, order, numeric typing | EVALUATOR-CONTRACT |
| `src/eval/runCheck.ts` | Orchestrator: clone → run solution → run user SQL → compare layers → verdict | EVALUATOR-CONTRACT |
| `src/eval/feedback.ts` | Map layer diffs → feedback codes + Indonesian copy + next step | ERROR-TAXONOMY |
| `src/content/*.ts` | Datasets, fixtures, 18 missions, skills, hints, debriefs | MISSION-SCHEMA |
| `src/ui/*` | Screens + components (shadcn-style primitives, Tailwind tokens) | DESIGN-TOKENS |
| `tests/unit/*` | Vitest: compare rules, statements, csv, stores, missions content lint | — |
| `tests/e2e/*` | Playwright: journeys + screenshots | — |

**Dependency direction:** UI → runtime client → protocol → worker; content → types; evaluator is
pure and shared by worker and tests. `eval/compare.ts` must not import DOM or IndexedDB.

## 3. Runtime model

**One worker at a time.** Every request carries `id`; responses are matched by `id`; stale ids are dropped.

**Two databases per worker:**
1. `session` — the DB the user sees. Mission context: created from a clone of the mission's visible
   fixture; mutated freely by the learner; NOT persisted beyond the attempt (draft SQL is). Explore
   context: created from the project snapshot if present, else the seed; snapshot written back after
   a successful run (debounced).
2. `check` — created per check request: fresh clone per fixture, discarded after the verdict. Never
   touches `session` (AC-07).

**Timeout and cancel.** sql.js executes synchronously inside the worker, so a busy loop cannot be
interrupted from inside. The **main thread** owns the clock: after `timeoutMs + 250 ms` grace it
terminates the worker and reports `TIMEOUT`; it then respawns and re-initialises from the last known
snapshot bytes. Inside the worker, a watchdog checks elapsed time between statements so multi-statement
batches stop early.

**Output caps.** Enforced in the worker, not the renderer: rows are truncated at 500 and serialized
bytes at 2 MB; the response carries `truncated: {rows: boolean, bytes: boolean}` so the result viewer
can say so (FR-07).

## 4. Evaluation pipeline

```
check(mission, userSql, context)
  for each fixture in mission.eval.fixtures        # visible (+1..2 hidden, same schema)
    clone fixture → read-only seed
    expected = run(mission.eval.solutionSql) on clone
    clone2 = clone fixture
    actual   = run(userSql) on clone2
    layer1 execution     : no error
    layer2 schema        : column count / order / names (per contract)
    layer3 rows          : multiset compare with NULL + multiplicity preserved
    layer4 order         : positional only if mission.eval.order === 'required'
    layer5 variants      : all fixtures must pass — kills hardcoding (FR-23)
    layer6 state         : for DML/DDL/tx — final DB state vs expected state
    layer7 plan          : for index mission — EXPLAIN QUERY PLAN assertion
  aggregate → verdict { pass, firstFailingLayer, diagnosis, fixtureResults }
```

Expected results are **computed from the reference solution at check time** on each fixture — not
hardcoded row sets. That makes hidden variants work for free and keeps content authoring honest.

## 5. Persistence model

IndexedDB (`ruang-sql` v1) holds drafts, attempts, skill progress, saved queries, history, project
snapshots and a local event log. localStorage holds only `theme` and panel-open prefs (DEC-05).
Autosave: editor draft debounced 400 ms; snapshot debounced 800 ms after a successful explore run.
Quota or write failure surfaces a non-blocking banner and never loses the in-memory buffer.

## 6. Content & fixtures

Dataset `toko-kecil@1`: `pelanggan` + `pesanan`, 24 + 48 rows, deliberate anomalies (no-order
customers, multi-order customers, NULL city, tied totals, cross-month dates, repeated names).
Each graded mission declares one visible fixture and 1–2 hidden fixtures that are schema-equivalent
and content-different. Fixtures are seed SQL strings in `src/content/fixtures/‑hidden.ts`; they are
not rendered anywhere in the UI.

## 7. Accessibility & responsive

- Landmarks: `header`, `main`, `nav`; one `h1` per screen.
- Live region: polite for progress, assertive for errors (AC-11).
- Keyboard: Ctrl/⌘+Enter run, Ctrl/⌘+Shift+Enter check, `?` shortcut sheet, focus-visible rings.
- Mobile ≤ 900 px: panels stack; Mission/Data, SQL, Coach become tabs; editor min-height 220 px.

## 8. Risks carried into build

| Risk | Mitigation |
|---|---|
| Evaluator too strict → valid alternative answers fail | Compare semantics, not shape; structure checks only where the concept is the goal |
| Evaluator too loose → hardcoding passes | 2 hidden fixtures per graded mission; row multiplicity preserved |
| Worker death loses work | respawn from snapshot; draft in IndexedDB; explicit recovery banner |
| Local data loss | warning in My Work + project export (P2) |
| Tailwind/shadcn drift | tokens frozen in DESIGN-TOKENS; primitives kept in-repo |
