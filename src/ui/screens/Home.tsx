import { useMemo } from 'react';
import { ArrowRight, Compass, LayoutGrid, Sparkles, Target } from 'lucide-react';
import {
  MISSIONS,
  SHOP_DATASET_ID,
  SKILLS,
  getMission,
  missionSkills,
  missionsForDataset,
} from '../../content';
import { recommendMissions } from '../../content/recommend';
import type { Attempt, SkillProgress } from '../../db/schema';
import type { MissionStatus } from '../../App';
import { Badge } from '../components/badge';
import { Button } from '../components/button';
import { Card } from '../components/card';
import { formatNumber } from '../../lib/format';

export function Home({
  attempts,
  progress,
  lastMissionId,
  statuses,
  onStart,
  onBrowse,
  onExplore,
  onSkills,
}: {
  attempts: Attempt[];
  progress: SkillProgress[];
  lastMissionId: string | null;
  statuses: Map<string, MissionStatus>;
  onStart: (id: string) => void;
  onBrowse: () => void;
  onExplore: () => void;
  onSkills: () => void;
}) {
  const shopMissions = missionsForDataset(SHOP_DATASET_ID);
  const passed = shopMissions.filter((m) => statuses.get(m.id) !== 'none');
  const next = shopMissions.find((m) => statuses.get(m.id) === 'none') ?? shopMissions[0]!;
  const resume = lastMissionId ? getMission(lastMissionId) : undefined;
  const recommendations = useMemo(() => {
    if (progress.length === 0) return [];
    const passedShop = shopMissions.filter((mission) => statuses.get(mission.id) !== 'none').length;
    // Once the shop path is mostly done, offer the second dataset for transfer.
    const pool = passedShop / shopMissions.length >= 0.8 ? MISSIONS : shopMissions;
    return recommendMissions(pool, progress, statuses, 3);
  }, [progress, shopMissions, statuses]);
  const independent = attempts.filter(
    (a) => a.status === 'pass' && a.hintsUsed === 0 && !a.solutionOpened,
  ).length;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <p className="label-caps mb-3">Interactive Learning Lab</p>
        <h1 className="max-w-3xl font-display text-[42px] leading-[1.03] tracking-[-0.02em] sm:text-[56px]">
          Bawa pertanyaanmu. <span className="text-accent">Temukan jawabannya</span> dengan
          SQL.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-2">
          Belajar dengan menyelidiki data toko kecil: baca brief, uji dugaan, jalankan query, lalu
          periksa apakah temuanmu menjawab pertanyaannya.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button variant="primary" size="lg" onClick={() => onStart(resume?.id ?? next.id)}>
            {resume ? 'Lanjutkan misi terakhir' : 'Mulai investigasi 5 menit'}
            <ArrowRight className="size-4" aria-hidden />
          </Button>
          <Button variant="secondary" size="lg" onClick={onBrowse}>
            Lihat semua misi
          </Button>
          <span className="text-[12px] text-muted">
            Tanpa akun · berjalan di browser · datamu tidak diunggah
          </span>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <Card className="p-5">
            <p className="label-caps">Berikutnya</p>
            <h2 className="mt-1 font-display text-[26px] leading-tight">{next.title}</h2>
            <p className="mt-1 text-[13.5px] text-ink-2">{next.story}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {missionSkills(next).map((skill) => (
                <Badge key={skill.id} tone="accent">
                  {skill.label}
                </Badge>
              ))}
              <Badge tone="neutral">
                {next.phase} · misi {String(next.order).padStart(2, '0')}
              </Badge>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-[12px] text-muted">
                {passed.length} dari {shopMissions.length} misi sudah kamu temui
              </p>
              <Button variant="secondary" onClick={() => onStart(next.id)}>
                Buka misi
              </Button>
            </div>
          </Card>

          <div className="grid gap-4">
            <Card className="p-4">
              <p className="label-caps">Dataset aktif</p>
              <p className="mt-1 font-mono text-[13px]">toko-kecil@1</p>
              <p className="mt-1 text-[13px] text-ink-2">
                <span className="num text-ink">24</span> pelanggan ·{' '}
                <span className="num text-ink">48</span> pesanan · 2 tabel
              </p>
              <p className="mt-2 text-[12px] text-muted">
                Ada pelanggan tanpa pesanan, kota kosong, dan total yang seri — sengaja.
              </p>
            </Card>

            <Card className="p-4">
              <p className="label-caps">Dataset kedua</p>
              <p className="mt-1 font-medium">Perpustakaan kota</p>
              <p className="mt-0.5 text-[12.5px] text-ink-2">
                20 anggota · 15 buku · 60 peminjaman — skill yang sama, skema berbeda.
              </p>
              <Button variant="link" className="mt-1 h-auto px-0" onClick={onBrowse}>
                Lihat 6 misi perpustakaan
              </Button>
            </Card>

            <Card className="p-4">
              <p className="label-caps">Cara kerja</p>
              <ol className="mt-1 space-y-1 text-[13px] text-ink-2">
                <li>1. Baca satu pertanyaan yang jelas.</li>
                <li>2. Tulis query, jalankan, lihat hasilnya.</li>
                <li>3. Periksa temuanmu; hint hanya bila perlu.</li>
              </ol>
            </Card>
          </div>
        </div>

        {recommendations.length > 0 && (
          <section className="mt-4 rounded-lg border border-line bg-surface p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-accent" aria-hidden />
              <h2 className="text-[14px] font-medium">Disarankan berikutnya</h2>
              <span className="text-[11.5px] text-muted">dari skill yang belum stabil</span>
            </div>
            <ul className="mt-2 divide-y divide-line">
              {recommendations.map(({ mission, reason }) => (
                <li key={mission.id} className="flex flex-wrap items-center gap-3 py-2">
                  <span className="w-7 shrink-0 font-mono text-[12px] text-muted">
                    {String(mission.order).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium">{mission.title}</span>
                    <span className="block text-[11.5px] text-muted">{reason}</span>
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => onStart(mission.id)}>
                    Latih <ArrowRight className="size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Card className="p-4">
            <Target className="size-4 text-accent" aria-hidden />
            <p className="mt-2 text-[14px] font-medium">Misi, bukan bab</p>
            <p className="mt-1 text-[12.5px] text-muted">
              Tiap latihan dimulai dari pertanyaan bisnis, bukan daftar sintaks.
            </p>
            <Button variant="link" className="mt-2 h-auto px-0" onClick={onBrowse}>
              Lihat misi
            </Button>
          </Card>
          <Card className="p-4">
            <Compass className="size-4 text-info" aria-hidden />
            <p className="mt-2 text-[14px] font-medium">Explore tanpa benar/salah</p>
            <p className="mt-1 text-[12.5px] text-muted">
              Sandbox bebas dengan dataset yang sama, hasil bisa diekspor.
            </p>
            <Button variant="link" className="mt-2 h-auto px-0" onClick={onExplore}>
              Buka Explore
            </Button>
          </Card>
          <Card className="p-4">
            <LayoutGrid className="size-4 text-ok" aria-hidden />
            <p className="mt-2 text-[14px] font-medium">Progres sebagai kemampuan</p>
            <p className="mt-1 text-[12.5px] text-muted">
              <span className="num">{progress.length}</span> dari {SKILLS.length} skill pernah
              dilatih · <span className="num">{independent}</span> lulus mandiri.
            </p>
            <Button variant="link" className="mt-2 h-auto px-0" onClick={onSkills}>
              Lihat skill map
            </Button>
          </Card>
        </div>

        <p className="mt-10 text-[12px] text-muted">
          {formatNumber(attempts.length)} percobaan tercatat di perangkat ini. Tidak ada data yang
          dikirim keluar browser.
        </p>
      </div>
    </div>
  );
}