import type { Mission, Skill } from './types';
import { CORE_MISSIONS } from './missions/core';
import { ADVANCED_A_MISSIONS } from './missions/advanced-a';
import { ADVANCED_B_MISSIONS } from './missions/advanced-b';
import { SKILL_BY_ID, SKILLS } from './skills';

export const MISSIONS: Mission[] = [
  ...CORE_MISSIONS,
  ...ADVANCED_A_MISSIONS,
  ...ADVANCED_B_MISSIONS,
].sort((a, b) => a.order - b.order);

export const MISSION_BY_ID = new Map(MISSIONS.map((mission) => [mission.id, mission]));

export { SKILLS, SKILL_BY_ID };

export function getMission(id: string): Mission | undefined {
  return MISSION_BY_ID.get(id);
}

export function nextMission(id: string): Mission | undefined {
  const current = getMission(id);
  if (!current) return undefined;
  return MISSIONS.find((mission) => mission.order === current.order + 1);
}

export function previousMission(id: string): Mission | undefined {
  const current = getMission(id);
  if (!current) return undefined;
  return MISSIONS.find((mission) => mission.order === current.order - 1);
}

export function missionSkills(mission: Mission): Skill[] {
  return mission.skillIds
    .map((id) => SKILL_BY_ID.get(id))
    .filter((skill): skill is Skill => Boolean(skill));
}

export const PHASES: { id: Mission['phase']; label: string; description: string }[] = [
  { id: 'dasar', label: 'Dasar', description: 'Membaca dan menyaring data.' },
  { id: 'analisis', label: 'Analisis', description: 'Menggabungkan dan meringkas.' },
  { id: 'lanjutan', label: 'Lanjutan', description: 'Query bertingkat dan ranking.' },
  { id: 'praktik', label: 'Praktik', description: 'Mengubah data dan skema dengan aman.' },
  { id: 'proyek', label: 'Proyek', description: 'Menggabungkan semuanya menjadi satu temuan.' },
];
