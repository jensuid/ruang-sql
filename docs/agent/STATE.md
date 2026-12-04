# STATE — Ruang SQL · Interactive Learning Lab

**Project:** `ruang-sql` (working title: Ruang SQL — Interactive Learning Lab)
**Mode:** INJECTION (sequential, single integrator)
**Phase:** 0.5.0 — pilot readiness (learning report, export, clear editor) — awaiting user testing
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

Final gate evidence: `pnpm typecheck` 0 · `pnpm test` 128/128 · `pnpm build` 0 ·
`pnpm e2e` 34/34 local · CI on 3 engines · `pnpm check:contrast` ALL PASS (4 palettes × 2 themes) · zero third-party requests.

## Open questions

All intake questions resolved or defaulted. `SC-01` (NFR measurement recipes) and `SC-02`
(fixture scope wording) remain **proposals** in SPEC-CHANGE.md; neither blocks MVP.

## Delivery

- **Live:** https://jensuid.github.io/ruang-sql/ · **Repo:** https://github.com/jensuid/ruang-sql
- CI (`verify`, `cross-browser`, `pages`) green on `main`.

- `CHANGELOG.md` (0.1.0), `docs/delivery/HANDOVER.md`, `.github/workflows/ci.yml`.
- Git tag `v0.1.0` created after the acceptance commit.

## Next

1. Add a git remote and push — CI (typecheck/test/build/contrast/E2E) runs unchanged.
2. Cross-browser E2E (Firefox/WebKit) on a host that supports those browsers.
3. Decide SC-01/SC-02 (spec owner).
4. Run the pilot: `docs/delivery/PILOT-SCRIPT.md` (5 users, 30 min), then decide content vs fixes.
5. Out of scope: cloud sync, AI tutor, cloud telemetry.
