import { describe, expect, it } from 'vitest';
import { loadSqlJs } from '../../tests/helpers/sql';
import { executeSql, introspect, selectResultStatement } from '../runtime/sqlCore';
import { LIMITS } from '../runtime/limits';
import { MISSIONS, SKILL_BY_ID, SKILLS, getMission } from './index';
import { VISIBLE_SEED } from './datasets';
import { HIDDEN_FIXTURES, fixtureSeed } from './fixtures';
import { PHASES } from './index';

const fixtureIds = ['visible', ...HIDDEN_FIXTURES.map((f) => f.id)];

function seedFor(id: string): string {
  return fixtureSeed(id, VISIBLE_SEED);
}

describe('mission registry', () => {
  it('has the 18 topics with dense, unique ordering', () => {
    expect(MISSIONS).toHaveLength(18);
    const orders = MISSIONS.map((m) => m.order);
    expect(orders).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    const ids = MISSIONS.map((m) => m.id);
    expect(new Set(ids).size).toBe(18);
    for (const mission of MISSIONS) {
      expect(mission.id).toBe(`m${String(mission.order).padStart(2, '0')}`);
      expect(PHASES.some((p) => p.id === mission.phase)).toBe(true);
    }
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

  it('is resolvable by id and navigable', () => {
    expect(getMission('m07')?.order).toBe(7);
    expect(getMission('nope')).toBeUndefined();
  });
});

describe('mission content contract', () => {
  it('fills every required field', () => {
    for (const mission of MISSIONS) {
      expect(mission.story.length, `${mission.id} story`).toBeGreaterThan(20);
      expect(mission.question.endsWith('?'), `${mission.id} question: "${mission.question}"`).toBe(true);
      expect(mission.goal.length, `${mission.id} goal`).toBeGreaterThan(10);
      expect(mission.datasetId, `${mission.id} dataset`).toBe('toko-kecil@1');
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
      expect(mission.eval.fixtures.hidden.length).toBeGreaterThanOrEqual(2);
      expect(mission.eval.fixtures.visible).toBe('visible');
    }
  });
});

describe('mission SQL against every fixture', () => {
  it('runs every solution cleanly and matches its column contract', async () => {
    const SQL = await loadSqlJs();
    for (const mission of MISSIONS) {
      for (const fixtureId of fixtureIds) {
        const db = new SQL.Database();
        db.run(seedFor(fixtureId));
        const run = executeSql(db, mission.solutionSql, {
          limits: LIMITS,
          deadline: Date.now() + LIMITS.timeoutMs,
        });
        expect(
          run.error,
          `${mission.id} / ${fixtureId}: ${run.error?.message ?? ''}`,
        ).toBeUndefined();

        const selected = selectResultStatement(run, mission.eval.resultSelection);
        expect(selected, `${mission.id}/${fixtureId} has a result set`).toBeDefined();
        expect(
          selected!.columns.length,
          `${mission.id}/${fixtureId} column count`,
        ).toBe(mission.eval.columns.count);

        if (mission.eval.columns.expectNames) {
          expect(selected!.columns, `${mission.id}/${fixtureId} names`).toEqual(
            mission.challenge.requiredColumns,
          );
        }

        if (mission.eval.state?.kind === 'table') {
          for (const table of mission.eval.state.tables) {
            const names = introspect(db).map((t) => t.name);
            expect(names, `${mission.id} table ${table}`).toContain(table);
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
