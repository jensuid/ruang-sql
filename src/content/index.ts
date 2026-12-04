import type { Mission, Skill } from './types';
import { ADVANCED_A_MISSIONS } from './missions/advanced-a';
import { ADVANCED_B_MISSIONS } from './missions/advanced-b';
import { CORE_MISSIONS } from './missions/core';
import { LIBRARY_MISSIONS } from './missions/library';
import { DATASETS_FIXTURES, getDatasetFixtures } from './fixtures';
import { SKILL_BY_ID, SKILLS } from './skills';

export const SHOP_DATASET_ID = 'toko-kecil@1';
export const LIBRARY_DATASET_ID = 'perpustakaan@1';

const SHOP_MISSIONS = [...CORE_MISSIONS, ...ADVANCED_A_MISSIONS, ...ADVANCED_B_MISSIONS].sort(
  (a, b) => a.order - b.order,
);

export const MISSIONS_BY_DATASET: Record<string, Mission[]> = {
  [SHOP_DATASET_ID]: SHOP_MISSIONS,
  [LIBRARY_DATASET_ID]: [...LIBRARY_MISSIONS].sort((a, b) => a.order - b.order),
};

export const DATASET_ORDER = [SHOP_DATASET_ID, LIBRARY_DATASET_ID];

export const MISSIONS: Mission[] = DATASET_ORDER.flatMap((id) => MISSIONS_BY_DATASET[id]!);

export const MISSION_BY_ID = new Map(MISSIONS.map((mission) => [mission.id, mission]));

export { SKILLS, SKILL_BY_ID, DATASETS_FIXTURES, getDatasetFixtures };

export function getMission(id: string): Mission | undefined {
  return MISSION_BY_ID.get(id);
}

export function missionsForDataset(datasetId: string): Mission[] {
  return MISSIONS_BY_DATASET[datasetId] ?? [];
}

export function datasetMeta(datasetId: string): { label: string; description: string; tables: string[] } {
  const dataset = getDatasetFixtures(datasetId);
  return { label: dataset.label, description: dataset.description, tables: dataset.tables };
}

export function nextMission(id: string): Mission | undefined {
  const current = getMission(id);
  if (!current) return undefined;
  return missionsForDataset(current.datasetId).find((mission) => mission.order === current.order + 1);
}

export function previousMission(id: string): Mission | undefined {
  const current = getMission(id);
  if (!current) return undefined;
  return missionsForDataset(current.datasetId).find((mission) => mission.order === current.order - 1);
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
