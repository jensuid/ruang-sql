# STATE — Ruang SQL · Interactive Learning Lab

**Project:** `ruang-sql` (working title: Ruang SQL — Interactive Learning Lab)
**Mode:** INJECTION
**Phase:** B (intake) — awaiting intake answers (G0/G1)
**Updated:** 2026-12-04

## Pins (SHA-256)

| Input | Hash | Note |
|---|---|---|
| `ideas/Spec_Produk_Ruang_SQL_Interactive_Learning_Lab.md` | `bb557af3486e92be1aa9e4064dc9ab9a787a6452f4a54758fa3707393048cbdd` | Original, read-only |
| `docs/spec/Spec_Produk_Ruang_SQL_Interactive_Learning_Lab.md` | `bb557af3486e92be1aa9e4064dc9ab9a787a6452f4a54758fa3707393048cbdd` | Byte-identical snapshot |
| `docs/design/` | — | Empty: no design assets supplied (see Q-04) |
| `CLAUDE.md` / `AGENTS.md` | `8f55794456f530796fb6e3b0fff65fceb8a4d857a3b58a0117e45a9658b188e5` | Verbatim RULES.md v1.0.0 |

## Tier

**Proposal: L.** Evidence:
- 27 FRs (FR-01…FR-27) over 9 functional areas; 11 P0 FRs, all UI-bearing.
- 18 bespoke curriculum missions, each with brief, hints, solution, debrief, transfer task and ≥2 hidden fixtures (§6.1, §11.1).
- Three independent subsystems: Worker SQL runtime + clone/reset, 7-layer evaluator, IndexedDB persistence.
- 2 UI surfaces minimum for MVP (Mission Lab, Explore Lab) + Home/Skill Map/My Work.
- 8 NFR categories incl. accessibility, offline resilience, mobile.
- ~20 third-party packages (D7.1 approvals — see DEP-REGISTRY).

## Open questions

- **BLOCKING:** Q-01 (stack), Q-02 (dependency approval), Q-03 (MVP depth), Q-04 (design direction).
- Non-blocking defaults recorded in `OPEN-QUESTIONS.md`; silence ⇒ default proceeds.

## Evidence ledger

| Date | Commit | Note |
|---|---|---|
| 2026-12-04 | `chore: AIF init` | Scaffold + pins + registries |

## Next

1. Human answers Q-01…Q-04 → record in OPEN-QUESTIONS.md.
2. Phase C planning (T-01) → architecture, frozen contracts, task backlog, wave plan → **G2**.
3. No implementation code before G2. No UI code before design approval (Q-04).
