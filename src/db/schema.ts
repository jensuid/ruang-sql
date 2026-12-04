import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

/** DATA-SCHEMA v1 — see docs/contracts/DATA-SCHEMA.md (frozen). */

export const DB_NAME = 'ruang-sql';
export const DB_VERSION = 1;

export interface Draft {
  id: string;
  sql: string;
  updatedAt: number;
}

export type AttemptStatus = 'pass' | 'fail' | 'error';

export interface Attempt {
  id: string;
  missionId: string;
  sql: string;
  status: AttemptStatus;
  hintsUsed: number;
  solutionOpened: boolean;
  durationMs: number;
  resultSummary: string;
  createdAt: number;
}

export interface SkillProgress {
  skillId: string;
  attempts: number;
  independentPasses: number;
  assistedPasses: number;
  lastPracticedAt: number;
  confidence: number;
}

export interface SavedQuery {
  id: string;
  projectId: string;
  title: string;
  sql: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface QueryRun {
  id: string;
  projectId: string;
  sql: string;
  datasetId: string;
  status: 'ok' | 'error' | 'timeout';
  rowsPreview: number;
  durationMs: number;
  executedAt: number;
}

export interface Project {
  id: string;
  name: string;
  snapshot: Uint8Array | null;
  importedTables: string[];
  createdAt: number;
  updatedAt: number;
}

export type EventName =
  | 'mission_opened'
  | 'schema_viewed'
  | 'query_run'
  | 'query_error'
  | 'query_cancelled'
  | 'hint_opened'
  | 'solution_opened'
  | 'answer_checked'
  | 'challenge_passed'
  | 'transfer_attempted'
  | 'transfer_passed'
  | 'query_saved'
  | 'csv_imported'
  | 'csv_exported'
  | 'project_exported'
  | 'project_imported'
  | 'project_reset';

export interface EventRecord {
  id: string;
  name: EventName;
  props: Record<string, string | number | boolean | string[]>;
  at: number;
}

export interface MetaRecord {
  key: string;
  value: unknown;
}

export interface RuangDb extends DBSchema {
  meta: { key: string; value: MetaRecord };
  drafts: { key: string; value: Draft };
  attempts: {
    key: string;
    value: Attempt;
    indexes: { 'by-mission': string; 'by-created': number };
  };
  skillProgress: { key: string; value: SkillProgress };
  savedQueries: {
    key: string;
    value: SavedQuery;
    indexes: { 'by-project': string };
  };
  queryRuns: {
    key: string;
    value: QueryRun;
    indexes: { 'by-project': string; 'by-executed': number };
  };
  projects: { key: string; value: Project };
  events: {
    key: string;
    value: EventRecord;
    indexes: { 'by-at': number };
  };
}

export async function openRuangDb(name: string = DB_NAME): Promise<IDBPDatabase<RuangDb>> {
  return openDB<RuangDb>(name, DB_VERSION, {
    upgrade(db) {
      db.createObjectStore('meta', { keyPath: 'key' });
      db.createObjectStore('drafts', { keyPath: 'id' });
      const attempts = db.createObjectStore('attempts', { keyPath: 'id' });
      attempts.createIndex('by-mission', 'missionId');
      attempts.createIndex('by-created', 'createdAt');
      db.createObjectStore('skillProgress', { keyPath: 'skillId' });
      const queries = db.createObjectStore('savedQueries', { keyPath: 'id' });
      queries.createIndex('by-project', 'projectId');
      const runs = db.createObjectStore('queryRuns', { keyPath: 'id' });
      runs.createIndex('by-project', 'projectId');
      runs.createIndex('by-executed', 'executedAt');
      db.createObjectStore('projects', { keyPath: 'id' });
      const events = db.createObjectStore('events', { keyPath: 'id' });
      events.createIndex('by-at', 'at');
    },
  });
}
