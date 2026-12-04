import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, FileDown, Trash2 } from 'lucide-react';
import { useRepository } from '../../state/repository';
import type { QueryRun, SavedQuery } from '../../db/schema';
import { Badge } from '../components/badge';
import { Button } from '../components/button';
import { ConfirmDialog } from '../components/dialog';
import { Panel } from '../components/panel';
import { formatDuration, formatNumber } from '../../lib/format';

export function MyWork({ onProgress }: { onProgress: () => void }) {
  const { repo } = useRepository();
  const [queries, setQueries] = useState<SavedQuery[]>([]);
  const [runs, setRuns] = useState<QueryRun[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!repo) return;
    setQueries(await repo.listQueries());
    setRuns(await repo.listRuns());
  }, [repo]);

  useEffect(() => {
    void load();
  }, [load]);

  const deleteQuery = useCallback(
    async (id: string) => {
      await repo?.deleteQuery(id);
      await load();
      onProgress();
    },
    [load, onProgress, repo],
  );

  const resetProject = useCallback(async () => {
    await repo?.deleteProject('default');
    await repo?.ensureDefaultProject();
    setConfirmOpen(false);
    setFlash('Proyek lokal direset. Dataset kembali ke data awal.');
    await load();
    onProgress();
  }, [load, onProgress, repo]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
        <p className="label-caps mb-2">My Work</p>
        <h1 className="font-display text-[38px] leading-[1.05]">Karya dan riwayatmu</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-2">
          Semua ini tersimpan di browser ini saja. Menghapus data situs akan menghapusnya juga —
          tidak ada salinan di server.
        </p>
        {flash && (
          <p className="mt-3 inline-flex items-center gap-2 rounded-md border border-ok/30 bg-ok-soft px-3 py-1.5 text-[12.5px] text-ok">
            {flash}
          </p>
        )}

        <section className="mt-8">
          <div className="mb-2 flex items-end justify-between">
            <h2 className="text-[15px] font-medium">Query tersimpan</h2>
            <Badge tone="neutral">{formatNumber(queries.length)}</Badge>
          </div>
          {queries.length === 0 ? (
            <Panel>
              <p className="px-4 py-6 text-[13px] text-muted">
                Belum ada query tersimpan. Simpan satu dari Explore Lab.
              </p>
            </Panel>
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
              {queries.map((query) => (
                <li key={query.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-medium">{query.title}</p>
                    <pre className="mt-1 overflow-x-auto font-mono text-[11px] text-muted">
                      {query.sql}
                    </pre>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Hapus ${query.title}`}
                    onClick={() => void deleteQuery(query.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-8">
          <div className="mb-2 flex items-end justify-between">
            <h2 className="text-[15px] font-medium">Riwayat eksekusi</h2>
            <span className="text-[11.5px] text-muted">50 terakhir</span>
          </div>
          {runs.length === 0 ? (
            <Panel>
              <p className="px-4 py-6 text-[13px] text-muted">Belum ada query yang dijalankan.</p>
            </Panel>
          ) : (
            <div className="overflow-hidden rounded-lg border border-line">
              <table className="w-full text-[12px]">
                <thead className="bg-surface-2 text-ink-2">
                  <tr>
                    <th className="px-3 py-1.5 text-left font-medium">Query</th>
                    <th className="px-3 py-1.5 text-left font-medium">Status</th>
                    <th className="px-3 py-1.5 text-right font-medium">Baris</th>
                    <th className="px-3 py-1.5 text-right font-medium">Durasi</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => (
                    <tr key={run.id} className="border-t border-line">
                      <td className="max-w-[28rem] truncate px-3 py-1.5 font-mono text-[11px]">
                        {run.sql}
                      </td>
                      <td className="px-3 py-1.5">
                        <Badge tone={run.status === 'ok' ? 'ok' : run.status === 'timeout' ? 'warn' : 'err'}>
                          {run.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-1.5 text-right num">{formatNumber(run.rowsPreview)}</td>
                      <td className="px-3 py-1.5 text-right num">{formatDuration(run.durationMs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-8 rounded-lg border border-warn/40 bg-warn-soft p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
            <div>
              <p className="text-[13px] font-medium text-warn">Local-first</p>
              <p className="mt-1 text-[12.5px] text-ink-2">
                Hapus data browser berarti draft, progres, query, dan snapshot database ikut hilang.
                Reset proyek di bawah ini mengembalikan dataset dan menghapus query tersimpan.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => setConfirmOpen(true)}>
                  <Trash2 className="size-3.5" /> Reset proyek lokal
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFlash('Ekspor paket proyek tersedia pada tahap berikutnya (FR-26).');
                  }}
                >
                  <FileDown className="size-3.5" /> Ekspor proyek (P2)
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Reset proyek lokal?"
        description="Query tersimpan, riwayat eksekusi, dan snapshot database akan dihapus. Draft misi dan progres skill tetap ada."
        confirmLabel="Reset"
        destructive
        onOpenChange={setConfirmOpen}
        onConfirm={() => void resetProject()}
      />
    </div>
  );
}
