/** MISSION SCHEMA v1 — see docs/contracts/MISSION-SCHEMA.md (frozen). */

export type Phase = 'dasar' | 'analisis' | 'lanjutan' | 'praktik' | 'proyek';
export type OrderMode = 'any' | 'required';
export type ResultSelection = 'last-with-columns' | 'last-statement';

export interface EvalSpec {
  solutionSql: string;
  /** Visible fixture id + ≥2 hidden fixture ids (AC-06). */
  fixtures: { visible: string; hidden: string[] };
  columns: { count: number; names?: string[]; expectNames: boolean };
  order: OrderMode;
  resultSelection: ResultSelection;
  /** Default false: INTEGER/REAL compare equal, text is never coerced. */
  strictNumeric?: boolean;
  structural?: { requireTokens?: string[]; forbidTokens?: string[] };
  state?:
    | { kind: 'table'; tables: string[] }
    | { kind: 'schema' }
    | { kind: 'plan'; mustContain: string[]; probeSql: string };
}

export interface MissionPrediction {
  kind: 'rowCount' | 'grain' | 'clauseEffect';
  prompt: string;
  options: string[];
  answer: string;
}

export interface MissionQuiz {
  question: string;
  options: string[];
  correct: number;
  explain: string;
}

export interface Mission {
  id: string;
  order: number;
  phase: Phase;
  title: string;
  skillIds: string[];
  difficulty: 1 | 2 | 3;
  story: string;
  question: string;
  goal: string;
  datasetId: string;
  concept: { body: string; exampleSql: string; pitfall: string };
  challenge: {
    bullets: string[];
    requiredColumns: string[];
    expectColumnNames: boolean;
  };
  hints: [string, string, string];
  solutionSql: string;
  debrief: string;
  transfer: { prompt: string; missionId?: string };
  eval: EvalSpec;
  quiz?: MissionQuiz;
  prediction?: MissionPrediction;
}

export interface Skill {
  id: string;
  label: string;
  concept: string;
}

export interface Fixture {
  id: string;
  label: string;
  seedSql: string;
  /** Human-readable row summary, e.g. "24 pelanggan · 48 pesanan". */
  summary?: string;
  customerCount?: number;
  orderCount?: number;
  hidden: boolean;
}

/** All fixtures for one dataset: one visible + ≥2 hidden, schema-equivalent. */
export interface DatasetFixtures {
  id: string;
  label: string;
  description: string;
  tables: string[];
  visible: Fixture;
  hidden: Fixture[];
}
