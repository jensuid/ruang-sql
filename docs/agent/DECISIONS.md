# DECISIONS — Implementation Decisions (D-xx)

Format: `D-xx · date · context · decision · refs`. Only non-obvious calls; spec restatements are not decisions.

| ID | Date | Context | Decision | Refs |
|---|---|---|---|---|
| `D-01` | 2026-12-04 | Greenfield repo; the two source HTML apps named in the spec are absent | Build a new SPA from the spec; treat source-app findings as requirements (RG-01…RG-06), not as code to port | §2, §11.3, A-02 |
| `D-02` | 2026-12-04 | 27 FRs, 18 missions, 3 subsystems, UI-heavy | Tier **L**; full 18-file registry set | STATE.md |
| `D-03` | 2026-12-04 | Default execution mode | `MODE: INJECTION` for the project; per-wave mode chosen separately at G2 | D9.1 |
| `D-04` | 2026-12-04 | Spec §13.1 calls this the most important decision | One lab surface with two contexts (Mission / Explore); never three separate modes | §13.1 L617–624 |
| `D-05` | 2026-12-04 | Registry ownership needed for parallel safety | One writer per registry file; the integrator owns shared files (STATE, TRACEABILITY, WAVE-PLAN) | D6.2 |
| `D-06` | 2026-12-04 | Human directive (2026-12-04) | JS package manager is **pnpm**; any Python helper (fixture generation, screenshots) runs via **uv** with PEP 723 inline metadata; no npm/yarn, no bare pip | Human instruction |
| `D-07` | 2026-12-04 | npm cache in `~/.npm` is not writable by this user | Use project-local pnpm store `.pnpm-store/`; never `sudo chown` home caches | D-06 |
| `D-08` | 2026-12-04 | Human grants autonomous execution from planning through implementation, with a final review of plan + result | Proceed without per-task confirmation; G5/G6 become *review* gates reported at the end; the approval itself is recorded in OPEN-QUESTIONS and UX-APPROVALS. Nothing else is relaxed — no new deps, no spec edits, no gate soft-pass | Human answer (Q autonomy) |
| `D-09` | 2026-12-04 | Explanations in the app are Bahasa Indonesia, code/docs English | UI copy ID; docs, comments, commits EN | D8.3, DEC-08 |
| `D-10` | 2026-12-04 | Main bundle exceeded 500 kB with CodeMirror eager-loaded | Mission Lab and Explore Lab are `React.lazy` chunks; shell stays eager | §NFR-02 |
| `D-11` | 2026-12-04 | Evaluator needs `probeSql` to re-run a plan after learner DDL | Contract amended v1 → v1.1 (additive) and documented in both contract files | D7.5 |
| `D-12` | 2026-12-04 | CSV decimal commas are ambiguous (`1.250,5`) | Only dot decimals infer REAL; comma decimals stay TEXT and are shown in preview | §8.5 |
| `D-13` | 2026-12-04 | NFR-02 has no reference environment (SC-01) | Performance budgets measured on: Intel macOS 13, Node 24.19, system Chrome, localhost preview; run-to-result <2 s, cold start <6 s, logged per E2E run | NFR-02, SC-01 |
| `D-14` | 2026-12-04 | Interactive control boundaries failed WCAG 1.4.11 | Added `--control-line` token (additive token-contract amendment v1.1); decorative hairlines stay `--line/--line-2` | D-010, DESIGN-TOKENS v1.1 |
| `D-15` | 2026-12-04 | Eval E1: UI type read too thin | Inter → **Plus Jakarta Sans** (wider, sturdier at small sizes); Instrument Serif → **Fraunces** 600 with optical size; body weight 420, labels 600 | E1, DESIGN-TOKENS v1.2 |
| `D-16` | 2026-12-04 | Eval E2: orange accent rejected; alternatives requested | Accent became a **4-palette system** (teal default, indigo, plum, forest) switchable in the header, persisted; orange retired. All palettes audited for WCAG AA | E2, `check:contrast` |
| `D-17` | 2026-12-04 | Eval P1: panels could not be sized | Draggable + keyboard-operable separators: left width, right width, editor/result height; persisted, double-click resets | E3 (panel), `layout.spec` |
| `D-18` | 2026-12-04 | Eval E3: table area looked flat | Result table became a captioned card with raised header band and 2 px rule; schema tables became cards with name badge + type pills | E3, `ResultTable.tsx` |
| `D-19` | 2026-12-04 | Eval round 2: E3 (mission title) and E4 (header) used different families | Display role now uses the UI family at the same size/weight; Fraunces removed from the bundle (E3 = E4, size/intensity unchanged) | E3/E4, DESIGN-TOKENS v1.3 |
| `D-20` | 2026-12-04 | Eval round 2: navigation rail too wide | Rail 232 → **176 px**, nav padding tightened; main column gains the space | E1 |
| `D-21` | 2026-12-04 | Eval round 2: coach panel clipped and did not respond to resize | Shrink-safe layout (`min-w-0` on shell/panels/sections), code wraps instead of clipping, panel bodies hide horizontal overflow, caption wraps; regression test at 1267 px and at the minimum pane width | E2, `layout.spec` |
| `D-22` | 2026-12-04 | FR-26 needs a portable format | JSON package v1 (`ruang-sql-project`), snapshot as base64 with SQLite magic validation, 25 MB cap; import replaces snapshot + queries in one IndexedDB transaction | FR-26, `projectPackage.ts` |
| `D-23` | 2026-12-04 | FR-27 needs a non-arbitrary ranking | Score = weak skill (5) > low confidence (4) > untouched (3) > assisted (2) > strong (0.5), earlier order as tie-break; independent missions excluded; reason string shown to the learner | FR-27, `recommend.ts` |
| `D-24` | 2026-12-04 | NFR-25 needs a real offline story | Production-only service worker: precache shell parsed from built `index.html`, cache-first same-origin, no cross-origin handling, `ignoreVary` matching | FR-25, `public/sw.js` |
| `D-25` | 2026-12-04 | Defence in depth without breaking HMR | CSP injected by a build-only Vite plugin; wasm requires `'wasm-unsafe-eval'`; E2E asserts no violations | NFR-03 |
| `D-26` | 2026-12-04 | Cross-browser cannot run on this host | Playwright projects are env-driven (`PLAYWRIGHT_BROWSERS`) with a CI matrix for firefox/webkit | NFR-07 |
