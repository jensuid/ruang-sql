# QA-EVIDENCE — Gate Evidence (D2)

Format: `gate · date · command · result`. Raw tails only; no row is backfilled (D2.4).
Environment: macOS (Intel), Node 24.19.0, pnpm 11.28.5, system Google Chrome.

| Gate | Date | Command | Result |
|---|---|---|---|
| G0 intake | 2026-12-04 | `shasum -a 256 ideas/*.md docs/spec/*.md` | `bb557af3…48cbdd` for both — pins match |
| G0 intake | 2026-12-04 | `shasum -a 256 CLAUDE.md AGENTS.md` | `8f557944…18e5` both — RULES.md verbatim |
| G2 planning | 2026-12-04 | traceability audit (TRACEABILITY.md) | 25/27 FR mapped; FR-26/27 deferred by Q-09; 0 orphan tasks |
| T-01 | 2026-12-04 | `pnpm build` | `✓ built in 703ms`; fonts emitted as local assets (no CDN) |
| T-02 | 2026-12-04 | `pnpm test` | `Test Files 2 passed · Tests 26 passed` |
| T-03 | 2026-12-04 | `pnpm test` | `Test Files 3 passed · Tests 36 passed` |
| T-04 | 2026-12-04 | `pnpm test` | `Test Files 5 passed · Tests 66 passed` |
| T-05 | 2026-12-04 | `pnpm test` | `Test Files 6 passed · Tests 79 passed` |
| T-09 content lint | 2026-12-04 | `pnpm test` | `Test Files 7 passed · Tests 87 passed` (solutions run on 3 fixtures, column contract checked) |
| T-12 CSV | 2026-12-04 | `vitest run src/lib/csv.test.ts` | `Tests 16 passed (16)` |
| **G6 gate** | 2026-12-04 | `pnpm typecheck` | `tsc --noEmit` → exit 0, no output |
| **G6 gate** | 2026-12-04 | `pnpm test` | `Test Files 8 passed (8)` · `Tests 103 passed (103)` |
| **G6 gate** | 2026-12-04 | `pnpm build` | `✓ built in 6.55s`; chunks 400.51 kB / 392.47 kB (code-split; no >500 kB warning) |
| **G6 gate** | 2026-12-04 | `pnpm e2e` | `10 passed (2.4m)` — journeys, AC-03 timeout, AC-07/10 reset, AC-08 reload, CSV import/export, zero third-party requests |
| Visual evidence | 2026-12-04 | Playwright screenshots | 11 frames in `docs/design/frames/` (light, dark, mobile, idle/result/pass, explore, skills, work) |
| Offline posture | 2026-12-04 | E2E request monitor | no request outside `127.0.0.1:5199`, `data:`, `blob:` during the flow |
| Asset locality | 2026-12-04 | `grep -rhoE "https?://…" dist` | only XML namespace URIs + doc links; no CDN asset URL in the bundle |
| Contrast (WCAG AA) | 2026-12-04 | `pnpm check:contrast` | light + dark, 17 pairs each → `ALL PASS` (text ≥4.5:1, control boundary ≥3:1) |
| Keyboard-only core journey | 2026-12-04 | `pnpm exec playwright test tests/e2e/a11y.spec.ts` | 3 passed — Tab→skip link→CTA→editor→⌘⏎ run→⌘⇧⏎ check |
| Markup audit (all screens) | 2026-12-04 | same suite | no unnamed buttons, unlabeled inputs, positive tabindex; exactly 1 `h1`; live region present per screen |
| Performance (NFR-02) | 2026-12-04 | `pnpm e2e` (`perf.spec`) | gated: `run_ms` and capped-query < 2500 ms (observed 150–754 / 545–1508); informational: `home_interactive_ms` 1.1–2.0 s, cold 3.5–6.9 s incl. wasm compile |
| Design revision 2 (E1–E3) | 2026-12-04 | `pnpm e2e` | **21 passed** (adds 3 resize tests, palette switching/persistence, palette frames) |
| Design revision 3 (E1/E2/E3) | 2026-12-04 | `pnpm e2e` | **23 passed** (adds 1267 px overflow test + 1024 px title test) |
| Coach shrink-safety | 2026-12-04 | `layout.spec` | at minimum pane width: no descendant paints past the panel; page overflow ≤1 px |
| Palette contrast | 2026-12-04 | `pnpm check:contrast` | 4 palettes × 2 themes → `ALL PASS` (teal/indigo/plum/forest) |
| Resizable panes | 2026-12-04 | `layout.spec` | drag left panel +70 px, keyboard −32 px, coach +60 px, editor +60 px, double-click resets to 300 px |
| FR-26 package round-trip | 2026-12-04 | `project.spec` | export → reset → import → imported table queryable again (2 rows), saved query restored |
| FR-27 recommendations | 2026-12-04 | `recommend.test` (5) + `recommend.spec` | weak/assisted/untouched ordering, independent excluded, Home list after a pass |
| Offline reload (FR-25) | 2026-12-04 | `offline.spec` | network off → reload → mission opens → SQL returns 24 rows |
| CSP under wasm | 2026-12-04 | `offline.spec` | zero `Refused to` / CSP console errors during a query |
| Library dataset anomalies | 2026-12-04 | `fixtures.test` | 3 fixtures each: unreturned loans, 2 never-borrowed books, heavy borrowers, 2 inactive, 2 NULL cities, no FK violations |
| Library missions | 2026-12-04 | `missions.test` | 24 missions × their own 3 fixtures: solutions run clean, column contract matches |
| Dataset switcher | 2026-12-04 | `library.spec` | library mission passes; Explore switches shop↔library with separate projects; Home points to the second dataset |
| Learning report | 2026-12-04 | `learningReport.test` (6) + `report.spec` | funnel, independent/assisted, hint depth, transfer, median; export contains no SQL |
| Clear editor | 2026-12-04 | `report.spec` | mission editor + draft cleared (survives reload); Explore editor cleared |
| Full E2E suite | 2026-12-04 | `pnpm e2e` | **34 passed** (journeys, AC-03/07/08/10, a11y, perf, layout, CSV, privacy, package, recommendations) |
| Cross-browser (CI) | 2026-12-04 | GitHub Actions runs `47316200073` | **firefox: success · webkit: success · chrome (verify): success** — all 28 E2E per engine |
| GitHub Pages deploy | 2026-12-04 | run `47316200124` | success — https://jensuid.github.io/ruang-sql/ returns 200, assets under `/ruang-sql/`, SW scope correct |

## Notes

- The E2E suite runs against the **production preview** (`build && preview`), not the dev server, so
  Vite's dependency-optimizer reload cannot mask a race.
- Playwright uses `channel: 'chrome'` + system Chrome (D-007); no browser download is performed.
- Unit tests use fake-indexeddb and a locally loaded sql.js wasm; no network is required.
