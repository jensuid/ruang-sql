# WAVE-PLAN — v1 (APPROVED, executed)

Status: **WAVES 1–4 + PILOT READINESS COMPLETE** · mode per wave: INJECTION + sequential (single integrator).
Approved at intake under the human autonomy grant (D-08); artifacts reviewed at G6.

## Wave 1 — Foundation ✅

| Order | Task | Depends | Status | Evidence |
|---|---|---|---|---|
| 1 | T-01 Scaffold + design system | — | DONE | `428e09c` · build green · token sheet `/?tokens` |
| 2 | T-02 Worker runtime | T-01 | DONE | `3fc7f00` · 26 tests |
| 3 | T-03 Datasets + fixtures | T-01 | DONE | `2da4a85` · 36 tests |
| 4 | T-04 Evaluator | T-02, T-03 | DONE | `aa78f14` · 66 tests |
| 5 | T-05 Persistence | T-01 | DONE | `e950410` · 79 tests |

## Wave 2 — Mission Lab MVP ✅

| Order | Task | Depends | Status | Evidence |
|---|---|---|---|---|
| 6 | T-06 Shell + Home | T-01 | DONE | `28b1c74` |
| 7 | T-07 Mission Lab core | T-02, T-06 | DONE | `28b1c74` · E2E |
| 8 | T-08 Coach | T-04, T-07 | DONE | `28b1c74` · E2E pass + fail |
| 9 | T-09 Six missions + progress | T-05, T-08 | DONE | `28b1c74` · content lint |

## Wave 3 — Full path ✅

| Order | Task | Depends | Status | Evidence |
|---|---|---|---|---|
| 10 | T-10 Missions 07–18 | T-09 | DONE | content lint over 3 fixtures |
| 11 | T-11 Explore Lab | T-05, T-10 | DONE | E2E explore |
| 12 | T-12 CSV import/export | T-11 | DONE | 16 CSV tests + E2E import/export |
| 13 | T-13 Skill Map, My Work, QA | T-10, T-11, T-12 | DONE | frames + a11y/offline checks |

## Wave 4 — Stage 4 expansion ✅

| Order | Task | Depends | Status | Evidence |
|---|---|---|---|---|
| 14 | T-16 Library dataset + fixtures | T-03 | DONE | `fixtures.test` 12 tests · anomalies on 3 fixtures |
| 15 | T-17 Six library missions | T-16 | DONE | `missions.test` runs 24 solutions on their own 3 fixtures |
| 16 | T-18 Dataset switcher, grouped missions, aggregate My Work | T-17 | DONE | `library.spec` 3 E2E · 122 unit · 31 E2E |

## Pilot readiness (0.5.0) ✅

| Order | Task | Depends | Status | Evidence |
|---|---|---|---|---|
| 17 | Learning report + metrics + export | T-05 | DONE | `learningReport.test` 6 · `report.spec` |
| 18 | Clear-editor control (mission + explore) | T-07 | DONE | `report.spec` clear tests |
| 19 | Cross-dataset recommendations + transfer events | T-18 | DONE | `recommend.test` · event logging |

NEXT: user pilot (`docs/delivery/PILOT-SCRIPT.md`, 5 users)
GATE: pilot decision — content vs fixes, based on §10 thresholds.
