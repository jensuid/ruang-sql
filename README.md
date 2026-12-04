# Ruang SQL — Interactive Learning Lab

**Live:** https://jensuid.github.io/ruang-sql/ · **Repo:** https://github.com/jensuid/ruang-sql

[![verify](https://github.com/jensuid/ruang-sql/actions/workflows/ci.yml/badge.svg)](https://github.com/jensuid/ruang-sql/actions/workflows/ci.yml)
[![pages](https://github.com/jensuid/ruang-sql/actions/workflows/pages.yml/badge.svg)](https://github.com/jensuid/ruang-sql/actions/workflows/pages.yml)

A mission-first SQL learning lab for the browser. Learners investigate a small shop dataset with
real SQL (SQLite compiled to WebAssembly), get layered feedback, request hints, and build a skill
profile. No account, no backend, no data leaves the device.

Built from the product specification in `docs/spec/` via the AIF/spec2app framework; the working
records live in `docs/agent/`.

## Quick start

```bash
pnpm install
pnpm dev            # http://localhost:5173
```

```bash
pnpm build          # typecheck + production build
pnpm preview        # serve dist/
pnpm test           # 103 unit tests (vitest)
pnpm e2e            # 34 E2E: journeys, acceptance, a11y, perf, CSV, offline, datasets, report
pnpm check:contrast # WCAG AA audit of the design tokens (light + dark)
```

Toolchain rules for this repo: **pnpm** for JavaScript, **uv** for any Python (see `scripts/` and
`.npmrc` — both caches are project-local because the home caches are not writable on this machine).

## What is implemented

| Area | State |
|---|---|
| Mission Lab: brief, schema explorer, editor, results, coach, hints, debrief | done |
| Layered evaluator (7 layers, hidden fixtures, DML/DDL/plan checks) | done |
| 24 missions across 2 datasets | done |
| Explore Lab: free SQL, persistent sandbox, saved queries, history, CSV import/export | done |
| Skill map, My Work, autosaved drafts, resume-last-mission | done |
| Project package export/import + skill-based recommendations | done |
| Offline reload (service worker), CSP, installable manifest, activity viewer | done |
| Learning report with pilot metrics + JSON/CSV export, clear-editor button | done |
| Timeout/cancel with worker kill + recovery, output caps | done |
| Accessibility: landmarks, live regions, keyboard shortcuts, focus rings, mobile tabs | done |
| Offline-capable: self-hosted fonts, self-hosted wasm, zero third-party requests | done |

Project portability (FR-26) and skill recommendations (FR-27) are implemented: export a package from
My Work, import it on another profile, and Home suggests practice based on weak skills.

## How the learning loop works

```
brief → schema → hypothesis (optional) → query → result → check → feedback → debrief → transfer
```

`Check` never compares against stored rows. For every fixture (1 visible + 2 hidden) it runs the
**reference solution** on a fresh clone, runs the learner's SQL on another clone, and compares:

1. execution (errors are separated from wrong answers)
2. column count / order / names when the task names them
3. values as a multiset — NULL stays NULL, duplicates are preserved
4. ordering only when the task asks for it
5. data variants — passing the visible fixture but failing a hidden one raises `EVAL_FIXTURE_ONLY`
6. database state for DML/DDL/transactions
7. query plan / structural tokens where the construct is the lesson

That is why a hardcoded `WHERE id IN (5, 17)` passes the visible data and fails the others.

## Architecture

```
main thread (React 19 + Tailwind 4)
  ├─ screens: Home · Missions · MissionLab · ExploreLab · SkillMap · MyWork
  ├─ IndexedDB (idb): drafts, attempts, skill progress, queries, history, snapshots, events
  └─ worker client ── postMessage ──► Web Worker
                                      ├─ sql.js (pinned 1.17.0, self-hosted wasm)
                                      ├─ session DB (mission sandbox | explore project)
                                      └─ clone-and-compare evaluator
```

- **Timeout:** sql.js is synchronous inside the worker, so the main thread owns the deadline
  (5 s + 250 ms). On expiry it terminates the worker, reports `TIMEOUT`, and respawns from the last
  snapshot — the UI never freezes.
- **Isolation:** checks always run on clones; mission SQL can never damage the seed fixture.
- **Caps:** 500 rows / 2 MB enforced in the worker before anything reaches React.
- **Persistence:** IndexedDB for everything durable; localStorage only for the theme, accent
  palette, and panel sizes.
- **Layout:** the Mission Lab's three panels and the editor/result split are draggable and
  keyboard-resizable (`role="separator"`, arrow keys, double-click to reset).

Contracts are frozen in `docs/contracts/` (worker protocol, evaluator, data schema, mission schema,
error taxonomy, design tokens). Architecture notes: `docs/architecture/ARCHITECTURE.md`.

## Repository map

```
src/
  runtime/   worker protocol, statement splitter, sql.js core, worker client
  eval/      pure comparison, check orchestration, feedback copy
  content/   dataset + hidden fixtures, 18 missions, skills
  db/        IndexedDB schema + repositories + autosave
  ui/        shell, screens, components, editor, data views
  state/     repository context, theme, worker hook
tests/
  unit/      helpers
  e2e/       Journeys, acceptance criteria, visual evidence
docs/
  spec/      pinned spec + REQUIREMENTS.md
  contracts/ frozen interfaces
  agent/     AIF registries (state, decisions, evidence, traceability, …)
  design/    DESIGN-SYSTEM.md + captured frames
scripts/     uv-run Python helpers (font fetch)
```

## Notes and limits

- SQL dialect is SQLite; `strftime`, `PRAGMA`, `EXPLAIN QUERY PLAN` are taught deliberately.
- Four accent palettes (teal, indigo, plum, forest) — pick one from the header; the neutral warm
  paper stays the same. All palettes are contrast-audited in both themes.
- CSV import treats `1250,5` as text; only dot decimals are inferred as REAL. Deliberate: ambiguous
  separators are not guessed.
- Playwright defaults to installed Google Chrome locally; CI runs the same suite on Firefox and
  WebKit (all green). Use `PLAYWRIGHT_BROWSERS=firefox|webkit pnpm e2e` on a supporting host.
- The service worker is production-only. Offline means "reload and keep using the app"; it is not a
  background-sync PWA.
- Storage is per browser profile. Clearing site data deletes drafts, progress, and snapshots; the UI
  says so in My Work.
