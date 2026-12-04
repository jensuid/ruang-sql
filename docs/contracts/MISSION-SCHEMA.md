# CONTRACT — MISSION SCHEMA v1.1 (frozen)

**Changelog v1.1:** `datasetId` now selects one of several datasets (`toko-kecil@1`,
`perpustakaan@1`); evaluation fixtures resolve per dataset. Mission ids are unique globally while
`order` is dense **within** a dataset (shop `m01…m18`, library `p01…p06`).

Owner: `src/content/types.ts`. Consumers: content modules, evaluator, content-lint tests.
One mission = one question + one dataset contract + one success contract (§6.1 L332–346).

```ts
export type Phase = 'dasar' | 'analisis' | 'lanjutan' | 'praktik' | 'proyek';
export type OrderMode = 'any' | 'required';
export type ResultSelection = 'last-with-columns' | 'last-statement';

export interface Mission {
  id: string;                    // 'm01' … 'm18'
  order: number;                 // 1..18, unique, dense
  phase: Phase;
  title: string;                 // question-shaped, never just a keyword
  skillIds: string[];            // ≥1 from skills.ts
  difficulty: 1 | 2 | 3;
  story: string;                 // 1–3 sentences, who needs the answer and why
  question: string;              // exactly one primary question
  goal: string;                  // plain-language success condition
  datasetId: string;             // 'toko-kecil@1'
  concept: { body: string; exampleSql: string; pitfall: string };
  challenge: {
    bullets: string[];           // unit of analysis, output columns, conditions, ordering
    requiredColumns: string[];   // names the learner must produce, in order
    expectColumnNames: boolean;  // true when requiredColumns is part of the contract
  };
  hints: [string, string, string];   // 1 conceptual · 2 strategy · 3 structure fragment
  solutionSql: string;               // reference solution, must run clean on every fixture
  debrief: string;                   // why it works + what usually goes wrong + business insight
  transfer: { prompt: string; missionId?: string };
  eval: EvalSpec;
  quiz?: { question: string; options: string[]; correct: number; explain: string };
  prediction?: { kind: 'rowCount' | 'grain' | 'clauseEffect'; prompt: string; options: string[]; answer: string };
}

export interface EvalSpec {
  solutionSql: string;               // usually identical to Mission.solutionSql
  fixtures: { visible: string; hidden: string[] };   // ≥2 hidden for graded missions
  columns: { count: number; names?: string[]; expectNames: boolean };
  order: OrderMode;
  resultSelection: ResultSelection;
  strictNumeric?: boolean;           // default false: INTEGER/REAL compare equal
  structural?: { requireTokens?: string[]; forbidTokens?: string[] };
  state?:
    | { kind: 'table'; tables: string[] }
    | { kind: 'schema' }
    | { kind: 'plan'; mustContain: string[] };
}
```

## Validation (enforced by `tests/unit/missions.test.ts`)

1. `order` is 1..18 with no gaps or duplicates; `id` matches `m<order>`.
2. `hints.length === 3`; each hint is non-empty and the 3 levels are distinct.
3. `solutionSql` runs without error on the visible fixture **and** every hidden fixture.
4. `eval.columns.count` equals the reference solution's column count on every fixture.
5. When `expectNames`, `requiredColumns` matches the reference solution's column names exactly.
6. `fixtures.hidden.length >= 2` for every graded mission (AC-06).
7. Hidden fixtures are schema-equivalent (same table/column names + types) and different in content.
8. `skillIds` all exist; every skill in `skills.ts` is used by ≥1 mission (no orphan skills).
9. No mission depends on another mission's mutation state (each check starts from a fresh clone).
10. Every mission's `challenge.bullets` states unit of analysis and output columns.

## Content rules

- Titles are questions or outcomes ("Siapa yang belum pernah membeli?"), not syntax names.
- UI copy is Bahasa Indonesia; SQL keywords stay SQL (§4.5, DEC-08).
- Never mention "bab", "ujian", "nilai"; use "misi", "investigasi", "temuan", "skill" (§4.5 L241).
- Hints escalate: concept → strategy → structure. Hint 3 may be partial SQL, never the full answer.
- The solution is always openable; opening it records `solutionOpened` and caps the pass to "dengan solusi".
