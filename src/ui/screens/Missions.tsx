import { ArrowRight, BadgeCheck, CircleDot, HandHeart } from 'lucide-react';
import { DATASET_ORDER, MISSIONS_BY_DATASET, PHASES, datasetMeta, missionSkills } from '../../content';
import type { MissionStatus } from '../../App';
import { Badge } from '../components/badge';
import { cn } from '../../lib/cn';

function StatusBadge({ status }: { status: MissionStatus }) {
  if (status === 'independent') {
    return (
      <Badge tone="ok" icon={<BadgeCheck className="size-3" aria-hidden />}>
        lulus mandiri
      </Badge>
    );
  }
  if (status === 'assisted') {
    return (
      <Badge tone="warn" icon={<HandHeart className="size-3" aria-hidden />}>
        dengan bantuan
      </Badge>
    );
  }
  return (
    <Badge tone="neutral" icon={<CircleDot className="size-3" aria-hidden />}>
      belum dicoba
    </Badge>
  );
}

export function Missions({
  statuses,
  onOpen,
}: {
  statuses: Map<string, MissionStatus>;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
        <p className="label-caps mb-2">Investigasi</p>
        <h1 className="font-display text-[38px] leading-[1.05]">Semua misi</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-2">
          Dua dataset, satu cara berpikir. Mulai dari toko kecil, lalu buktikan bahwa kemampuan yang
          sama bekerja di perpustakaan dengan skema berbeda.
        </p>

        {DATASET_ORDER.map((datasetId) => {
          const meta = datasetMeta(datasetId);
          const missions = MISSIONS_BY_DATASET[datasetId] ?? [];
          const done = missions.filter((mission) => statuses.get(mission.id) !== 'none').length;
          return (
            <section key={datasetId} className="mt-9">
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2">
                <div>
                  <h2 className="font-display text-[24px] leading-tight">{meta.label}</h2>
                  <p className="text-[12.5px] text-muted">{meta.description}</p>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    {datasetId} · {meta.tables.join(', ')}
                  </p>
                </div>
                <Badge tone={done === missions.length ? 'ok' : 'neutral'}>
                  {done}/{missions.length} misi
                </Badge>
              </div>

              <div className="mt-4 space-y-7">
                {PHASES.map((phase) => {
                  const phaseMissions = missions.filter((mission) => mission.phase === phase.id);
                  if (phaseMissions.length === 0) return null;
                  return (
                    <div key={phase.id}>
                      <div className="mb-1 flex items-end justify-between gap-3">
                        <div>
                          <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-2">
                            {phase.label}
                          </h3>
                          <p className="text-[11.5px] text-muted">{phase.description}</p>
                        </div>
                        <p className="num text-[11.5px] text-muted">
                          {phaseMissions.filter((m) => statuses.get(m.id) !== 'none').length}/
                          {phaseMissions.length}
                        </p>
                      </div>
                      <ul className="divide-y divide-line">
                        {phaseMissions.map((mission) => {
                          const status = statuses.get(mission.id) ?? 'none';
                          return (
                            <li key={mission.id}>
                              <button
                                type="button"
                                onClick={() => onOpen(mission.id)}
                                className={cn(
                                  'group flex w-full items-start gap-4 px-1 py-2.5 text-left transition-colors hover:bg-surface-2/60',
                                )}
                              >
                                <span className="mt-0.5 w-8 shrink-0 font-mono text-[12.5px] text-muted">
                                  {String(mission.order).padStart(2, '0')}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex flex-wrap items-center gap-2">
                                    <span className="text-[13.5px] font-medium text-ink">
                                      {mission.title}
                                    </span>
                                    <StatusBadge status={status} />
                                  </span>
                                  <span className="mt-0.5 block truncate text-[12px] text-muted">
                                    {missionSkills(mission)
                                      .map((s) => s.label)
                                      .join(' · ')}
                                  </span>
                                </span>
                                <ArrowRight
                                  className="mt-1 size-4 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100"
                                  aria-hidden
                                />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
