import { describe, expect, it } from 'vitest';
import { MISSIONS } from './index';
import { recommendMissions } from './recommend';
import type { SkillProgress } from '../db/schema';

function progress(skillId: string, over: Partial<SkillProgress> = {}): SkillProgress {
  return {
    skillId,
    attempts: 1,
    independentPasses: 0,
    assistedPasses: 0,
    lastPracticedAt: 0,
    confidence: 0,
    ...over,
  };
}

type Status = 'none' | 'assisted' | 'independent';

const statusMap = (overrides: Record<string, Status> = {}): Map<string, Status> =>
  new Map(MISSIONS.map((mission) => [mission.id, overrides[mission.id] ?? 'none']));

const noStatuses = statusMap();

describe('recommendMissions', () => {
  it('starts from the earliest missions when nothing has been practised', () => {
    const result = recommendMissions(MISSIONS, [], noStatuses, 3);
    expect(result.map((r) => r.mission.order)).toEqual([1, 2, 3]);
  });

  it('prefers a skill that was attempted but never passed independently', () => {
    const result = recommendMissions(
      MISSIONS,
      [progress('left-join', { attempts: 2, assistedPasses: 1, confidence: 0.25 })],
      noStatuses,
      3,
    );
    expect(result[0]?.mission.id).toBe('m08');
    expect(result[0]?.reason).toMatch(/belum lulus mandiri|keyakinan/);
  });

  it('never recommends a mission already passed independently', () => {
    const statuses = statusMap({ m01: 'independent' });
    const result = recommendMissions(MISSIONS, [progress('select-proyeksi')], statuses, 18);
    expect(result.map((r) => r.mission.id)).not.toContain('m01');
  });

  it('boosts a mission that was last passed with help', () => {
    const statuses = statusMap({ m05: 'assisted' });
    const result = recommendMissions(MISSIONS, [], statuses, 3);
    expect(result[0]?.mission.id).toBe('m05');
    expect(result[0]?.reason).toMatch(/bantuan/);
  });

  it('respects the limit and returns stable order on ties', () => {
    const first = recommendMissions(MISSIONS, [], noStatuses, 2);
    const second = recommendMissions(MISSIONS, [], noStatuses, 2);
    expect(first.map((r) => r.mission.id)).toEqual(second.map((r) => r.mission.id));
    expect(first).toHaveLength(2);
  });
});
