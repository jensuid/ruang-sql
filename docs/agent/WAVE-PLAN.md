# WAVE-PLAN — v1 (APPROVED 2026-12-04)

Status: **APPROVED** — the human granted autonomous execution ("Lanjut otonom") at intake and
review of plan + contracts afterward. Recorded in `UX-APPROVALS.md` and `OPEN-QUESTIONS.md`.
Mode per wave: **INJECTION + sequential** (single agent; shared registries). No PAR claims.

## Wave 1 — Foundation

| Order | Task | Depends | Mode | Est. sessions | Notes |
|---|---|---|---|---|---|
| 1 | T-01 Scaffold + design system | — | SEQ | 1 | build must be green before anything else |
| 2 | T-02 Worker runtime | T-01 | SEQ | 1 | hard timeout via terminate/respawn |
| 3 | T-03 Datasets + fixtures | T-01 | SEQ | 1 | deterministic seed |
| 4 | T-04 Evaluator | T-02, T-03 | SEQ | 1 | expected = reference solution per fixture |
| 5 | T-05 Persistence | T-01 | SEQ | 1 | idb schema frozen |

NEXT: T-01
GATE: none between W1 tasks; wave report at the end of T-05.

## Wave 2 — Mission Lab MVP

| Order | Task | Depends | Mode | Est. sessions | Notes |
|---|---|---|---|---|---|
| 6 | T-06 Shell + Home | T-01 | SEQ | 1 | |
| 7 | T-07 Mission Lab core | T-02, T-06 | SEQ | 1 | |
| 8 | T-08 Coach | T-04, T-07 | SEQ | 1 | |
| 9 | T-09 Six missions + progress | T-05, T-08 | SEQ | 1 | AC-06 evidence |

NEXT: T-06
GATE: **G5 visual review** after T-09 (screenshots) — human reviews look & feel before W3 content.

## Wave 3 — Full path

| Order | Task | Depends | Mode | Est. sessions | Notes |
|---|---|---|---|---|---|
| 10 | T-10 Missions 07–18 | T-09 | SEQ | 2 | content-heavy |
| 11 | T-11 Explore Lab | T-05, T-10 | SEQ | 1 | |
| 12 | T-12 CSV import/export | T-11 | SEQ | 1 | TA-07 |
| 13 | T-13 Skill Map, My Work, QA | T-10, T-11, T-12 | SEQ | 1 | FINAL-VERIFICATION |

NEXT: T-10
GATE: **G6 release review** after T-13.
