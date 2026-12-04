# DECISIONS — Implementation Decisions (D-xx)

Format: `D-xx · date · context · decision · refs`. Only non-obvious calls; spec restatements are not decisions.

| ID | Date | Context | Decision | Refs |
|---|---|---|---|---|
| `D-01` | 2026-12-04 | Greenfield repo; the two source HTML apps named in the spec are absent | Build a new SPA from the spec; treat source-app findings as requirements (RG-01…RG-06), not as code to port | §2, §11.3, A-02 |
| `D-02` | 2026-12-04 | 27 FRs, 18 missions, 3 subsystems, UI-heavy | Tier **L**; full 18-file registry set | STATE.md |
| `D-03` | 2026-12-04 | Default execution mode | `MODE: INJECTION` for the project; per-wave mode chosen separately at G2 | D9.1 |
| `D-04` | 2026-12-04 | Spec §13.1 calls this the most important decision | One lab surface with two contexts (Mission / Explore); never three separate modes | §13.1 L617–624 |
| `D-05` | 2026-12-04 | Registry ownership needed for parallel safety | One writer per registry file; the integrator owns shared files (STATE, TRACEABILITY, WAVE-PLAN) | D6.2 |
| `D-06` | 2026-12-04 | Human directive (2026-12-04) | JS package manager is **pnpm**; any Python helper (fixture generation, screenshots) runs via **uv** with PEP 723 inline metadata; no npm/yarn, no bare pip | Human instruction |
| `D-07` | 2026-12-04 | npm cache in `~/.npm` is not writable by this user | Use project-local pnpm store `.pnpm-store/`; never `sudo chown` home caches | D-06 |
| `D-08` | 2026-12-04 | Human grants autonomous execution from planning through implementation, with a final review of plan + result | Proceed without per-task confirmation; G5/G6 become *review* gates reported at the end; the approval itself is recorded in OPEN-QUESTIONS and UX-APPROVALS. Nothing else is relaxed — no new deps, no spec edits, no gate soft-pass | Human answer (Q autonomy) |
| `D-09` | 2026-12-04 | Explanations in the app are Bahasa Indonesia, code/docs English | UI copy ID; docs, comments, commits EN | D8.3, DEC-08 |
