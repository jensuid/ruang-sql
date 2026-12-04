# DELIVERY — Ruang SQL 0.1.0

Handover pack for the accepted MVP. Everything here is reproducible from a clean clone.

## 1. What this is

**Live:** https://jensuid.github.io/ruang-sql/
**Repo:** https://github.com/jensuid/ruang-sql

A browser-only, local-first SQL learning lab built from the product specification in
`docs/spec/` with the AIF/spec2app framework. No backend, no account, no analytics network calls.

## 2. Run it

```bash
pnpm install
pnpm dev                 # http://localhost:5173
pnpm build && pnpm preview
```

Requirements: Node ≥ 22, pnpm 11. Python helpers use `uv` (`scripts/download_fonts.py`).

## 3. Verify it

| Check | Command | Last result (2026-12-04) |
|---|---|---|
| Types | `pnpm typecheck` | 0 errors |
| Unit / integration | `pnpm test` | 103 passed / 8 files |
| Build | `pnpm build` | success, chunks < 500 kB |
| End-to-end | `pnpm e2e` | 23 passed (Chrome) |
| WCAG contrast | `pnpm check:contrast` | ALL PASS (4 palettes × 2 themes) |

Evidence index: `docs/agent/QA-EVIDENCE.md`. Release ledger: `docs/agent/FINAL-VERIFICATION.md`.

## 4. What is inside

- `src/runtime` — worker protocol, statement splitter, sql.js core, timeout client.
- `src/eval` — pure comparison, check orchestration, Indonesian feedback copy.
- `src/content` — dataset `toko-kecil@1` + 2 hidden fixtures, 18 missions, skills.
- `src/db` — IndexedDB schema, repositories, debounced autosave.
- `src/ui` — shell, 6 screens, editor, data views, layout/resizers.
- `docs/contracts` — worker protocol, evaluator, data schema, mission schema, error taxonomy, tokens.
- `docs/design` — design system + reviewed frames (`frames/`).
- `docs/agent` — all AIF registries (state, decisions, defects, evidence, traceability).

## 5. Decisions you may need to revisit

| Area | Current choice | Where |
|---|---|---|
| Accent palette | Teal default, 4 alternatives, user-switchable | `DECISIONS D-16`, `DESIGN-TOKENS v1.3` |
| Type | Plus Jakarta Sans for UI **and** display, JetBrains Mono for code | `D-19` |
| Panels | Resizable, persisted, keyboard-operable | `D-17`, `layout.spec` |
| Evaluator | Semantic comparison; structure only where the concept is the lesson | `EVALUATOR-CONTRACT v1.1` |
| CSV decimals | Dot decimals infer REAL; comma decimals stay TEXT | `D-12` |

## 6. Known limits (honest)

- Firefox/Safari not verified on this machine (Playwright browsers unsupported on macOS 13).
- Offline reload works via a same-origin service worker (production build only); background sync is
  not implemented.
- Storage is per browser profile; clearing site data deletes drafts/progress/snapshots (the UI says so).
- Telemetry records locally but there is no viewer.
- Cloud sync, AI tutor and dataset marketplace remain out of scope (spec §3.5).

## 7. If you continue

1. Add a remote and push; CI is ready in `.github/workflows/ci.yml`.
2. Cross-browser job: run the same E2E on Firefox/WebKit on a newer host.
3. P2 shipped: project packages (FR-26) and recommendations (FR-27).
4. Pilot readiness shipped: learning report + export, `PILOT-SCRIPT.md`.
4. Stage 4 shipped: second dataset `perpustakaan@1` + 6 missions.
4. Spec proposals `SC-01` (NFR measurement recipes) and `SC-02` (fixture scope) await a decision.

## 8. Release

- Version: `0.5.0` (`package.json`), tags `v0.1.0` … `v0.5.0`.
- Accepted by the human on 2026-12-04 (G6), recorded in `docs/agent/UX-APPROVALS.md`.
