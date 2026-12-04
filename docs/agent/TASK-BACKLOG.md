# TASK BACKLOG — Ruang SQL

Every task: ≤1 session, numbered testable ACs, explicit out-of-scope. Task contracts follow
`references/TASK-CONTRACT.md`; the full contract for a task is pasted at its session start.
Budgets are declared exceptions where a task necessarily touches more than 6 files (scaffolding).

## Wave 1 — Foundation (T-01…T-05)

### T-01 · Project scaffold & design system
- Wave W1 · FR refs: FR-24, NFR-05, NFR-06 · Spec §4.1, §9 · Design: DP-01
- Mode SEQ · Depends: — · Tier M
- Objective: a buildable Vite+React+TS app with Tailwind v4, frozen tokens, self-hosted fonts and the
  base primitives (Button, Badge, Card, Panel), rendering a token sheet.
- Files: `package.json`, `.npmrc`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`,
  `src/styles.css`, `src/lib/cn.ts`, `src/ui/components/{button,badge,card,panel}.tsx`
  *(budget exception: scaffolding 11 files, declared)*
- AC: 1) `pnpm build` exits 0; 2) `pnpm typecheck` exits 0; 3) no raw hex outside tokens;
  4) light+dark token sheet renders; 5) fonts load from local assets (no network).
- Out of scope: any screen, worker, evaluator, persistence.

### T-02 · Worker SQL runtime
- Wave W1 · FR-04, FR-05, FR-06, FR-07 · Spec §8.2, §9.1 · Design: none
- Mode SEQ · Depends: T-01 · Tier L
- Objective: typed worker that initialises sql.js from local wasm, executes multi-statement SQL,
  splits statements safely, enforces caps, and supports hard timeout/cancel + reset + snapshot.
- Files: `src/runtime/{protocol,statements,limits,errorMap,sqlWorker,client}.ts`, `src/runtime/*.test.ts`
- AC: 1) `SELECT 1` → one row; 2) `;` inside strings/comments not split; 3) caps truncate with truthful flags;
  4) 5 s timeout terminates + respawns; 5) reset restores seed; 6) no network calls in worker;
  7) all unit tests pass.
- Out of scope: evaluator, UI, persistence.

### T-03 · Datasets, fixtures & schema introspection
- Wave W1 · FR-03, FR-23 · Spec §6.2 · Design: none
- Objective: deterministic `toko-kecil@1` seed (24 customers / 48 orders with deliberate anomalies),
  3 schema-equivalent fixtures (1 visible, 2 hidden), and table/column introspection for the explorer.
- Files: `src/content/{datasets,fixtures,schema}.ts`, `src/content/*.test.ts`
- AC: 1) seed loads clean; 2) anomaly checklist verified by query; 3) hidden fixtures schema-equal,
  content-different; 4) introspection returns tables/columns/types/keys/sample rows; 5) tests pass.
- Out of scope: mission content, UI.

### T-04 · Layered evaluator
- Wave W1 · FR-08, FR-09, FR-23 · Spec §7.2–7.4, §11.1 AC-05/06 · Design: none
- Mode SEQ · Depends: T-02, T-03 · Tier L
- Objective: clone-and-compare evaluator with layers 1–7, expected results computed from the reference
  solution per fixture, multiset + NULL + ordering rules, state and plan checks, feedback codes.
- Files: `src/eval/{compare,runCheck,feedback,types}.ts`, `src/eval/*.test.ts`
- AC: 1) 5 mismatch classes distinguished; 2) NULL≠'' and duplicates preserved; 3) order only when
  required; 4) hidden fixture failure reports `EVAL_FIXTURE_ONLY`; 5) DML/DDL state diff detected;
  6) plan check works; 7) all tests pass.
- Out of scope: UI, content authoring.

### T-05 · IndexedDB persistence
- Wave W1 · FR-14, FR-15, FR-18, FR-21 · Spec §8.3–8.4 · Design: none
- Objective: `ruang-sql` v1 stores + repositories with autosave debounce, quota handling, pruning.
- Files: `src/db/{schema,repositories}.ts`, `src/db/*.test.ts`
- AC: 1) draft round-trip; 2) progress increments independent/assisted separately; 3) snapshot
  round-trip preserves DB bytes; 4) quota error surfaces `STORAGE_FULL` without data loss;
  5) history pruned to 50; 6) tests pass.
- Out of scope: UI.

## Wave 2 — Mission Lab MVP (T-06…T-09)

### T-06 · App shell, navigation, Home
- Wave W2 · FR-01, FR-24 · Spec §4.3 · Design: DP-02
- Objective: shell with rail/bottom tabs, route state, Home with continue-card + recommended mission.
- AC: 1) Home renders with no history; 2) continue resumes last mission; 3) nav is keyboard operable;
  4) mobile tabs switch panels; 5) screenshots light+dark.
- Out of scope: mission execution UI.

### T-07 · Mission Lab — brief, schema, editor, results
- Wave W2 · FR-02, FR-03, FR-04, FR-05, FR-07 · Spec §4.4 · Design: DP-03
- Objective: three-panel lab wired to the worker: brief, schema explorer with samples, CodeMirror
  editor with Ctrl/⌘+Enter, result table with metadata and truncation badge, run status.
- AC: 1) run shows rows/cols/duration; 2) error shows fragment + taxonomy copy; 3) schema panel shows
  types/keys/samples; 4) panic-free on empty result; 5) responsive stacking at <900 px.
- Out of scope: coach, check, progress.

### T-08 · Coach — check, feedback, hints, debrief
- Wave W2 · FR-08, FR-09, FR-10, FR-11 · Spec §7.4–7.5 · Design: DP-03
- Objective: Check runs the evaluator and renders per-layer diagnosis in Indonesian; 3-step hint ladder
  records help; solution/debrief opens with "mandiri" vs "dengan bantuan" status; aria-live announcements.
- AC: 1) fail shows actionable diagnosis, not "wrong"; 2) hint 2 locked until hint 1 opened; 3) solution
  open flips status to assisted; 4) pass shows debrief + transfer; 5) announcements fire.
- Out of scope: persistence of results beyond attempts.

### T-09 · Six missions, progress, autosave, E2E
- Wave W2 · FR-14, FR-15, FR-23 · Spec §6.1, §11.1 AC-06/08 · Design: DP-05 partial
- Objective: missions m01–m06 authored per schema with 2 hidden fixtures each; skill progress and
  draft autosave wired; Playwright journey covering run→fail→hint→pass→reload.
- AC: 1) content lint passes for 6 missions; 2) draft survives reload; 3) progress records
  independent/assisted; 4) E2E green; 5) screenshots of pass + fail.
- Out of scope: missions 7–18.

## Wave 3 — Full path (T-10…T-13)

### T-10 · Missions 07–18 incl. capstone — FR-22, FR-12, FR-13
Author the remaining 12 missions (JOIN, LEFT JOIN, subquery, CTE, window, UNION, dates, DML, DDL,
transactions, indexes, capstone), predictions/quiz where specified, 2 hidden fixtures each.

### T-11 · Explore Lab + saved queries + history — FR-16, FR-18, FR-20, FR-21
Free query surface, persistent snapshot, save/open/delete named queries, last-50 history, reset DB.

### T-12 · CSV import/export — FR-17, FR-19
Delimiter detection, preview, header/type inference, duplicate headers, 10 MB cap, formula
neutralisation on export (`= + - @`, tab, CR), tests for TA-07.

### T-13 · Skill Map, My Work, a11y/mobile/offline pass — FR-14, FR-25, FR-24, NFR-05/06/07
Skill grid with 4-step meters, My Work listing, keyboard/mobile audit, offline reload check,
visual QA screenshots for every frame, FINAL-VERIFICATION fill.

### T-14 · Project package export/import — FR-26
Build a portable JSON package (snapshot base64 + saved queries + metadata), validate on import
(magic bytes, version, size), replace the project atomically, and surface a summary dialog.
Tests: `projectPackage.test`, `repositories.test`, `project.spec`.

### T-15 · Skill recommendations — FR-27
Rank missions from `SkillProgress` (weak/assisted/untouched skills first, independent excluded) and
surface the top three on Home with a reason. Tests: `recommend.test`, `recommend.spec`.

### T-16 · Library dataset + fixtures — Stage 4
`perpustakaan@1`: anggota/buku/peminjaman with the same pedagogical anomalies, two deterministic
hidden fixtures, dataset registry + fixture resolver. Tests: `fixtures.test` (12).

### T-17 · Six library missions — Stage 4
p01–p06 reusing existing skills in a new schema; content lint runs every solution on its dataset's
three fixtures. Tests: `missions.test` (9).

### T-18 · Dataset-aware surfaces — Stage 4
Mission Lab seeds/checks per mission dataset; Missions grouped by dataset; Explore dataset switcher
with per-dataset projects; My Work lists both; Skill map labels context. Tests: `library.spec` (3).

## Deferred (nothing blocking)
- Cloud sync, AI tutor, dataset marketplace (spec §3.5 non-goals / §12.2 P2 expansion).

## Dependency DAG

```
T-01 → T-02 → T-04
T-01 → T-03 → T-04
T-01 → T-05
T-01 → T-06 → T-07 → T-08 → T-09 → T-10
                       T-11 → T-12 → T-13
```
No cycles. All tasks SEQ (single agent; shared registries and content files).
