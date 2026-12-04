import { MISSIONS, SHOP_DATASET_ID, SKILLS, missionSkills } from '../../content';
import type { SkillProgress } from '../../db/schema';
import type { MissionStatus } from '../../App';
import { Badge } from '../components/badge';

function Meter({ confidence }: { confidence: number }) {
  const level = confidence === 0 ? 0 : confidence < 0.5 ? 1 : confidence < 0.85 ? 2 : 3;
  return (
    <div className="flex items-center gap-1" aria-label={`tingkat keyakinan ${Math.round(confidence * 100)} persen`}>
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={
            'h-1.5 w-6 rounded-full ' +
            (step <= level ? 'bg-ok' : 'bg-surface-3')
          }
        />
      ))}
      <span className="ml-1 text-[11px] text-muted num">{Math.round(confidence * 100)}%</span>
    </div>
  );
}

export function SkillMap({
  progress,
  statuses,
  onOpen,
}: {
  progress: SkillProgress[];
  statuses: Map<string, MissionStatus>;
  onOpen: (id: string) => void;
}) {
  const bySkill = new Map(progress.map((entry) => [entry.skillId, entry]));
  const trained = progress.length;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
        <p className="label-caps mb-2">Skill map</p>
        <h1 className="font-display text-[38px] leading-[1.05]">Kemampuan yang sedang tumbuh</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-2">
          Bukan persentase menyelesaikan kursus. Setiap skill punya tiga tingkat keyakinan: dicoba,
          lulus dengan bantuan, dan lulus mandiri.
        </p>
        <p className="mt-3 text-[12.5px] text-muted">
          <span className="num">{trained}</span> dari {SKILLS.length} skill pernah dilatih.
        </p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {SKILLS.map((skill) => {
            const entry = bySkill.get(skill.id);
            const related = MISSIONS.filter((mission) => mission.skillIds.includes(skill.id));
            return (
              <li key={skill.id} className="rounded-lg border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-medium">{skill.label}</p>
                    <p className="mt-0.5 text-[12px] text-muted">{skill.concept}</p>
                  </div>
                  {entry ? <Meter confidence={entry.confidence} /> : <Badge tone="neutral">baru</Badge>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {related.map((mission) => {
                    const status = statuses.get(mission.id) ?? 'none';
                    return (
                      <button
                        key={mission.id}
                        type="button"
                        onClick={() => onOpen(mission.id)}
                        className={
                          'rounded-full border px-2 py-0.5 text-[11px] ' +
                          (status === 'independent'
                            ? 'border-ok/40 bg-ok-soft text-ok'
                            : status === 'assisted'
                              ? 'border-warn/40 bg-warn-soft text-warn'
                              : 'border-line text-muted hover:bg-surface-2')
                        }
                      >
                        {mission.datasetId === SHOP_DATASET_ID ? 'Toko' : 'Pustaka'} ·{' '}
                        {String(mission.order).padStart(2, '0')} · {mission.title}
                      </button>
                    );
                  })}
                </div>
                {entry && (
                  <p className="mt-2 text-[11px] text-muted">
                    {entry.independentPasses} mandiri · {entry.assistedPasses} dengan bantuan ·{' '}
                    {entry.attempts} percobaan
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        <section className="mt-10 rounded-lg border border-line bg-surface-2 p-4">
          <p className="label-caps">Skill yang dipakai misi ini</p>
          <p className="mt-1 text-[12.5px] text-ink-2">
            {missionSkills(MISSIONS[0]!)
              .map((skill) => skill.label)
              .join(' · ')}{' '}
            — setiap misi bisa melatih lebih dari satu skill.
          </p>
        </section>
      </div>
    </div>
  );
}
