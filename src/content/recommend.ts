import type { Mission } from './types';
import type { SkillProgress } from '../db/schema';

export interface Recommendation {
  mission: Mission;
  reason: string;
  score: number;
}

/**
 * FR-27: recommend practice missions from the capability profile, not completion.
 * Weak signals first: a skill attempted but never passed independently, then an
 * untouched skill that a mission trains, then general progress order.
 */
export function recommendMissions(
  missions: Mission[],
  progress: SkillProgress[],
  statuses: Map<string, 'none' | 'assisted' | 'independent'>,
  limit = 3,
): Recommendation[] {
  const bySkill = new Map(progress.map((entry) => [entry.skillId, entry]));

  const candidates: Recommendation[] = [];

  for (const mission of missions) {
    const status = statuses.get(mission.id) ?? 'none';
    if (status === 'independent') continue;

    let score = 0;
    const reasons: string[] = [];

    for (const skillId of mission.skillIds) {
      const entry = bySkill.get(skillId);
      if (!entry) {
        score += 3;
        reasons.push('skill ini belum pernah kamu coba');
        continue;
      }
      if (entry.independentPasses === 0 && entry.attempts > 0) {
        score += 5;
        reasons.push('pernah dicoba tetapi belum lulus mandiri');
      } else if (entry.confidence < 0.5) {
        score += 4;
        reasons.push('keyakinan masih rendah');
      } else if (entry.confidence < 0.85) {
        score += 2;
      } else {
        score += 0.5;
      }
    }

    if (status === 'assisted') {
      score += 2;
      reasons.push('terakhir lulus dengan bantuan');
    }

    // Earlier missions are gentler when scores tie.
    score += (18 - mission.order) * 0.01;

    candidates.push({
      mission,
      score,
      reason:
        reasons.length > 0
          ? reasons.slice(0, 2).join(' · ')
          : 'melanjutkan alur misi berikutnya',
    });
  }

  return candidates.sort((a, b) => b.score - a.score || a.mission.order - b.mission.order).slice(0, limit);
}
