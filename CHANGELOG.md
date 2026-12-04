# Changelog

All notable changes to Ruang SQL. Format loosely follows Keep a Changelog; versions are the app's.

## [0.5.0] — 2026-12-04

### Added

- **Learning report (pilot readiness)** — My Work now computes the §10 metrics from local data:
  mission funnel (opened → ran → checked → passed), independent vs assisted passes, solution-open
  count, hint-depth distribution, transfer attempted/passed rate, median time to first pass,
  per-skill table, active days and error rate. Six pilot metrics are shown against their targets.
- **Report export** — JSON and CSV downloads. The report contains no SQL text and no result rows.
- **Cross-dataset recommendations** — once ≥80% of the shop path is passed, Home recommendations
  pull from the library dataset to encourage transfer.
- **Transfer telemetry** — clicking a transfer task logs `transfer_attempted`; passing the target
  logs `transfer_passed`, so the transfer metric is real rather than inferred.
- **Clear editor button** — Mission Lab and Explore Lab can empty the editor in one click; the
  mission draft is cleared with it.
- `docs/delivery/PILOT-SCRIPT.md` — 30-minute moderated test with 5 tasks, observation sheet, and
  the spec's decision thresholds.
- 9 new tests (6 report unit, 3 E2E for clear + report export).

## [0.4.0] — 2026-12-04

### Added

- **Second dataset `perpustakaan@1`** — anggota (20), buku (15), peminjaman (60), with the same
  pedagogical anomalies: members who never borrow, books never borrowed, unreturned loans, NULL
  cities, inactive members, heavy borrowers and cross-month dates. Two deterministic hidden fixtures
  are schema-equivalent and content-different, generated from a pinned spec.
- **Six library missions (p01–p06)** reusing the existing competencies (projection, NULL, INNER JOIN,
  LEFT JOIN, aggregation/HAVING, monthly dates) in a different schema, so skill progress reflects
  transfer rather than memorising one dataset.
- **Dataset-aware app** — dataset registry and fixture resolver; Mission Lab seeds and checks against
  the mission's own dataset; Missions screen groups by dataset; Skill map labels each context;
  Home points to the second dataset.
- **Explore dataset switcher** — per-dataset sandbox projects, so shop and library data persist
  independently; My Work lists queries and history from both.
- 19 new tests (content lint across two datasets, fixtures, recommendations, 3 E2E).

## [0.3.1] — 2026-12-04

### Added

- **GitHub Pages deployment** — live at https://jensuid.github.io/ruang-sql/; CI green on Chrome,
  Firefox and WebKit; `VITE_BASE`-driven base
  path, base-aware service worker scope and manifest (`./`), shell copy as `404.html`, and a Pages
  workflow using the official actions.

## [0.3.0] — 2026-12-04

### Added

- **Offline reload (PWA)** — a same-origin service worker precaches the built shell (hashed JS/CSS
  parsed from `index.html`) and caches runtime assets on demand. Verified by an E2E that goes offline,
  reloads, and still runs a wasm-backed query. Cache matching ignores `Vary` (preview sends
  `Vary: Origin`).
- **Production CSP** — `default-src 'self'`, `script-src 'self' 'wasm-unsafe-eval'`, no third-party
  origins; injected only in builds so Vite HMR keeps working. E2E asserts zero CSP violations while
  compiling wasm.
- **Web app manifest + icon** — installable shell, theme colour matching the default teal.
- **Activity viewer in My Work** — the last 12 local events with Indonesian labels; names only,
  never SQL text or rows.
- **Browser matrix** — `PLAYWRIGHT_BROWSERS=chrome|firefox|webkit` and a CI matrix job, so
  cross-browser verification is one command on a supporting host.
- **Error boundary** — a render crash shows a recovery screen (reload / home) instead of a blank page.

### Fixed

- Offline reload previously served the HTML but failed the hashed JS/CSS because the cached response
  carried `Vary: Origin`; cache lookups now ignore `Vary`.

## [0.2.0] — 2026-12-04

### Added

- **Project package export/import (FR-26)** — a portable JSON file with the SQLite snapshot (base64,
  SQLite-magic validated), saved queries and metadata. Import validates format/version/size, shows a
  summary, then restores snapshot + queries atomically. Export/import feedback goes through the same
  live-region channel.
- **Skill-based recommendations (FR-27)** — Home ranks up to three missions from the capability
  profile: skills attempted but never passed independently first, then low-confidence, then untouched;
  independent missions are excluded and each row states why it was suggested.
- 15 new tests (10 package validation + 5 recommendation, plus repository restore and 3 E2E).

### Fixed

- E1/round-2 feedback: navigation rail 176 px; coach panel no longer clips when resized; display
  family unified with the UI family.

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
- Cloud sync, AI tutor and dataset marketplace remain out of scope (spec §3.5).
- Telemetry is local-only and has no viewer UI.

### Deferred / parked

- FR-26 project portability, FR-27 skill recommendations, cloud sync, AI tutor, leaderboards.
