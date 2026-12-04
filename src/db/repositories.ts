import type { IDBPDatabase } from 'idb';
import {
  DB_NAME,
  openRuangDb,
  type Attempt,
  type EventName,
  type EventRecord,
  type Project,
  type QueryRun,
  type RuangDb,
  type SavedQuery,
  type SkillProgress,
} from './schema';

export class StorageError extends Error {
  constructor(
    public readonly code: 'STORAGE_FULL' | 'STORAGE_UNAVAILABLE',
    message: string,
  ) {
    super(message);
    this.name = 'StorageError';
  }
}

export const MAX_RUNS_PER_PROJECT = 50;
export const DEFAULT_PROJECT_ID = 'default';

function id(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Only these props may be persisted for analytics (DATA-SCHEMA §9, privacy). */
const ALLOWED_EVENT_PROPS = new Set([
  'missionId',
  'skillIds',
  'hintLevel',
  'layer',
  'durationMs',
  'rowCount',
  'ok',
]);

async function guarded<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    const name = (error as { name?: string }).name;
    if (name === 'QuotaExceededError') {
      throw new StorageError(
        'STORAGE_FULL',
        'Penyimpanan browser penuh. Ekspor proyek atau hapus data lama.',
      );
    }
    if (name === 'InvalidStateError' || name === 'SecurityError') {
      throw new StorageError(
        'STORAGE_UNAVAILABLE',
        'Penyimpanan browser tidak tersedia (mode privat?). Aplikasi berjalan di memori.',
      );
    }
    throw error;
  }
}

export class Repository {
  private constructor(private readonly db: IDBPDatabase<RuangDb>) {}

  static async open(name: string = DB_NAME): Promise<Repository> {
    const db = await guarded(() => openRuangDb(name));
    return new Repository(db);
  }

  close(): void {
    this.db.close();
  }

  /* -------------------------------- meta -------------------------------- */

  async getMeta<T>(key: string): Promise<T | undefined> {
    const row = await this.db.get('meta', key);
    return row?.value as T | undefined;
  }

  async setMeta(key: string, value: unknown): Promise<void> {
    await guarded(() => this.db.put('meta', { key, value }));
  }

  /* ------------------------------- drafts ------------------------------- */

  draftId(missionId: string | null): string {
    return missionId ? `mission:${missionId}` : 'explore:default';
  }

  async getDraft(missionId: string | null): Promise<{ sql: string; updatedAt: number } | undefined> {
    const row = await this.db.get('drafts', this.draftId(missionId));
    return row ? { sql: row.sql, updatedAt: row.updatedAt } : undefined;
  }

  async saveDraft(missionId: string | null, sql: string): Promise<void> {
    await guarded(() =>
      this.db.put('drafts', { id: this.draftId(missionId), sql, updatedAt: Date.now() }),
    );
  }

  async clearDraft(missionId: string | null): Promise<void> {
    await this.db.delete('drafts', this.draftId(missionId));
  }

  /* ------------------------------ attempts ------------------------------ */

  async recordAttempt(
    input: Omit<Attempt, 'id' | 'createdAt'> & { createdAt?: number },
  ): Promise<Attempt> {
    const attempt: Attempt = { ...input, id: id(), createdAt: input.createdAt ?? Date.now() };
    await guarded(() => this.db.put('attempts', attempt));
    return attempt;
  }

  async listAttempts(missionId: string): Promise<Attempt[]> {
    return this.db.getAllFromIndex('attempts', 'by-mission', missionId);
  }

  async listAllAttempts(): Promise<Attempt[]> {
    return this.db.getAll('attempts');
  }

  /* --------------------------- skill progress --------------------------- */

  async getSkillProgress(skillId: string): Promise<SkillProgress | undefined> {
    return this.db.get('skillProgress', skillId);
  }

  async listSkillProgress(): Promise<SkillProgress[]> {
    return this.db.getAll('skillProgress');
  }

  /**
   * Capability, not completion (FR-14): independent passes weigh full,
   * assisted passes half. Confidence is capped at 1.
   */
  async recordOutcome(
    skillIds: string[],
    status: 'independent' | 'assisted',
  ): Promise<SkillProgress[]> {
    const now = Date.now();
    const updated: SkillProgress[] = [];
    for (const skillId of skillIds) {
      const current = (await this.db.get('skillProgress', skillId)) ?? {
        skillId,
        attempts: 0,
        independentPasses: 0,
        assistedPasses: 0,
        lastPracticedAt: now,
        confidence: 0,
      };
      const next: SkillProgress = {
        ...current,
        attempts: current.attempts + 1,
        independentPasses: current.independentPasses + (status === 'independent' ? 1 : 0),
        assistedPasses: current.assistedPasses + (status === 'assisted' ? 1 : 0),
        lastPracticedAt: now,
        confidence: 0,
      };
      next.confidence = Math.min(
        1,
        (next.independentPasses + next.assistedPasses * 0.5) / Math.max(1, next.attempts),
      );
      await guarded(() => this.db.put('skillProgress', next));
      updated.push(next);
    }
    return updated;
  }

  /* ------------------------------ projects ------------------------------ */

  async ensureDefaultProject(): Promise<Project> {
    const existing = await this.db.get('projects', DEFAULT_PROJECT_ID);
    if (existing) return existing;
    const now = Date.now();
    const project: Project = {
      id: DEFAULT_PROJECT_ID,
      name: 'Explore Lab',
      snapshot: null,
      importedTables: [],
      createdAt: now,
      updatedAt: now,
    };
    await guarded(() => this.db.put('projects', project));
    return project;
  }

  async getProject(projectId = DEFAULT_PROJECT_ID): Promise<Project | undefined> {
    return this.db.get('projects', projectId);
  }

  async saveSnapshot(snapshot: Uint8Array, projectId = DEFAULT_PROJECT_ID): Promise<void> {
    const project = (await this.getProject(projectId)) ?? (await this.ensureDefaultProject());
    await guarded(() =>
      this.db.put('projects', { ...project, snapshot, updatedAt: Date.now() }),
    );
  }

  async clearSnapshot(projectId = DEFAULT_PROJECT_ID): Promise<void> {
    const project = await this.getProject(projectId);
    if (!project) return;
    await guarded(() =>
      this.db.put('projects', { ...project, snapshot: null, importedTables: [], updatedAt: Date.now() }),
    );
  }

  /** Everything needed to build a portable package (FR-26). */
  async exportProject(): Promise<{ project: Project; queries: SavedQuery[] }> {
    const project = (await this.getProject()) ?? (await this.ensureDefaultProject());
    return { project, queries: await this.listQueries() };
  }

  /** Restore a package: replace the snapshot and the saved queries atomically. */
  async restoreProject(input: {
    snapshot: Uint8Array | null;
    importedTables: string[];
    queries: { title: string; sql: string; notes: string }[];
  }): Promise<void> {
    const project = (await this.getProject()) ?? (await this.ensureDefaultProject());
    const existing = await this.listQueries();
    const now = Date.now();
    const tx = this.db.transaction(['projects', 'savedQueries'], 'readwrite');
    for (const query of existing) void tx.objectStore('savedQueries').delete(query.id);
    for (const query of input.queries) {
      void tx.objectStore('savedQueries').put({
        id: id(),
        projectId: DEFAULT_PROJECT_ID,
        title: query.title,
        sql: query.sql,
        notes: query.notes,
        createdAt: now,
        updatedAt: now,
      });
    }
    void tx.objectStore('projects').put({
      ...project,
      snapshot: input.snapshot,
      importedTables: input.importedTables,
      updatedAt: now,
    });
    await tx.done;
  }

  /* --------------------------- saved queries ---------------------------- */

  async saveQuery(
    input: Omit<SavedQuery, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  ): Promise<SavedQuery> {
    const now = Date.now();
    const row: SavedQuery = {
      ...input,
      id: input.id ?? id(),
      createdAt: now,
      updatedAt: now,
    };
    const existing = input.id ? await this.db.get('savedQueries', input.id) : undefined;
    if (existing) row.createdAt = existing.createdAt;
    await guarded(() => this.db.put('savedQueries', row));
    return row;
  }

  async listAllQueries(): Promise<SavedQuery[]> {
    return this.db.getAll('savedQueries');
  }

  async listQueries(projectId = DEFAULT_PROJECT_ID): Promise<SavedQuery[]> {
    const rows = await this.db.getAllFromIndex('savedQueries', 'by-project', projectId);
    return rows.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async deleteQuery(queryId: string): Promise<void> {
    await this.db.delete('savedQueries', queryId);
  }

  /* ----------------------------- query runs ----------------------------- */

  async recordRun(
    input: Omit<QueryRun, 'id' | 'executedAt'> & { executedAt?: number },
  ): Promise<QueryRun> {
    const run: QueryRun = {
      ...input,
      id: id(),
      executedAt: input.executedAt ?? Date.now(),
    };
    await guarded(() => this.db.put('queryRuns', run));
    await this.pruneRuns(run.projectId);
    return run;
  }

  async listAllRuns(): Promise<QueryRun[]> {
    const rows = await this.db.getAll('queryRuns');
    return rows.sort((a, b) => b.executedAt - a.executedAt);
  }

  async listRuns(projectId = DEFAULT_PROJECT_ID): Promise<QueryRun[]> {
    const rows = await this.db.getAllFromIndex('queryRuns', 'by-project', projectId);
    return rows.sort((a, b) => b.executedAt - a.executedAt);
  }

  private async pruneRuns(projectId: string): Promise<void> {
    const rows = await this.listRuns(projectId);
    for (const stale of rows.slice(MAX_RUNS_PER_PROJECT)) {
      await this.db.delete('queryRuns', stale.id);
    }
  }

  /* ------------------------------- events ------------------------------- */

  async logEvent(name: EventName, props: Record<string, unknown> = {}): Promise<void> {
    const safe: EventRecord['props'] = {};
    for (const [key, value] of Object.entries(props)) {
      if (!ALLOWED_EVENT_PROPS.has(key)) continue;
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        safe[key] = value;
      } else if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
        safe[key] = value;
      }
    }
    await guarded(() => this.db.put('events', { id: id(), name, props: safe, at: Date.now() }));
  }

  async listEvents(limit = 200): Promise<EventRecord[]> {
    const rows = await this.db.getAllFromIndex('events', 'by-at');
    return rows.slice(-limit);
  }

  /* ------------------------------- admin -------------------------------- */

  async deleteProject(projectId: string): Promise<void> {
    // Collect keys first: an IndexedDB transaction goes inactive across awaits.
    const queries = await this.listQueries(projectId);
    const runs = await this.listRuns(projectId);
    const tx = this.db.transaction(['projects', 'savedQueries', 'queryRuns'], 'readwrite');
    for (const query of queries) void tx.objectStore('savedQueries').delete(query.id);
    for (const run of runs) void tx.objectStore('queryRuns').delete(run.id);
    void tx.objectStore('projects').delete(projectId);
    await tx.done;
  }
}

/** Autosave that never blocks typing: coalesce calls within `delay` ms. */
export function createDraftAutosaver(
  repo: Repository,
  delay = 400,
): {
  save: (missionId: string | null, sql: string) => void;
  flush: () => Promise<void>;
  state: () => 'idle' | 'saving' | 'saved';
} {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: { missionId: string | null; sql: string } | null = null;
  let status: 'idle' | 'saving' | 'saved' = 'idle';

  const write = async (): Promise<void> => {
    if (!pending) return;
    const { missionId, sql } = pending;
    pending = null;
    status = 'saving';
    await repo.saveDraft(missionId, sql);
    status = 'saved';
  };

  return {
    save(missionId, sql) {
      pending = { missionId, sql };
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        void write();
      }, delay);
    },
    async flush() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      await write();
    },
    state: () => status,
  };
}
