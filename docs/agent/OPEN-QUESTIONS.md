# OPEN-QUESTIONS — Intake (P02)

Each question carries a proposed default. Non-blocking defaults proceed silently if unanswered
(D8.2); BLOCKING ones gate planning (G0).

| ID | Question | Proposed default | Risk if default is wrong | Blocking? | Status |
|---|---|---|---|---|---|
| `Q-01` | No UI framework is named in the spec. Which stack? | Vite + React 19 + TypeScript; CodeMirror 6 editor; sql.js in a Worker; `idb` for IndexedDB | Rewrite cost if the human wanted vanilla/no-build or Vue/Svelte | **YES** | OPEN |
| `Q-02` | D7.1 requires explicit dependency approval for every package. Approve the 20 pinned packages in `DEP-REGISTRY.md`? | Approve all; pnpm lockfile pins exact versions | Intentional offline/zero-dep constraint would be violated | **YES** | OPEN |
| `Q-03` | How deep is "the app" for this run: §12.1 Stage 1 (6 missions) or Stage 2 (all 18 + Explore Lab + CSV) ? | Stage 1 P0 end-to-end first, then extend to all 18 + Explore Lab + CSV in the same goal | Delivering less than expected, or Gold-plating before core loop works | **YES** | OPEN |
| `Q-04` | `docs/design/` is empty; no visual assets supplied. Which visual direction? | "Data workbench": warm-neutral light theme, editorial typography, strong single accent, dark mode; specified in `docs/design/DESIGN-SYSTEM.md` | Rework of visual layer only (no logic impact) | **YES** (UI gate) | OPEN |
| `Q-05` | Evaluator alias strictness when the task does not name an alias | Strict on column count + order; strict on names only when the task names them; order compared only when requested | Answers judged wrong for cosmetic alias differences | no | OPEN |
| `Q-06` | Telemetry in a local-first MVP | Local-only event log in IndexedDB, no network, exportable; no query text or data | None for MVP; §10 permits local recording | no | OPEN |
| `Q-07` | UI language | Bahasa Indonesia for UI copy; SQL keywords/dialect in English | Copy rewrite only | no | OPEN |
| `Q-08` | Dataset/CSV size limits | CSV ≤ 10 MB; preview 200 rows; hard render cap 500 rows; output bytes cap | Perf tune later | no | OPEN |
| `Q-09` | P2 items (project export/import FR-26, skill recommendations FR-27) | Deferred; parking lot | Scope creep | no | OPEN |
| `Q-10` | The two source apps (`SQLStudio.html`, `ruangSQL.html`) are not in the repo | Not ported; their findings are implemented as behaviour + regression checks RG-01…RG-06 | If the human expects a port of the old HTML | no | OPEN |

## Answers log

| ID | Answer | Date | Recorded by |
|---|---|---|---|
| `Q-01` | **Approved option 1 + Tailwind CSS v4 + shadcn/ui** (human: "setuju 1 tambahkan tailwind dan chadcn") | 2026-12-04 | human |
| `Q-02` | **Approved** — full dependency set incl. Tailwind/shadcn rows | 2026-12-04 | human |
| `Q-03` | **Stage 1 P0 core (6 missions) first, then all 18 + Explore Lab + CSV** | 2026-12-04 | human |
| `Q-04` | **Data workbench** — warm neutral, editorial type, one strong accent, dark mode | 2026-12-04 | human |
| — (G2/autonomy) | **Proceed autonomously**: write plan + contracts, then implement; report at end. Human retains review of the artifacts | 2026-12-04 | human |
| `Q-05`–`Q-10` | Not answered → defaults in this table proceed | — | — |
