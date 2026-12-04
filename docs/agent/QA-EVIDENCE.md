# QA-EVIDENCE — Gate Evidence (D2)

Format: `gate · date · command · result`. Paste raw output tails, never summaries.
No row may be backfilled: re-run the command instead (D2.4).

| Gate | Date | Command | Result |
|---|---|---|---|
| G0 intake | 2026-12-04 | `shasum -a 256 ideas/*.md docs/spec/*.md` | `bb557af3…48cbdd` for both — pins match |
| G0 intake | 2026-12-04 | `shasum -a 256 CLAUDE.md AGENTS.md` | `8f557944…18e5` both — RULES.md verbatim |
