# DOC-MAP — Spec & Design Index

**Spec:** `docs/spec/Spec_Produk_Ruang_SQL_Interactive_Learning_Lab.md` (701 lines, pinned
`bb557af3…48cbdd`). Read in slices only (D4.1). Line numbers are for the pinned snapshot.

Format: `§x.y · lines a–b · what lives there`

| § | Lines | Content |
|---|---|---|
| Front matter | 1–21 | Title, direction statement, version/status, document map |
| Contents table | 21–39 | §01–§12 + Lampiran index |
| §01 | 41–72 | Product thesis, recommended direction, product-decision principles |
| §02 | 73–139 | Source-app evaluation (SQL Studio, Ruang SQL), implementation findings, synthesis |
| §02.1 | 75–101 | SQL Studio strengths + 6 implementation findings (index bug, unguarded mutations, weak evaluator, last-result rule, CSV limits, CDN pin) |
| §02.2 | 102–128 | Ruang SQL scaffolding + 5 findings (re-seed per run, column-name gaps, regex checks, DDL checks, help-level ambiguity) |
| §02.3 | 129–139 | Keep-list synthesis: Playground + curriculum → Mission Lab + Explore Lab |
| §03 | 141–184 | Product definition |
| §03.1–3.2 | 143–155 | Vision; target segments (beginner, spreadsheet analyst, intermediate, facilitator) |
| §03.3–3.4 | 156–172 | Jobs-to-be-done; value proposition |
| §03.5 | 173–184 | Non-goals (no LMS, no server DB client, no leaderboard, no chatbot, SQLite only) |
| §04 | 185–242 | Learning experience & UX |
| §04.1 | 187–198 | Seven design principles |
| §04.2 | 199–210 | 7-step learning loop (brief → orient → hypothesis → query → interpret → reflect → transfer) |
| §04.3 | 211–220 | Navigation structure: Home, Missions, Explore Lab, Skill Map, My Work |
| §04.4 | 221–232 | Lab layout zones (header, left mission/data, centre SQL lab, right coach, progress strip) |
| §04.5 | 233–242 | Microcopy tone |
| §05 | 243–306 | Functional requirements |
| FR table | 247–275 | **FR-01…FR-27** with priority P0/P1/P2 |
| §05.1 | 277–294 | Guided-mission flow (8 steps) |
| §05.2 | 295–306 | Explore Lab flow (5 steps) |
| §06 | 307–358 | Curriculum & mission design |
| Curriculum | 311–331 | **18 topics** table: id, phase, competency, mission question, core concepts |
| §06.1 | 332–346 | Standard mission format (10 content elements) |
| §06.2 | 347–358 | Dataset design: core "small shop" 20–50 rows, hidden fixtures 100+, deliberate anomalies |
| §07 | 359–412 | Evaluation, hints, feedback |
| §07.1–7.2 | 361–376 | Evaluator principles; **7 evaluation layers** |
| §07.3 | 377–390 | Cross-layer comparison rules (names, NULL, multiplicity, ordering, numeric typing, multi-statement, DML clones) |
| §07.4 | 391–400 | Hint ladder levels + solution/debrief policy |
| §07.5 | 401–412 | Feedback taxonomy (6 situations) |
| §08 | 413–471 | Data, runtime, architecture |
| §08.1 | 415–428 | Component responsibility table (shell, content registry, worker, evaluator, persistence, export, telemetry) |
| §08.2 | 429–437 | Per-context DB behaviour (guided, practice, explore, hidden eval) |
| §08.3 | 438–449 | IndexedDB/localStorage split, autosave, local-first limits, quota policy |
| §08.4 | 450–461 | Conceptual data model: Mission, DatasetVersion, Attempt, SkillProgress, WorkspaceProject, SavedQuery, QueryRun |
| §08.5 | 462–471 | CSV import/export rules, project export |
| §09 | 472–498 | NFRs (8 categories) |
| §09.1 | 485–497 | SQL-specific security/reliability constraints (worker kill, output caps, cloning, identifier quoting, engine pinning) |
| §10 | 499–522 | Success metrics (pilot hypotheses) + minimum event list |
| §11 | 523–579 | MVP acceptance & QA |
| §11.1 | 527–549 | **12 acceptance criteria** (AC-01…AC-12) |
| §11.2 | 551–564 | 10-row test matrix (TA-01…TA-10) |
| §11.3 | 566–579 | Regression checks inherited from source apps |
| §12 | 580–616 | Roadmap stages 0–4, priority table, risk/mitigation table |
| §13 | 617–661 | Final recommendation, five non-negotiables, pre-expansion questions, 7 decisions to lock |
| Lampiran A | 662–691 | Worked mission example ("Siapa pelanggan yang belum membeli?") + evaluator feedback examples |
| Lampiran B | 692–701 | Analysis basis and limits |

## Design frames index

| Frame | File | Status |
|---|---|---|
| — | `docs/design/` | Empty — no design assets supplied (Q-04) |
