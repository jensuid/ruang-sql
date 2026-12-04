# TRACEABILITY — FR ↔ AC ↔ Task ↔ Test

Status: `OPEN` → `DONE` only with in-session passing evidence (P02).

| FR | Spec ref | ACs | Tasks | Tests | Status |
|---|---|---|---|---|---|
| FR-01 | L249 | AC-01 | T-06 | TA-08 | OPEN |
| FR-02 | L250 | AC-01 | T-07 | TA-08 | OPEN |
| FR-03 | L251 | AC-01 | T-03, T-07 | TA-01 | OPEN |
| FR-04 | L252 | AC-02 | T-02, T-07 | TA-09 | OPEN |
| FR-05 | L253 | AC-02, AC-03 | T-02, T-07 | TA-09 | OPEN |
| FR-06 | L254 | AC-03, AC-10 | T-02 | TA-09 | OPEN |
| FR-07 | L255 | AC-02, AC-05 | T-02, T-07 | TA-01 | OPEN |
| FR-08 | L256 | AC-04 | T-04, T-08 | TA-01…TA-06 | OPEN |
| FR-09 | L257 | AC-05 | T-04, T-08 | TA-01…TA-04 | OPEN |
| FR-10 | L258 | AC-04 | T-08 | TA-01 | OPEN |
| FR-11 | L259 | AC-04 | T-08 | TA-01 | OPEN |
| FR-12 | L260 | — | T-10 | TA-04 | OPEN |
| FR-13 | L261 | — | T-10 | TA-04 | OPEN |
| FR-14 | L262 | AC-08 | T-05, T-09, T-13 | TA-08 | OPEN |
| FR-15 | L263 | AC-08 | T-05, T-09 | TA-08 | OPEN |
| FR-16 | L264 | AC-09 | T-11 | TA-01 | OPEN |
| FR-17 | L265 | — | T-12 | TA-07 | OPEN |
| FR-18 | L266 | AC-08 | T-05, T-11 | TA-08 | OPEN |
| FR-19 | L267 | — | T-12 | TA-07 | OPEN |
| FR-20 | L268 | — | T-11 | TA-08 | OPEN |
| FR-21 | L269 | — | T-05, T-11 | TA-08 | OPEN |
| FR-22 | L270 | — | T-10 | TA-04 | OPEN |
| FR-23 | L271 | AC-05, AC-06 | T-03, T-04, T-09 | TA-01…TA-06 | OPEN |
| FR-24 | L272 | AC-11 | T-01, T-06, T-13 | TA-10 | OPEN |
| FR-25 | L273 | — | T-13 | TA-09 | OPEN |
| FR-26 | L274 | — | — | — | DEFERRED (Q-09) |
| FR-27 | L275 | — | — | — | DEFERRED (Q-09) |

## Coverage checks

**After planning (G2 substitute):**
- FRs without ≥1 task: `FR-26`, `FR-27` only — both explicitly deferred by Q-09.
- Tasks without an FR/NFR: none (T-01→FR-24/NFR-05, T-13→FR-25).
- ACs without a task: none.

**After Wave 2 (to be filled at T-09):** FR-01…FR-16, FR-23, FR-24 DONE with evidence.

## Orphan / stale audit log

| Date | Check | Result |
|---|---|---|
| 2026-12-04 | planning coverage | 25 of 27 FR mapped; 2 deferred by human default |
