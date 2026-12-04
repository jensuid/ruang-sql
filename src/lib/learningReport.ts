import type { Attempt, EventRecord, SkillProgress } from '../db/schema';
import type { Mission } from '../content/types';

/**
 * Local learning report (Phase 1 pilot readiness).
 * Pure function: no IndexedDB, no network, no SQL text in the output.
 */

export interface ReportMetric {
  id: string;
  label: string;
  target: string;
  actual: string;
  status: 'met' | 'below' | 'unknown';
}

export interface LearningReport {
  generatedAt: string;
  funnel: { opened: number; ran: number; checked: number; passed: number };
  outcomes: {
    passed: number;
    independent: number;
    assisted: number;
    solutionOpened: number;
    independentRate: number;
  };
  hints: { none: number; one: number; two: number; threePlus: number; total: number };
  transfer: { attempted: number; passed: number; rate: number | null };
  timing: { medianFirstPassMs: number | null; passSamples: number };
  skills: {
    skillId: string;
    label: string;
    attempts: number;
    independent: number;
    assisted: number;
    confidence: number;
    lastPracticedAt: number;
  }[];
  engagement: { runs: number; errors: number; errorRate: number; activeDays: number };
  metrics: ReportMetric[];
}

function unique(values: string[]): Set<string> {
  return new Set(values);
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1]! + sorted[mid]!) / 2) : sorted[mid]!;
}

function isoDay(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function buildLearningReport(input: {
  attempts: Attempt[];
  events: EventRecord[];
  skills: SkillProgress[];
  skillLabels: Map<string, string>;
  now?: number;
}): LearningReport {
  const { attempts, events, skills, skillLabels } = input;
  const now = input.now ?? Date.now();

  const opened = unique(
    events.filter((e) => e.name === 'mission_opened').map((e) => String(e.props.missionId ?? '')),
  );
  const ran = unique(
    events.filter((e) => e.name === 'query_run').map((e) => String(e.props.missionId ?? '')),
  );
  const checked = unique(
    events.filter((e) => e.name === 'answer_checked').map((e) => String(e.props.missionId ?? '')),
  );

  const byMission = new Map<string, Attempt[]>();
  for (const attempt of attempts) {
    const list = byMission.get(attempt.missionId) ?? [];
    list.push(attempt);
    byMission.set(attempt.missionId, list);
  }

  const passedMissions: string[] = [];
  const independentMissions: string[] = [];
  const solutionMissions: string[] = [];
  const firstPassDurations: number[] = [];

  for (const [missionId, list] of byMission) {
    const passes = list.filter((a) => a.status === 'pass');
    if (passes.length === 0) continue;
    passedMissions.push(missionId);
    if (passes.some((a) => a.hintsUsed === 0 && !a.solutionOpened)) {
      independentMissions.push(missionId);
    }
    const earliestAttempt = Math.min(...list.map((a) => a.createdAt));
    const firstPass = Math.min(...passes.map((a) => a.createdAt));
    if (firstPass >= earliestAttempt) firstPassDurations.push(firstPass - earliestAttempt);
  }
  for (const list of byMission.values()) {
    if (list.some((a) => a.solutionOpened)) solutionMissions.push(list[0]!.missionId);
  }

  const hintCounts = { none: 0, one: 0, two: 0, threePlus: 0 };
  for (const attempt of attempts) {
    if (attempt.hintsUsed <= 0) hintCounts.none += 1;
    else if (attempt.hintsUsed === 1) hintCounts.one += 1;
    else if (attempt.hintsUsed === 2) hintCounts.two += 1;
    else hintCounts.threePlus += 1;
  }

  const transferAttempted = events.filter((e) => e.name === 'transfer_attempted').length;
  const transferPassed = events.filter((e) => e.name === 'transfer_passed').length;
  const runs = events.filter((e) => e.name === 'query_run').length;
  const errors = events.filter(
    (e) => e.name === 'query_error' || e.name === 'query_cancelled',
  ).length;
  const activeDays = new Set(events.map((e) => isoDay(e.at))).size;

  const passed = passedMissions.length;
  const independent = independentMissions.length;
  const independentRate = passed === 0 ? 0 : independent / passed;
  const transferRate = transferAttempted === 0 ? null : transferPassed / transferAttempted;
  const errorRate = runs === 0 ? 0 : errors / runs;

  const report: Omit<LearningReport, 'metrics'> = {
    generatedAt: new Date(now).toISOString(),
    funnel: {
      opened: opened.size,
      ran: ran.size,
      checked: checked.size,
      passed,
    },
    outcomes: {
      passed,
      independent,
      assisted: passed - independent,
      solutionOpened: solutionMissions.length,
      independentRate,
    },
    hints: { ...hintCounts, total: attempts.length },
    transfer: { attempted: transferAttempted, passed: transferPassed, rate: transferRate },
    timing: {
      medianFirstPassMs: median(firstPassDurations),
      passSamples: firstPassDurations.length,
    },
    skills: skills
      .map((entry) => ({
        skillId: entry.skillId,
        label: skillLabels.get(entry.skillId) ?? entry.skillId,
        attempts: entry.attempts,
        independent: entry.independentPasses,
        assisted: entry.assistedPasses,
        confidence: entry.confidence,
        lastPracticedAt: entry.lastPracticedAt,
      }))
      .sort((a, b) => b.attempts - a.attempts),
    engagement: { runs, errors, errorRate, activeDays },
  };

  const metrics: ReportMetric[] = [
    {
      id: 'activation',
      label: 'Aktivasi (menjalankan query pertama)',
      target: '≥70%',
      actual: ran.size > 0 ? 'ya' : 'belum',
      status: ran.size > 0 ? 'met' : 'below',
    },
    {
      id: 'first-value',
      label: 'First value (menyelesaikan misi pengantar)',
      target: '≥50%',
      actual: passedMissions.includes('m01') ? 'ya' : 'belum',
      status: passedMissions.includes('m01') ? 'met' : 'below',
    },
    {
      id: 'independent',
      label: 'Lulus tanpa membuka solusi',
      target: '≥35%',
      actual: percent(independentRate),
      status: passed === 0 ? 'unknown' : independentRate >= 0.35 ? 'met' : 'below',
    },
    {
      id: 'transfer',
      label: 'Transfer (variasi setelah misi utama)',
      target: '≥30%',
      actual: transferRate === null ? 'belum ada upaya' : percent(transferRate),
      status: transferRate === null ? 'unknown' : transferRate >= 0.3 ? 'met' : 'below',
    },
    {
      id: 'retention',
      label: 'Kembali di hari lain (proxy lokal)',
      target: '≥20%',
      actual: `${activeDays} hari aktif`,
      status: activeDays >= 2 ? 'met' : 'below',
    },
    {
      id: 'reliability',
      label: 'Error/timeout di luar ekspektasi',
      target: '<2%',
      actual: runs === 0 ? 'belum ada run' : percent(errorRate),
      status: runs === 0 ? 'unknown' : errorRate < 0.02 ? 'met' : 'below',
    },
  ];

  return { ...report, metrics };
}

/** JSON export: the report only, never SQL text or result rows. */
export function reportToJson(report: LearningReport): string {
  return JSON.stringify(report, null, 2);
}

/** Human-friendly CSV: pilot metrics first, then the per-skill table. */
export function reportToCsv(report: LearningReport): string {
  const escape = (value: string | number): string => {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines: string[] = ['bagian,kunci,target,aktual,status'];
  for (const metric of report.metrics) {
    lines.push(
      ['metrik', metric.label, metric.target, metric.actual, metric.status].map(escape).join(','),
    );
  }
  lines.push(
    ['funnel', 'dibuka', '', report.funnel.opened, ''].map(escape).join(','),
    ['funnel', 'dijalankan', '', report.funnel.ran, ''].map(escape).join(','),
    ['funnel', 'diperiksa', '', report.funnel.checked, ''].map(escape).join(','),
    ['funnel', 'lulus', '', report.funnel.passed, ''].map(escape).join(','),
  );
  lines.push('');
  lines.push('skill,percobaan,mandiri,dengan_bantuan,keyakinan');
  for (const skill of report.skills) {
    lines.push(
      [skill.label, skill.attempts, skill.independent, skill.assisted, skill.confidence.toFixed(2)]
        .map(escape)
        .join(','),
    );
  }
  return `${lines.join('\n')}\n`;
}

/** Missions passed independently — used by the cross-dataset recommendation. */
export function independentMissionIds(attempts: Attempt[]): Set<string> {
  const result = new Set<string>();
  const byMission = new Map<string, Attempt[]>();
  for (const attempt of attempts) {
    const list = byMission.get(attempt.missionId) ?? [];
    list.push(attempt);
    byMission.set(attempt.missionId, list);
  }
  for (const [missionId, list] of byMission) {
    if (list.some((a) => a.status === 'pass' && a.hintsUsed === 0 && !a.solutionOpened)) {
      result.add(missionId);
    }
  }
  return result;
}

export function reportMissionLabel(mission: Mission): string {
  return `${String(mission.order).padStart(2, '0')} · ${mission.title}`;
}
