# SPEC-CHANGE — Proposals (D1.2 / P08)

Inputs are read-only (D1.5). Any change to the spec is proposed here, never edited in place.
Format: `SC-xx · § · problem · proposal · evidence · status`.

| ID | § | Problem | Proposal | Evidence | Status |
|---|---|---|---|---|---|
| `SC-01` | §09 L472–483 | NFRs lack a measurement method and reference environment (SPEC-AUTHORING §3 rule) | Add measured recipes: (a) timeout = E2E runaway query must be killed ≤6 s; (b) perf = run-to-result <2 s and cold start <6 s on the reference host; (c) contrast = token audit ≥4.5:1 text / ≥3:1 control; (d) a11y = keyboard-only journey + markup audit; (e) browser matrix = Chrome on this host (Firefox/WebKit unavailable on macOS 13) | `QA-EVIDENCE.md` G6 rows; `tests/e2e/{a11y,perf}.spec.ts`; `scripts/check-contrast.mjs` | PROPOSED |
| `SC-02` | §11.1 L537 | "Every core mission tested on ≥2 fixtures" vs §12.1 Stage 1 "6 missions" — unclear whether hidden fixtures are required for all 18 at MVP | Clarify: hidden fixtures required for all graded missions shipped, including Stage 1's six | FR-23 is P0 while 18 modules are P1 | PROPOSED |
