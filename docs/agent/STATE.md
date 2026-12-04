# STATE — Ruang SQL · Interactive Learning Lab

**Project:** `ruang-sql` (working title: Ruang SQL — Interactive Learning Lab)
**Mode:** INJECTION (sequential, single integrator)
**Phase:** Design accepted (G5) + release accepted (G6, “sudah ok semua”, 2026-12-04)
**Updated:** 2026-12-04

## Pins (SHA-256)

| Input | Hash | Note |
|---|---|---|
| `ideas/Spec_Produk_Ruang_SQL_Interactive_Learning_Lab.md` | `bb557af3486e92be1aa9e4064dc9ab9a787a6452f4a54758fa3707393048cbdd` | Original, read-only |
| `docs/spec/Spec_Produk_Ruang_SQL_Interactive_Learning_Lab.md` | `bb557af3486e92be1aa9e4064dc9ab9a787a6452f4a54758fa3707393048cbdd` | Byte-identical snapshot |
| `CLAUDE.md` / `AGENTS.md` | `8f55794456f530796fb6e3b0fff65fceb8a4d857a3b58a0117e45a9658b188e5` | Verbatim RULES.md v1.0.0 |
| `docs/design/DESIGN-SYSTEM.md` | `6e68eedb6f44…` | Human-approved direction, screenshots in `docs/design/frames/` |

## Tier

**L** (27 FRs, 18 missions, 3 subsystems, UI-heavy, 8 NFR categories, ~28 packages).
Evidence recorded at intake; plan approved under the autonomy grant (D-08).

## Decisions & gates

- Q-01…Q-04 answered 2026-12-04; Q-05…Q-10 defaults proceeded.
- G2: plan + contracts accepted under the human's autonomy grant; artifacts committed before work.
- G5: design direction approved by the human; frames captured as evidence (not re-reviewed yet).
- G6: **accepted 2026-12-04** — human reviewed the running app and reported “sudah ok semua”.

## Evidence ledger

| Date | Commit | Note |
|---|---|---|
| 2026-12-04 | `596eb12` | AIF init: scaffold, pins, registries, intake |
| 2026-12-04 | `428e09c` | T-01 scaffold + design tokens + self-hosted fonts |
| 2026-12-04 | `3fc7f00` | T-02 worker runtime (26 tests) |
| 2026-12-04 | `2da4a85` | T-03 dataset + hidden fixtures (36 tests) |
| 2026-12-04 | `aa78f14` | T-04 layered evaluator (66 tests) |
| 2026-12-04 | `e950410` | T-05 IndexedDB persistence (79 tests) |
| 2026-12-04 | `28b1c74` | T-06…T-09 shell + lab + coach + 18 missions |
| 2026-12-04 | _(this commit)_ | T-10…T-13 CSV, prediction/quiz, QA, docs |

Final gate evidence: `pnpm typecheck` 0 · `pnpm test` 103/103 · `pnpm build` 0 ·
`pnpm e2e` 23/23 · `pnpm check:contrast` ALL PASS (4 palettes × 2 themes) · zero third-party requests.

## Open questions

All intake questions resolved or defaulted. `SC-01` (NFR measurement recipes) and `SC-02`
(fixture scope wording) remain **proposals** in SPEC-CHANGE.md; neither blocks MVP.

## Next

1. Human G6 review of the running app + screenshots.
2. Optional P2 items (project export/import, recommendations) — parking lot.
3. Address SC-01/SC-02 if the human accepts the proposed wording.
