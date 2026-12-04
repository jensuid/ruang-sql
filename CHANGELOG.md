# Changelog

All notable changes to Ruang SQL. Format loosely follows Keep a Changelog; versions are the app's.

## [0.1.0] — 2026-12-04

First accepted MVP (G6 accepted by the human, “sudah ok semua”).

### Added

- **Mission Lab** — brief, schema explorer with samples/keys/relations, CodeMirror 6 editor
  (schema-aware completion, ⌘/Ctrl+Enter run, ⌘/Ctrl+Shift+Enter check), result viewer with row/column
  counts, duration and truncation badge, coach panel with concept, 3-step hint ladder, debrief and
  transfer task.
- **Layered evaluator** — 7 layers (execution, schema, values as multiset, ordering only when asked,
  fixture variants, DB state for DML/DDL, query plan/structure). Expected results are computed by
  running the reference solution on each fixture clone, never hardcoded.
- **18 missions** across Dasar → Analisis → Lanjutan → Praktik → Proyek, each with concept, pitfall,
  3 hints, debrief, transfer, and 2 hidden fixtures; optional prediction and micro-quiz.
- **Explore Lab** — free SQL sandbox with persistent snapshot, saved queries, execution history,
  CSV import (delimiter/header/type detection, preview, 10 MB cap) and CSV export with formula
  neutralisation.
- **Skill map & My Work** — capability meters (independent/assisted), saved queries, last 50 runs,
  local-first warning and project reset.
- **Persistence** — IndexedDB for drafts, attempts, skill progress, queries, history, snapshots and
  local events; localStorage only for theme, accent palette, panel sizes.
- **Runtime safety** — SQLite (sql.js 1.17.0) in a module Worker, 5 s mission budget enforced by
  killing the worker and recovering from the last snapshot, 500-row / 2 MB output caps.
- **Design system** — warm “data workbench” light/dark themes, 4 accent palettes (teal, indigo,
  plum, forest), Plus Jakarta Sans + JetBrains Mono, self-hosted fonts, captioned table surfaces.
- **Resizable lab** — draggable and keyboard-operable separators for both side panels and the
  editor/result split, persisted, double-click reset.
- **Accessibility** — landmarks, one `h1` per screen, live regions for navigation and status,
  keyboard-only mission flow, WCAG AA contrast audit, mobile tab layout.
- **Verification** — 103 unit tests, 23 Playwright E2E tests, contrast audit for 4 palettes × 2 themes,
  zero third-party network requests.

### Known limits

- Cross-browser (Firefox/Safari) unverified — Playwright browsers unavailable on the build host
  (macOS 13); Chrome is the evidenced browser.
- CSV decimal commas are read as TEXT (ambiguous separator not guessed).
- `Project export/import` (FR-26) and `skill recommendations` (FR-27) are deferred (P2).
- Telemetry is local-only and has no viewer UI.

### Deferred / parked

- FR-26 project portability, FR-27 skill recommendations, cloud sync, AI tutor, leaderboards.
