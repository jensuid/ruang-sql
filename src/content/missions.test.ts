import { describe, expect, it } from 'vitest';
import { loadSqlJs } from '../../tests/helpers/sql';
import { executeSql, introspect, selectResultStatement } from '../runtime/sqlCore';
import { LIMITS } from '../runtime/limits';
import {
  DATASET_ORDER,
  MISSIONS,
  MISSIONS_BY_DATASET,
  PHASES,
  SKILLS,
  SKILL_BY_ID,
  getMission,
  missionsForDataset,
  nextMission,
  previousMission,
} from './index';
import { getDatasetFixtures } from './fixtures';

const DATASETS = DATASET_ORDER.map((id) => getDatasetFixtures(id));

describe('mission registry', () => {
  it('has two datasets with dense, unique ordering inside each', () => {
    expect(MISSIONS).toHaveLength(24);
    expect(missionsForDataset('toko-kecil@1')).toHaveLength(18);
    expect(missionsForDataset('perpustakaan@1')).toHaveLength(6);

    for (const dataset of DATASETS) {
      const missions = MISSIONS_BY_DATASET[dataset.id]!;
      expect(missions.map((m) => m.order)).toEqual(
        Array.from({ length: missions.length }, (_, i) => i + 1),
      );
      expect(new Set(missions.map((m) => m.id)).size).toBe(missions.length);
      for (const mission of missions) {
        expect(mission.datasetId).toBe(dataset.id);
        expect(PHASES.some((p) => p.id === mission.phase)).toBe(true);
      }
    }

    const shop = missionsForDataset('toko-kecil@1');
    expect(shop.map((m) => m.id)).toEqual(
      Array.from({ length: 18 }, (_, i) => `m${String(i + 1).padStart(2, '0')}`),
    );
    const library = missionsForDataset('perpustakaan@1');
    expect(library.map((m) => m.id)).toEqual(
      Array.from({ length: 6 }, (_, i) => `p${String(i + 1).padStart(2, '0')}`),
    );
  });

  it('keeps navigation inside the dataset', () => {
    expect(previousMission('p02')?.id).toBe('p01');
    expect(nextMission('p02')?.id).toBe('p03');
    expect(nextMission('p06')).toBeUndefined();
    expect(nextMission('m18')).toBeUndefined();
    expect(getMission('p04')?.datasetId).toBe('perpustakaan@1');
  });

  it('has no orphan skills and no unknown skill ids', () => {
    const used = new Set(MISSIONS.flatMap((m) => m.skillIds));
    for (const skill of SKILLS) {
      expect(used.has(skill.id), `skill ${skill.id} is unused`).toBe(true);
    }
    for (const mission of MISSIONS) {
      expect(mission.skillIds.length).toBeGreaterThan(0);
      for (const skillId of mission.skillIds) {
        expect(SKILL_BY_ID.has(skillId), `${mission.id} references ${skillId}`).toBe(true);
      }
    }
  });

  it('reuses the same skills across datasets (transfer, not memorisation)', () => {
    const shopSkills = new Set(missionsForDataset('toko-kecil@1').flatMap((m) => m.skillIds));
    const shared = missionsForDataset('perpustakaan@1')
      .flatMap((m) => m.skillIds)
      .filter((id) => shopSkills.has(id));
    expect(shared.length).toBeGreaterThanOrEqual(6);
  });
});

describe('mission content contract', () => {
  it('fills every required field', () => {
    for (const mission of MISSIONS) {
      expect(mission.story.length, `${mission.id} story`).toBeGreaterThan(20);
      expect(mission.question.endsWith('?'), `${mission.id} question: "${mission.question}"`).toBe(true);
      expect(mission.goal.length, `${mission.id} goal`).toBeGreaterThan(10);
      expect(mission.hints, `${mission.id} hints`).toHaveLength(3);
      expect(new Set(mission.hints).size, `${mission.id} distinct hints`).toBe(3);
      for (const hint of mission.hints) expect(hint.length, `${mission.id} hint`).toBeGreaterThan(10);
      expect(mission.debrief.length, `${mission.id} debrief`).toBeGreaterThan(30);
      expect(mission.transfer.prompt.length, `${mission.id} transfer`).toBeGreaterThan(10);
      expect(mission.challenge.bullets.length, `${mission.id} bullets`).toBeGreaterThanOrEqual(3);
      expect(mission.challenge.requiredColumns.length, `${mission.id} columns`).toBeGreaterThan(0);
      expect(mission.eval.solutionSql, `${mission.id} eval solution`).toBe(mission.solutionSql);
    }
  });

  it('never uses judgemental course language', () => {
    const banned = /\b(bab|ujian|nilaimu|nilai akhir|gagal total|kamu gagal)\b/i;
    const copy = MISSIONS.flatMap((m) => [
      m.title,
      m.story,
      m.question,
      m.goal,
      m.concept.body,
      m.concept.pitfall,
      m.debrief,
      ...m.hints,
      ...m.challenge.bullets,
    ]).join(' \n ');
    expect(copy).not.toMatch(banned);
  });

  it('declares at least two hidden fixtures per mission', () => {
    for (const mission of MISSIONS) {
      expect(mission.eval.fixtures.hidden.length, mission.id).toBeGreaterThanOrEqual(2);
      expect(mission.eval.fixtures.visible).toBe('visible');
    }
  });
});

describe('mission SQL against every fixture of its dataset', () => {
  it('runs every solution cleanly and matches its column contract', async () => {
    const SQL = await loadSqlJs();
    for (const mission of MISSIONS) {
      const dataset = getDatasetFixtures(mission.datasetId);
      const fixtures = [dataset.visible, ...dataset.hidden];
      for (const fixture of fixtures) {
        const db = new SQL.Database();
        db.run(fixture.seedSql);
        const run = executeSql(db, mission.solutionSql, {
          limits: LIMITS,
          deadline: Date.now() + LIMITS.timeoutMs,
        });
        expect(run.error, `${mission.id} / ${fixture.id}: ${run.error?.message ?? ''}`).toBeUndefined();

        const selected = selectResultStatement(run, mission.eval.resultSelection);
        expect(selected, `${mission.id}/${fixture.id} has a result set`).toBeDefined();
        expect(selected!.columns.length, `${mission.id}/${fixture.id} column count`).toBe(
          mission.eval.columns.count,
        );

        if (mission.eval.columns.expectNames) {
          expect(selected!.columns, `${mission.id}/${fixture.id} names`).toEqual(
            mission.challenge.requiredColumns,
          );
        }

        if (mission.eval.state?.kind === 'table') {
          for (const table of mission.eval.state.tables) {
            expect(introspect(db).map((t) => t.name), `${mission.id} table ${table}`).toContain(table);
          }
        }

        db.close();
      }
    }
  });

  it('structural tokens are present in the reference solution', () => {
    for (const mission of MISSIONS) {
      for (const token of mission.eval.structural?.requireTokens ?? []) {
        expect(mission.solutionSql.toLowerCase()).toContain(token.toLowerCase());
      }
    }
  });
});
