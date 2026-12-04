import { describe, expect, it } from 'vitest';
import { buildLearningReport, independentMissionIds, reportToCsv, reportToJson } from './learningReport';
import type { Attempt, EventRecord, SkillProgress } from '../db/schema';

const labels = new Map([
  ['left-join', 'LEFT JOIN'],
  ['having', 'HAVING'],
]);

function attempt(over: Partial<Attempt> & { missionId: string }): Attempt {
  return {
    id: `${over.missionId}-${over.createdAt ?? 0}`,
    sql: 'SELECT 1',
    status: 'fail',
    hintsUsed: 0,
    solutionOpened: false,
    durationMs: 100,
    resultSummary: '',
    createdAt: 0,
    ...over,
  };
}

function event(name: EventRecord['name'], props: EventRecord['props'] = {}, at = 0): EventRecord {
  return { id: `${name}-${at}`, name, props, at };
}

const skills: SkillProgress[] = [
  {
    skillId: 'left-join',
    attempts: 3,
    independentPasses: 1,
    assistedPasses: 0,
    lastPracticedAt: 10,
    confidence: 0.33,
  },
  {
    skillId: 'having',
    attempts: 1,
    independentPasses: 1,
    assistedPasses: 0,
    lastPracticedAt: 20,
    confidence: 1,
  },
];

describe('buildLearningReport', () => {
  it('computes the funnel, outcomes and hint depth', () => {
    const attempts = [
      attempt({ missionId: 'm01', status: 'pass', createdAt: 1000 }),
      attempt({ missionId: 'm02', status: 'pass', hintsUsed: 2, createdAt: 5000 }),
      attempt({ missionId: 'm02', status: 'fail', hintsUsed: 1, createdAt: 2000 }),
      attempt({ missionId: 'm03', status: 'pass', solutionOpened: true, createdAt: 7000 }),
      attempt({ missionId: 'm04', status: 'fail', createdAt: 8000 }),
    ];
    const events = [
      event('mission_opened', { missionId: 'm01' }, 0),
      event('mission_opened', { missionId: 'm02' }, 1),
      event('mission_opened', { missionId: 'm03' }, 2),
      event('mission_opened', { missionId: 'm04' }, 3),
      event('query_run', { missionId: 'm01' }, 4),
      event('query_run', { missionId: 'm02' }, 5),
      event('query_run', { missionId: 'm03' }, 6),
      event('answer_checked', { missionId: 'm01' }, 7),
      event('answer_checked', { missionId: 'm02' }, 8),
      event('query_error', { missionId: 'm04' }, 9),
      event('transfer_attempted', { missionId: 'm02' }, 10),
      event('transfer_attempted', { missionId: 'm03' }, 11),
      event('transfer_passed', { missionId: 'm02' }, 12),
    ];

    const report = buildLearningReport({ attempts, events, skills, skillLabels: labels, now: 0 });

    expect(report.funnel).toEqual({ opened: 4, ran: 3, checked: 2, passed: 3 });
    expect(report.outcomes).toMatchObject({
      passed: 3,
      independent: 1,
      assisted: 2,
      solutionOpened: 1,
    });
    expect(report.hints).toEqual({ none: 3, one: 1, two: 1, threePlus: 0, total: 5 });
    expect(report.transfer).toEqual({ attempted: 2, passed: 1, rate: 0.5 });
    expect(report.timing.passSamples).toBe(3);
    expect(report.engagement).toMatchObject({ runs: 3, errors: 1, activeDays: 1 });
    expect(report.skills[0]?.label).toBe('LEFT JOIN');
  });

  it('marks pilot metrics against the spec targets', () => {
    const report = buildLearningReport({
      attempts: [attempt({ missionId: 'm01', status: 'pass', createdAt: 1000 })],
      events: [
        event('query_run', { missionId: 'm01' }, 1),
        event('answer_checked', { missionId: 'm01' }, 2),
      ],
      skills,
      skillLabels: labels,
      now: 0,
    });
    const byId = new Map(report.metrics.map((metric) => [metric.id, metric]));
    expect(byId.get('activation')?.status).toBe('met');
    expect(byId.get('first-value')?.status).toBe('met');
    expect(byId.get('independent')?.actual).toBe('100%');
    expect(byId.get('transfer')?.status).toBe('unknown');
    expect(byId.get('retention')?.status).toBe('below');
    expect(byId.get('reliability')?.status).toBe('met');
  });

  it('handles an empty profile without dividing by zero', () => {
    const report = buildLearningReport({ attempts: [], events: [], skills: [], skillLabels: labels });
    expect(report.funnel).toEqual({ opened: 0, ran: 0, checked: 0, passed: 0 });
    expect(report.outcomes.independentRate).toBe(0);
    expect(report.transfer.rate).toBeNull();
    expect(report.timing.medianFirstPassMs).toBeNull();
    expect(report.engagement.errorRate).toBe(0);
    expect(report.metrics.every((metric) => metric.status !== 'met')).toBe(true);
  });

  it('computes the median time to first pass', () => {
    const report = buildLearningReport({
      attempts: [
        attempt({ missionId: 'm01', status: 'fail', createdAt: 0 }),
        attempt({ missionId: 'm01', status: 'pass', createdAt: 2000 }),
        attempt({ missionId: 'm02', status: 'pass', createdAt: 8000 }),
        attempt({ missionId: 'm02', status: 'fail', createdAt: 2000 }),
      ],
      events: [],
      skills: [],
      skillLabels: labels,
    });
    // Durations: 2000 and 6000 → median 4000
    expect(report.timing.medianFirstPassMs).toBe(4000);
  });
});

describe('exports', () => {
  it('serialises JSON and CSV without SQL text', () => {
    const report = buildLearningReport({
      attempts: [attempt({ missionId: 'm01', status: 'pass' })],
      events: [],
      skills,
      skillLabels: labels,
    });
    const json = reportToJson(report);
    expect(json).toContain('"funnel"');
    expect(json).not.toContain('SELECT 1');
    const csv = reportToCsv(report);
    expect(csv).toContain('bagian,kunci,target,aktual,status');
    expect(csv).toContain('LEFT JOIN');
    expect(csv).not.toContain('SELECT 1');
  });

  it('lists independently passed missions', () => {
    const ids = independentMissionIds([
      attempt({ missionId: 'm01', status: 'pass' }),
      attempt({ missionId: 'm02', status: 'pass', hintsUsed: 1 }),
      attempt({ missionId: 'm03', status: 'pass', solutionOpened: true }),
    ]);
    expect([...ids]).toEqual(['m01']);
  });
});
