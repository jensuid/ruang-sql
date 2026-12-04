# TRACEABILITY — FR ↔ AC ↔ Task ↔ Test

Status: `DONE` only with in-session passing evidence (P02). Evidence: `QA-EVIDENCE.md`.

| FR | Spec ref | ACs | Tasks | Tests | Status |
|---|---|---|---|---|---|
| FR-01 | L249 | AC-01 | T-06 | E2E home/resume | DONE |
| FR-02 | L250 | AC-01 | T-07 | E2E mission brief | DONE |
| FR-03 | L251 | AC-01 | T-03, T-07 | `sqlCore.test` introspect · E2E schema | DONE |
| FR-04 | L252 | AC-02 | T-02, T-07 | `statements.test` · E2E Ctrl/⌘+Enter | DONE |
| FR-05 | L253 | AC-02, AC-03 | T-02, T-07 | E2E timeout + recovery | DONE |
| FR-06 | L254 | AC-03, AC-10 | T-02 | E2E reset after DELETE | DONE |
| FR-07 | L255 | AC-02, AC-05 | T-02, T-07 | `sqlCore.test` caps · E2E result meta | DONE |
| FR-08 | L256 | AC-04 | T-04, T-08 | `runCheck.test` · E2E check | DONE |
| FR-09 | L257 | AC-05 | T-04, T-08 | `runCheck.test` diagnosis · E2E fail copy | DONE |
| FR-10 | L258 | AC-04 | T-08 | E2E hint ladder | DONE |
| FR-11 | L259 | AC-04 | T-08 | E2E solution/debrief | DONE |
| FR-12 | L260 | — | T-10 | MissionLab prediction box | DONE |
| FR-13 | L261 | — | T-10 | MissionLab micro quiz | DONE |
| FR-14 | L262 | AC-08 | T-05, T-09, T-13 | `repositories.test` skill progress · SkillMap | DONE |
| FR-15 | L263 | AC-08 | T-05, T-09 | `repositories.test` autosave · E2E reload | DONE |
| FR-16 | L264 | AC-09 | T-11 | E2E Explore run | DONE |
| FR-17 | L265 | — | T-12 | `csv.test` parse/plan · E2E import | DONE |
| FR-18 | L266 | AC-08 | T-05, T-11 | `repositories.test` snapshot · E2E | DONE |
| FR-19 | L267 | — | T-12 | `csv.test` neutralisation · E2E export | DONE |
| FR-20 | L268 | — | T-11 | `repositories.test` CRUD · Explore saved list | DONE |
| FR-21 | L269 | — | T-05, T-11 | `repositories.test` prune 50 · MyWork | DONE |
| FR-22 | L270 | — | T-10 | m18 content lint + capstone check | DONE |
| FR-23 | L271 | AC-05, AC-06 | T-03, T-04, T-09 | `runCheck.test` fixture-only · `missions.test` 3 fixtures | DONE |
| FR-24 | L272 | AC-11 | T-01, T-06, T-13 | `a11y.spec` keyboard-only journey + markup audit · mobile frame | DONE |
| FR-25 | L273 | — | T-13 | E2E zero third-party requests · dist scan: no CDN asset URLs · self-hosted wasm/fonts | DONE |
| FR-26 | L274 | — | T-14 | `projectPackage.test` + `project.spec` (export → reset → import → query) | DONE |
| FR-27 | L275 | — | T-15 | `recommend.test` + `recommend.spec` | DONE |

## Orphan / stale audit

| Date | Check | Result |
|---|---|---|
| 2026-12-04 | planning coverage | 25 of 27 FR mapped; 2 deferred by human default |
| 2026-12-04 | implementation coverage | 27/27 FR DONE with passing tests; 0 orphan tasks |
| 2026-12-04 | fixtures pinned | dataset + hidden fixtures deterministic; regeneration requires DATASET_ID bump |
