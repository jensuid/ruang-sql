# DEP-REGISTRY — Dependencies (D7.1)

Every package needs a row here **and** explicit human approval before install (Q-02).
Versions verified against the npm registry on 2026-12-04 (`npm --cache ./.cache/npm view <pkg> version license`).
Package manager: **pnpm** (D-06). Python helper scripts: **uv** only (D-06).

## Runtime dependencies

| Name | Source | Pin | License | Size / risk | Approved? |
|---|---|---|---|---|---|
| `react` | npm registry | `19.3.1` | MIT | ~6 kB gz core; industry standard | APPROVED 2026-12-04 (Q-02) |
| `react-dom` | npm registry | `19.3.1` | MIT | ~45 kB gz; must match react | APPROVED 2026-12-04 (Q-02) |
| `sql.js` | npm registry | `1.17.0` | MIT | ~1.2 MB wasm; SQLite 3.x compiled; self-hosted, no CDN (§9.1) | APPROVED 2026-12-04 (Q-02) |
| `codemirror` | npm registry | `6.0.2` | MIT | meta-package; pulls @codemirror/* | APPROVED 2026-12-04 (Q-02) |
| `@codemirror/lang-sql` | npm registry | `6.10.0` | MIT | SQL syntax + schema-aware autocomplete | APPROVED 2026-12-04 (Q-02) |
| `@codemirror/state` | npm registry | `6.7.6` | MIT | direct peer of CodeMirror (pnpm strict resolution) | APPROVED 2026-12-04 (Q-02, CM set) |
| `@codemirror/view` | npm registry | `6.44.2` | MIT | direct peer of CodeMirror | APPROVED 2026-12-04 (Q-02, CM set) |
| `@codemirror/commands` | npm registry | `6.11.2` | MIT | keymaps incl. mod-enter | APPROVED 2026-12-04 (Q-02, CM set) |
| `@codemirror/language` | npm registry | `6.13.1` | MIT | syntax highlighting | APPROVED 2026-12-04 (Q-02, CM set) |
| `@codemirror/autocomplete` | npm registry | `6.20.4` | MIT | schema-aware completion | APPROVED 2026-12-04 (Q-02, CM set) |
| `@codemirror/theme-one-dark` | npm registry | `6.1.3` | MIT | dark editor theme | APPROVED 2026-12-04 (Q-02) |
| `idb` | npm registry | `8.0.4` | ISC | ~2 kB gz typed IndexedDB wrapper | APPROVED 2026-12-04 (Q-02) |
| `tailwindcss` | npm registry | `4.3.5` | MIT | utility CSS engine; v4 pinned | APPROVED 2026-12-04 (human: "tambahkan tailwind") |
| `@tailwindcss/vite` | npm registry | `4.3.5` | MIT | Vite plugin for Tailwind v4 | APPROVED 2026-12-04 |
| `clsx` | npm registry | `2.1.1` | MIT | conditional class helper (shadcn dep) | APPROVED 2026-12-04 |
| `tailwind-merge` | npm registry | `3.7.3` | MIT | class conflict resolver (shadcn `cn`) | APPROVED 2026-12-04 |
| `class-variance-authority` | npm registry | `0.7.1` | Apache-2.0 | variant API for shadcn components | APPROVED 2026-12-04 |
| `lucide-react` | npm registry | `1.87.0` | ISC | icon set used by shadcn | APPROVED 2026-12-04 |
| `@radix-ui/react-slot` | npm registry | `1.5.0` | MIT | shadcn `asChild` primitive | APPROVED 2026-12-04 |
| `@radix-ui/react-dialog` | npm registry | `1.3.1` | MIT | accessible modal primitive | APPROVED 2026-12-04 |
| `@radix-ui/react-tabs` | npm registry | `1.2.1` | MIT | accessible tabs primitive | APPROVED 2026-12-04 |
| `@radix-ui/react-tooltip` | npm registry | `1.4.1` | MIT | accessible tooltip primitive | APPROVED 2026-12-04 |

## Dev dependencies

| Name | Source | Pin | License | Size / risk | Approved? |
|---|---|---|---|---|---|
| `vite` | npm registry | `8.4.1` | MIT | build/dev server; major v8 pinned | APPROVED 2026-12-04 (Q-02) |
| `@vitejs/plugin-react` | npm registry | `6.3.1` | MIT | React fast refresh | APPROVED 2026-12-04 (Q-02) |
| `typescript` | npm registry | `7.0.2` | Apache-2.0 | type checker; v7 pinned | APPROVED 2026-12-04 (Q-02) |
| `vitest` | npm registry | `5.1.2` | MIT | unit/evaluator tests | APPROVED 2026-12-04 (Q-02) |
| `jsdom` | npm registry | `31.0.1` | MIT | DOM env for UI tests | APPROVED 2026-12-04 (Q-02) |
| `fake-indexeddb` | npm registry | `6.2.8` | Apache-2.0 | IndexedDB test double | APPROVED 2026-12-04 (Q-02) |
| `@testing-library/react` | npm registry | `16.3.3` | MIT | component tests | APPROVED 2026-12-04 (Q-02) |
| `@types/react` | npm registry | `19.3.3` | MIT | types | APPROVED 2026-12-04 (Q-02) |
| `@types/react-dom` | npm registry | `19.3.0` | MIT | types | APPROVED 2026-12-04 (Q-02) |
| `@playwright/test` | npm registry | `1.65.2` | Apache-2.0 | E2E + screenshots; downloads browsers (~300 MB) — largest footprint | APPROVED 2026-12-04 (Q-02) |

## Rejected / not adopted

| Name | Why not |
|---|---|
| `sql.js` from CDN (jsDelivr) | Explicitly called out as a risk (§9.1 L495, §12.3 L614); self-host instead |
| Any backend/DB client | Non-goal §3.5 |
| Any analytics SDK | No network telemetry in MVP (§10, NFR-04) |
| npm/yarn | Human directive: pnpm (D-06) |
