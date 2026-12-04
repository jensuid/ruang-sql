import { ArrowRight, BadgeCheck, CircleDot, HandHeart } from 'lucide-react';
import { MISSIONS, PHASES, missionSkills } from '../../content';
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
          Delapan belas pertanyaan tentang satu toko kecil, dari membaca kolom sampai menyusun
          temuan pelanggan prioritas. Kamu bisa mulai dari mana saja; urutan ini hanya saran.
        </p>

        <div className="mt-8 space-y-10">
          {PHASES.map((phase) => {
            const missions = MISSIONS.filter((m) => m.phase === phase.id);
            if (missions.length === 0) return null;
            return (
              <section key={phase.id}>
                <div className="mb-3 flex items-end justify-between gap-3 border-b border-line pb-2">
                  <div>
                    <h2 className="text-[15px] font-medium">{phase.label}</h2>
                    <p className="text-[12px] text-muted">{phase.description}</p>
                  </div>
                  <p className="text-[12px] text-muted num">
                    {missions.filter((m) => statuses.get(m.id) !== 'none').length}/{missions.length}
                  </p>
                </div>
                <ul className="divide-y divide-line">
                  {missions.map((mission) => {
                    const status = statuses.get(mission.id) ?? 'none';
                    return (
                      <li key={mission.id}>
                        <button
                          type="button"
                          onClick={() => onOpen(mission.id)}
                          className={cn(
                            'group flex w-full items-start gap-4 px-1 py-3 text-left transition-colors hover:bg-surface-2/60',
                          )}
                        >
                          <span className="mt-0.5 w-8 shrink-0 font-mono text-[13px] text-muted">
                            {String(mission.order).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="text-[14px] font-medium text-ink">
                                {mission.title}
                              </span>
                              <StatusBadge status={status} />
                            </span>
                            <span className="mt-0.5 block truncate text-[12.5px] text-muted">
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
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
