import { describe, expect, it } from 'vitest';
import { Repository, StorageError, createDraftAutosaver } from './repositories';

let counter = 0;

async function fresh(): Promise<Repository> {
  counter += 1;
  return Repository.open(`ruang-sql-test-${Date.now()}-${counter}`);
}

describe('drafts', () => {
  it('round-trips a draft per mission', async () => {
    const repo = await fresh();
    expect(await repo.getDraft('m01')).toBeUndefined();
    await repo.saveDraft('m01', 'SELECT 1');
    expect(await repo.getDraft('m01')).toMatchObject({ sql: 'SELECT 1' });
    await repo.saveDraft('m01', 'SELECT 2');
    expect((await repo.getDraft('m01'))?.sql).toBe('SELECT 2');
    await repo.clearDraft('m01');
    expect(await repo.getDraft('m01')).toBeUndefined();
    repo.close();
  });

  it('keeps mission and explore drafts separate', async () => {
    const repo = await fresh();
    await repo.saveDraft('m01', 'A');
    await repo.saveDraft(null, 'B');
    expect((await repo.getDraft('m01'))?.sql).toBe('A');
    expect((await repo.getDraft(null))?.sql).toBe('B');
    repo.close();
  });
});

describe('autosave', () => {
  it('coalesces rapid saves and flushes the latest value', async () => {
    const repo = await fresh();
    const autosaver = createDraftAutosaver(repo, 10);
    autosaver.save('m01', 'S');
    autosaver.save('m01', 'SE');
    autosaver.save('m01', 'SELECT');
    expect(autosaver.state()).toBe('idle');
    await autosaver.flush();
    expect((await repo.getDraft('m01'))?.sql).toBe('SELECT');
    expect(autosaver.state()).toBe('saved');
    repo.close();
  });
});

describe('attempts', () => {
  it('records attempts with hint and solution context', async () => {
    const repo = await fresh();
    await repo.recordAttempt({
      missionId: 'm01',
      sql: 'SELECT 1',
      status: 'fail',
      hintsUsed: 2,
      solutionOpened: false,
      durationMs: 900,
      resultSummary: 'EVAL_ROWS_EXTRA',
    });
    const attempts = await repo.listAttempts('m01');
    expect(attempts).toHaveLength(1);
    expect(attempts[0]).toMatchObject({ hintsUsed: 2, status: 'fail' });
    expect(attempts[0]?.createdAt).toBeGreaterThan(0);
    repo.close();
  });
});

describe('skill progress', () => {
  it('separates independent from assisted passes', async () => {
    const repo = await fresh();
    await repo.recordOutcome(['left-join'], 'independent');
    let progress = await repo.getSkillProgress('left-join');
    expect(progress).toMatchObject({ attempts: 1, independentPasses: 1, assistedPasses: 0 });
    expect(progress?.confidence).toBe(1);

    await repo.recordOutcome(['left-join'], 'assisted');
    progress = await repo.getSkillProgress('left-join');
    expect(progress).toMatchObject({ attempts: 2, independentPasses: 1, assistedPasses: 1 });
    expect(progress?.confidence).toBeCloseTo(0.75);

    await repo.recordOutcome(['left-join', 'null'], 'independent');
    expect(await repo.listSkillProgress()).toHaveLength(2);
    repo.close();
  });
});

describe('projects and snapshots', () => {
  it('creates a default project lazily', async () => {
    const repo = await fresh();
    const project = await repo.ensureDefaultProject();
    expect(project.id).toBe('default');
    expect(project.snapshot).toBeNull();
    expect(await repo.getProject()).toBeDefined();
    repo.close();
  });

  it('round-trips a database snapshot', async () => {
    const repo = await fresh();
    const bytes = new Uint8Array([1, 2, 3, 250, 251]);
    await repo.saveSnapshot(bytes);
    const project = await repo.getProject();
    expect(Array.from(project!.snapshot!)).toEqual([1, 2, 3, 250, 251]);
    await repo.clearSnapshot();
    expect((await repo.getProject())?.snapshot).toBeNull();
    repo.close();
  });
});

describe('query history', () => {
  it('keeps the newest 50 runs per project', async () => {
    const repo = await fresh();
    for (let i = 0; i < 60; i += 1) {
      await repo.recordRun({
        projectId: 'default',
        sql: `SELECT ${i}`,
        datasetId: 'toko-kecil@1',
        status: 'ok',
        rowsPreview: 1,
        durationMs: 1,
        executedAt: 1000 + i,
      });
    }
    const runs = await repo.listRuns('default');
    expect(runs).toHaveLength(50);
    expect(runs[0]?.sql).toBe('SELECT 59');
    repo.close();
  });
});

describe('saved queries', () => {
  it('creates, updates and deletes', async () => {
    const repo = await fresh();
    const created = await repo.saveQuery({
      projectId: 'default',
      title: 'Pelanggan tanpa pesanan',
      sql: 'SELECT 1',
      notes: '',
    });
    expect(await repo.listQueries()).toHaveLength(1);

    await repo.saveQuery({
      id: created.id,
      projectId: 'default',
      title: 'Renamed',
      sql: 'SELECT 2',
      notes: 'n',
    });
    const [updated] = await repo.listQueries();
    expect(updated?.title).toBe('Renamed');
    expect(updated?.createdAt).toBe(created.createdAt);

    await repo.deleteQuery(created.id);
    expect(await repo.listQueries()).toHaveLength(0);
    repo.close();
  });

  it('cascades deletes with the project', async () => {
    const repo = await fresh();
    await repo.ensureDefaultProject();
    await repo.saveQuery({ projectId: 'default', title: 'A', sql: 'SELECT 1', notes: '' });
    await repo.recordRun({
      projectId: 'default',
      sql: 'SELECT 1',
      datasetId: 'x',
      status: 'ok',
      rowsPreview: 1,
      durationMs: 1,
    });
    await repo.deleteProject('default');
    expect(await repo.getProject()).toBeUndefined();
    expect(await repo.listQueries()).toHaveLength(0);
    expect(await repo.listRuns()).toHaveLength(0);
    repo.close();
  });
});

describe('events', () => {
  it('drops props that could leak SQL or data', async () => {
    const repo = await fresh();
    await repo.logEvent('query_run', {
      missionId: 'm01',
      rowCount: 4,
      ok: true,
      sql: 'SELECT secret FROM private',
      rows: [['secret']],
    });
    const [event] = await repo.listEvents();
    expect(event?.props).toEqual({ missionId: 'm01', rowCount: 4, ok: true });
    repo.close();
  });
});

describe('meta', () => {
  it('stores the last mission and seed pin', async () => {
    const repo = await fresh();
    await repo.setMeta('lastMissionId', 'm03');
    await repo.setMeta('seedPin', 'abc');
    expect(await repo.getMeta('lastMissionId')).toBe('m03');
    expect(await repo.getMeta('seedPin')).toBe('abc');
    repo.close();
  });
});

describe('storage errors', () => {
  it('exposes a typed error for quota failures', () => {
    const error = new StorageError('STORAGE_FULL', 'penuh');
    expect(error.code).toBe('STORAGE_FULL');
    expect(error).toBeInstanceOf(Error);
  });
});

describe('project package persistence', () => {
  it('exports and restores snapshot plus queries', async () => {
    const repo = await fresh();
    await repo.ensureDefaultProject();
    await repo.saveSnapshot(new Uint8Array([83, 81, 76, 105]));
    await repo.saveQuery({ projectId: 'default', title: 'Satu', sql: 'SELECT 1', notes: '' });

    const exported = await repo.exportProject();
    expect(exported.queries).toHaveLength(1);
    expect(Array.from(exported.project.snapshot!)).toEqual([83, 81, 76, 105]);

    await repo.deleteProject('default');
    await repo.ensureDefaultProject();
    expect(await repo.listQueries()).toHaveLength(0);

    await repo.restoreProject({
      snapshot: new Uint8Array([1, 2, 3]),
      importedTables: ['baru'],
      queries: [
        { title: 'Pulih', sql: 'SELECT 2', notes: 'n' },
        { title: 'Pulih 2', sql: 'SELECT 3', notes: '' },
      ],
    });

    const project = await repo.getProject();
    expect(Array.from(project!.snapshot!)).toEqual([1, 2, 3]);
    expect(project?.importedTables).toEqual(['baru']);
    const queries = await repo.listQueries();
    expect(queries).toHaveLength(2);
    expect(queries.map((q) => q.title).sort()).toEqual(['Pulih', 'Pulih 2']);

    // Restoring again replaces rather than appends.
    await repo.restoreProject({ snapshot: null, importedTables: [], queries: [] });
    expect(await repo.listQueries()).toHaveLength(0);
    expect((await repo.getProject())?.snapshot).toBeNull();
    repo.close();
  });
});
