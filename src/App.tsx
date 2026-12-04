import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Compass, FolderOpen, LayoutGrid, Moon, Palette, Sun, Target } from 'lucide-react';
import { RepositoryProvider, useRepository } from './state/repository';
import { useTheme } from './state/theme';
import { PALETTES, usePalette } from './state/palette';
import { MISSIONS, getMission } from './content';
import type { Attempt, SkillProgress } from './db/schema';
import { Home } from './ui/screens/Home';
import { Missions } from './ui/screens/Missions';
// CodeMirror + sql.js-backed screens load on demand; the home/browse shell stays light.
const MissionLab = lazy(() =>
  import('./ui/screens/MissionLab').then((module) => ({ default: module.MissionLab })),
);
const ExploreLab = lazy(() =>
  import('./ui/screens/ExploreLab').then((module) => ({ default: module.ExploreLab })),
);
import { SkillMap } from './ui/screens/SkillMap';
import { MyWork } from './ui/screens/MyWork';
import { TooltipProvider } from './ui/components/tooltip';
import { StatusAnnouncer } from './ui/components/status-announcer';
import { cn } from './lib/cn';

export type View = 'home' | 'missions' | 'mission' | 'explore' | 'skills' | 'work';

const NAV: { view: View; label: string; icon: typeof BookOpen }[] = [
  { view: 'home', label: 'Beranda', icon: BookOpen },
  { view: 'missions', label: 'Misi', icon: Target },
  { view: 'explore', label: 'Explore', icon: Compass },
  { view: 'skills', label: 'Skill', icon: LayoutGrid },
  { view: 'work', label: 'Karya', icon: FolderOpen },
];

export type MissionStatus = 'none' | 'assisted' | 'independent';

export function missionStatus(attempts: Attempt[], missionId: string): MissionStatus {
  const passes = attempts.filter((a) => a.missionId === missionId && a.status === 'pass');
  if (passes.length === 0) return 'none';
  return passes.some((a) => a.hintsUsed === 0 && !a.solutionOpened) ? 'independent' : 'assisted';
}

export function App() {
  return (
    <RepositoryProvider>
      <TooltipProvider>
        <Shell />
      </TooltipProvider>
    </RepositoryProvider>
  );
}

function Shell() {
  const { repo, storageError } = useRepository();
  const theme = useTheme();
  const { palette, setPalette } = usePalette();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [view, setView] = useState<View>('home');
  const [missionId, setMissionId] = useState<string>('m01');
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [progress, setProgress] = useState<SkillProgress[]>([]);
  const [lastMissionId, setLastMissionId] = useState<string | null>(null);
  const [viaTransfer, setViaTransfer] = useState(false);

  const refresh = useCallback(async () => {
    if (!repo) return;
    const [nextAttempts, nextProgress, last] = await Promise.all([
      repo.listAllAttempts(),
      repo.listSkillProgress(),
      repo.getMeta<string>('lastMissionId'),
    ]);
    setAttempts(nextAttempts);
    setProgress(nextProgress);
    setLastMissionId(last ?? null);
  }, [repo]);

  useEffect(() => {
    void refresh();
  }, [refresh, view]);

  useEffect(() => {
    if (!paletteOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPaletteOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-palette-picker]')) setPaletteOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, [paletteOpen]);

  const openMission = useCallback(
    (id: string, options?: { viaTransfer?: boolean }) => {
      setMissionId(id);
      setViaTransfer(Boolean(options?.viaTransfer));
      setView('mission');
      void repo?.setMeta('lastMissionId', id);
      void repo?.logEvent('mission_opened', { missionId: id });
    },
    [repo],
  );

  const statuses = useMemo(() => {
    const map = new Map<string, MissionStatus>();
    for (const mission of MISSIONS) map.set(mission.id, missionStatus(attempts, mission.id));
    return map;
  }, [attempts]);

  const currentMission = getMission(missionId);
  const [navAnnouncement, setNavAnnouncement] = useState('');
  useEffect(() => {
    const label =
      view === 'home'
        ? 'Beranda'
        : view === 'missions'
          ? 'Daftar misi'
          : view === 'mission' && currentMission
            ? `Misi ${currentMission.order}: ${currentMission.title}`
            : view === 'explore'
              ? 'Explore Lab'
              : view === 'skills'
                ? 'Skill map'
                : 'My Work';
    setNavAnnouncement(`Membuka ${label}.`);
  }, [view, currentMission]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-paper text-ink">
      <StatusAnnouncer message={navAnnouncement} />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Lompat ke konten utama
      </a>

      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-paper/95 px-4">
        <button
          type="button"
          onClick={() => setView('home')}
          className="flex items-center gap-2 rounded-md px-1 py-1 text-left"
          aria-label="Ruang SQL, kembali ke beranda"
        >
          <span className="grid size-7 place-items-center rounded-sm bg-ink text-[12px] font-semibold text-paper">
            SQL
          </span>
          <span className="text-[15px] font-medium tracking-tight">Ruang SQL</span>
        </button>

        <span className="hidden text-muted sm:inline">/</span>
        <p className="hidden min-w-0 truncate text-[13px] text-ink-2 sm:block">
          {view === 'mission' && currentMission
            ? `${String(currentMission.order).padStart(2, '0')} · ${currentMission.title}`
            : view === 'explore'
              ? 'Explore Lab · toko-kecil@1'
              : view === 'skills'
                ? 'Skill map'
                : view === 'work'
                  ? 'My Work'
                  : view === 'missions'
                    ? 'Semua misi'
                    : 'Interactive Learning Lab'}
        </p>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-line px-2 py-1 text-[11px] text-muted md:flex">
            <span className="size-1.5 rounded-full bg-ok" aria-hidden />
            SQLite · lokal
          </span>
          <div className="relative" data-palette-picker>
            <button
              type="button"
              onClick={() => setPaletteOpen((open) => !open)}
              aria-label="Ganti warna aksen"
              aria-haspopup="dialog"
              aria-expanded={paletteOpen}
              className="grid size-9 place-items-center rounded-md border border-line text-ink-2 hover:bg-surface-2"
            >
              <Palette className="size-4" />
            </button>
            {paletteOpen && (
              <div
                role="dialog"
                aria-label="Pilih warna aksen"
                className="absolute right-0 top-11 z-50 w-64 rounded-lg border border-line bg-surface p-2 shadow-float"
              >
                <p className="label-caps px-2 pb-1 pt-0.5">Warna aksen</p>
                {PALETTES.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={palette === entry.id}
                    onClick={() => {
                      setPalette(entry.id);
                      setPaletteOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-surface-2"
                  >
                    <span
                      className="size-5 shrink-0 rounded-full border border-line"
                      style={{
                        background: theme.resolved === 'dark' ? entry.swatchDark : entry.swatch,
                      }}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{entry.label}</span>
                      <span className="block truncate text-[11px] text-muted">{entry.note}</span>
                    </span>
                    {palette === entry.id && <Check className="size-3.5 text-accent" aria-hidden />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={theme.toggle}
            className="grid size-9 place-items-center rounded-md border border-line text-ink-2 hover:bg-surface-2"
            aria-label={theme.resolved === 'dark' ? 'Gunakan mode terang' : 'Gunakan mode gelap'}
          >
            {theme.resolved === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </div>
      </header>

      {storageError && (
        <div role="status" className="border-b border-warn/40 bg-warn-soft px-4 py-1.5 text-[12px] text-warn">
          {storageError}
        </div>
      )}

      <div className="flex min-h-0 min-w-0 flex-1">
        <nav
          aria-label="Navigasi utama"
          className="hidden w-[176px] shrink-0 flex-col gap-1 border-r border-line p-2.5 md:flex"
        >
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = view === item.view || (view === 'mission' && item.view === 'missions');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => setView(item.view)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors',
                  active
                    ? 'bg-accent-soft font-medium text-accent'
                    : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {item.label}
              </button>
            );
          })}

          <div className="mt-auto rounded-lg border border-line bg-surface p-3">
            <p className="label-caps">Progres</p>
            <p className="mt-1 text-[13px] text-ink-2">
              <span className="num text-ink">{attempts.filter((a) => a.status === 'pass').length}</span>{' '}
              misi selesai
            </p>
            <p className="text-[12px] text-muted">
              <span className="num">{progress.length}</span> dari 18 skill pernah dilatih
            </p>
          </div>
        </nav>

        <main id="main" className="min-h-0 min-w-0 flex-1">
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-[13px] text-muted">
                Menyiapkan lab…
              </div>
            }
          >
          {view === 'home' && (
            <Home
              attempts={attempts}
              progress={progress}
              lastMissionId={lastMissionId}
              statuses={statuses}
              onStart={openMission}
              onBrowse={() => setView('missions')}
              onExplore={() => setView('explore')}
              onSkills={() => setView('skills')}
            />
          )}
          {view === 'missions' && (
            <Missions statuses={statuses} onOpen={openMission} />
          )}
          {view === 'mission' && (
            <MissionLab
              missionId={missionId}
              viaTransfer={viaTransfer}
              onOpenMission={openMission}
              onBack={() => setView('missions')}
              onProgress={refresh}
            />
          )}
          {view === 'explore' && <ExploreLab onProgress={refresh} />}
          {view === 'skills' && (
            <SkillMap
              progress={progress}
              statuses={statuses}
              onOpen={openMission}
            />
          )}
          {view === 'work' && <MyWork onProgress={refresh} />}
          </Suspense>
        </main>
      </div>

      <nav
        aria-label="Navigasi utama (seluler)"
        className="flex h-14 shrink-0 items-stretch justify-around border-t border-line bg-paper md:hidden"
      >
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = view === item.view || (view === 'mission' && item.view === 'missions');
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => setView(item.view)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-0.5 text-[10.5px]',
                active ? 'text-accent' : 'text-muted',
              )}
            >
              <Icon className="size-4" aria-hidden />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
