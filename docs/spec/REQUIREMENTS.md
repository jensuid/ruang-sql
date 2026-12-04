# REQUIREMENTS — Ruang SQL · Interactive Learning Lab

Derived from the pinned spec (`docs/spec/…`, SHA-256 `bb557af3…48cbdd`). Spec line refs are for
that snapshot. Every FR below is testable; every AC maps to §11.1.

## 1. Product decisions treated as binding principles (§01, lines 64–71)

| ID | Decision | Ref |
|---|---|---|
| `DEC-01` | Mission-first centre of experience; topic list is not the primary screen | L66 |
| `DEC-02` | Guided discovery + free sandbox; short contextual theory | L67 |
| `DEC-03` | One SQLite engine in a Worker, sandbox per mission/project | L68 |
| `DEC-04` | 18 core topics as competency backbone, reinforced with prediction + source patterns | L69 |
| `DEC-05` | IndexedDB for drafts/progress/DB/projects; localStorage only for light prefs | L70 |
| `DEC-06` | Single-user, browser-first, local-first; account sync may follow | L71 |
| `DEC-07` | One lab, two contexts: Mission (brief/help/evaluator/progress) vs Explore (free, no grading) | L623–624 |
| `DEC-08` | UI language: Bahasa Indonesia default; SQL keywords stay SQL | L655 |
| `DEC-09` | SQL dialect: SQLite, documented as such | L656 |
| `DEC-10` | No accounts in MVP | L657 |

## 2. Functional requirements (§05, lines 247–275)

| ID | Feature | Requirement (acceptance-level) | Priority | Spec |
|---|---|---|---|---|
| `FR-01` | Home & continue | User can resume last mission or start the intro mission without an account | P0 | L249 |
| `FR-02` | Mission brief | Each mission carries context, question, goal, active dataset, success criteria | P0 | L250 |
| `FR-03` | Schema explorer | Tables, column names, types, keys/relations, sample rows | P0 | L251 |
| `FR-04` | SQL editor | Multi-statement SQL, Ctrl/⌘+Enter, visible running status | P0 | L252 |
| `FR-05` | Run query | Executes in SQLite inside a Web Worker; UI must not freeze | P0 | L253 |
| `FR-06` | Cancel & reset | Stop a query that exceeds its limit; reset sandbox to initial snapshot | P0 | L254 |
| `FR-07` | Result viewer | Columns, rows, NULL display, row count, duration, truncation badge | P0 | L255 |
| `FR-08` | Guided check | Missions expose Check that evaluates result and/or DB state | P0 | L256 |
| `FR-09` | Feedback | Diagnosis by schema, content, ordering, and task-specific rules | P0 | L257 |
| `FR-10` | Hint ladder | Progressive hints; opening a hint is recorded as help context, not punishment | P0 | L258 |
| `FR-11` | Debrief | Solution + reasoning can be opened; "independent" distinguished from "with help" | P0 | L259 |
| `FR-12` | Prediction | Selected missions ask for a prediction (row count, grain, clause effect) before Run | P1 | L260 |
| `FR-13` | Micro quiz | 1–2 question quiz for concept/pitfall; never blocks mission access | P1 | L261 |
| `FR-14` | Skill progress | Show topics attempted, passed independently, passed with hints, or needing retry | P0 | L262 |
| `FR-15` | Draft autosave | Editor SQL and active mission auto-saved in browser | P0 | L263 |
| `FR-16` | Explore Lab | Run queries outside a challenge with no right/wrong evaluator | P0 | L264 |
| `FR-17` | CSV import | Import CSV with preview, delimiter, header, column types | P1 | L265 |
| `FR-18` | Workspace persistence | DB snapshot and queries survive sessions in browser | P1 | L266 |
| `FR-19` | CSV export | Export query results; neutralise spreadsheet formula injection in strings | P1 | L267 |
| `FR-20` | Saved queries | Name, save, open, delete queries | P1 | L268 |
| `FR-21` | Query history | Last queries with time, dataset context, status, duration (local) | P1 | L269 |
| `FR-22` | Project / capstone | Capstone mission combines several skills and asks for insight interpretation | P1 | L270 |
| `FR-23` | Dataset variants | Evaluator runs user SQL against a second/hidden fixture to defeat hardcoding | P0 | L271 |
| `FR-24` | Keyboard & mobile | Core functions usable by keyboard; usable mobile navigation | P0 | L272 |
| `FR-25` | Offline resilience | Core content and engine reopen without third-party CDN dependency | P1 | L273 |
| `FR-26` | Project portability | Export/import a local project (queries + dataset/snapshot) | P2 | L274 |
| `FR-27` | Skill recommendations | Recommend practice missions for unstable skills | P2 | L275 |

## 3. Non-functional requirements (§09, lines 472–498)

| ID | Category | Requirement | Measurable criterion | Gap note |
|---|---|---|---|---|
| `NFR-01` | Reliability | Queries run in Worker; UI responsive; worker stoppable; session recoverable | Mission timeout 5 s; UI stays interactive | Method/environment unspecified → **NFR-GAP-1** |
| `NFR-02` | Performance | Fast first result; bounded preview/output | 20–500 row datasets feel instant; preview ≤ 500 rows | "feels instant" unmeasurable → **NFR-GAP-2** |
| `NFR-03` | Security | No server-side user SQL; worker has no network/FS access; sandbox per mission/project | No network calls in worker; validated import/export | Needs a CSP/no-fetch assertion test |
| `NFR-04` | Privacy | CSV processed locally; telemetry never carries query text or data without consent | Zero outbound dataset bytes in MVP flow | — |
| `NFR-05` | Accessibility | Keyboard focus, labels, aria-live status, contrast, readable tables, not colour-only | Main nav + editor usable mouse-free; status announced | — |
| `NFR-06` | Responsive | Desktop-first editor; missions/schema usable on tablet/mobile | Panels stack; editor resizable | — |
| `NFR-07` | Compatibility | Modern browsers; SQLite/SQL.js version pinned; taught features tested | Chrome, Edge, Firefox, Safari current versions | Exact min versions unspecified → **NFR-GAP-3** |
| `NFR-08` | Recoverability | Autosave draft/project; explicit reset; project export for backup | Reload never loses saved draft/project | — |
| `NFR-09` | SQL safety | Kill worker on timeout; cap bytes to UI; clone snapshots; quote CSV identifiers; pin engine/WASM; document SQLite limits | Timeout kills worker; destructive SQL never touches seed | L485–497 |

## 4. MVP acceptance criteria (§11.1, lines 527–549)

| ID | Criterion | Maps to |
|---|---|---|
| `AC-01` | Start intro mission without account; see brief + dataset schema | FR-01, FR-02, FR-03 |
| `AC-02` | Run SELECT, multi-statement, and an erroring query without freezing UI | FR-04, FR-05 |
| `AC-03` | Timeout cancels the Worker; app remains usable | FR-06, NFR-01 |
| `AC-04` | Mission has Check, hint ladder, solution and debrief | FR-08, FR-10, FR-11 |
| `AC-05` | Evaluator checks column names/order when required, values, NULL, duplicates, order when specified | FR-09, FR-23 |
| `AC-06` | Every core mission tested on ≥2 schema-equivalent, content-different fixtures | FR-23 |
| `AC-07` | Mission SQL/DDL/DML cannot damage the permanent seed fixture | FR-06, NFR-09 |
| `AC-08` | Draft, last mission and progress survive reload | FR-14, FR-15, FR-18 |
| `AC-09` | User can switch to Explore Lab and query with no right/wrong | FR-16 |
| `AC-10` | Explicit reset restores a documented initial state | FR-06 |
| `AC-11` | Screen-reader status for running/success/error/cancel | NFR-05 |
| `AC-12` | No personal CSV data leaves the browser in the MVP flow | NFR-04 |

## 5. Test matrix (§11.2, lines 551–564)

| ID | Area | Key cases |
|---|---|---|
| `TA-01` | SELECT/result | correct, wrong alias, extra column, duplicate rows, NULL |
| `TA-02` | Ordering | no ORDER BY vs task that explicitly demands order |
| `TA-03` | JOIN | customer without orders, duplicate names, one-to-many |
| `TA-04` | Aggregation | incomplete GROUP BY, COUNT(*) vs COUNT(col), HAVING vs WHERE |
| `TA-05` | Mutations | INSERT/UPDATE/DELETE right & wrong; no WHERE; CREATE TABLE CHECK |
| `TA-06` | Transaction | BEGIN/COMMIT, ROLLBACK, failure mid-transaction |
| `TA-07` | Import/export | comma/semicolon/tab, quotes, newlines, BOM, duplicate headers, formula strings |
| `TA-08` | Persistence | reload, tab close, quota full, project reset |
| `TA-09` | Performance | slow query, large result, cancel, worker failure |
| `TA-10` | Accessibility | keyboard-only, screen-reader status, zoom, mobile viewport |

## 6. Regression checks inherited from source apps (§11.3, lines 566–579)

| ID | Check |
|---|---|
| `RG-01` | Default start is not LEFT JOIN (initial module index bug) |
| `RG-02` | Learning mode cannot permanently mutate the base dataset |
| `RG-03` | Evaluator rejects queries that merely imitate one fixture's output |
| `RG-04` | Column names, requested ordering, NULL and duplicate rows are actually tested |
| `RG-05` | DDL/transaction tasks verified by final state, not keyword regex |
| `RG-06` | Imported tables, queries and drafts survive reload under the new persistence rules |
