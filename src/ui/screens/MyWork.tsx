import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, FileDown, FileUp, Trash2 } from 'lucide-react';
import { useRepository } from '../../state/repository';
import type { EventRecord, QueryRun, SavedQuery } from '../../db/schema';
import { Badge } from '../components/badge';
import { Button } from '../components/button';
import { ConfirmDialog } from '../components/dialog';
import { LearningReportPanel } from './LearningReportPanel';
import { Panel } from '../components/panel';
import { formatDuration, formatNumber } from '../../lib/format';
import {
  decodePackage,
  encodePackage,
  serialisePackage,
  snapshotBytes,
  type ProjectPackage,
} from '../../lib/projectPackage';

function datasetLabel(projectId: string): string {
  if (projectId === 'default') return 'Toko';
  if (projectId.includes('perpustakaan')) return 'Pustaka';
  return projectId;
}

const EVENT_LABEL: Record<string, string> = {
  mission_opened: 'Misi dibuka',
  schema_viewed: 'Schema dilihat',
  query_run: 'Query dijalankan',
  query_error: 'Query error',
  query_cancelled: 'Query dibatalkan',
  hint_opened: 'Hint dibuka',
  solution_opened: 'Solusi dibuka',
  answer_checked: 'Jawaban diperiksa',
  challenge_passed: 'Misi lulus',
  transfer_attempted: 'Variasi dicoba',
  transfer_passed: 'Variasi lulus',
  query_saved: 'Query disimpan',
  csv_imported: 'CSV diimpor',
  csv_exported: 'CSV diekspor',
  project_exported: 'Proyek diekspor',
  project_imported: 'Proyek diimpor',
  project_reset: 'Proyek direset',
};

export function MyWork({ onProgress }: { onProgress: () => void }) {
  const { repo } = useRepository();
  const [queries, setQueries] = useState<SavedQuery[]>([]);
  const [runs, setRuns] = useState<QueryRun[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [pending, setPending] = useState<ProjectPackage | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    if (!repo) return;
    setQueries(await repo.listAllQueries());
    setRuns(await repo.listAllRuns());
    setEvents((await repo.listEvents(12)).reverse());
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

  const exportProject = useCallback(async () => {
    if (!repo) return;
    const { project, queries } = await repo.exportProject();
    const pkg = encodePackage({
      name: project.name,
      importedTables: project.importedTables,
      snapshot: project.snapshot,
      queries: queries.map((query) => ({
        title: query.title,
        sql: query.sql,
        notes: query.notes,
      })),
    });
    const blob = new Blob([serialisePackage(pkg)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `ruang-sql-project-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    await repo.logEvent('project_exported', { rowCount: queries.length });
    setFlash(`Paket proyek diekspor (${queries.length} query).`);
  }, [repo]);

  const readPackageFile = useCallback(async (file: File) => {
    setImportError(null);
    try {
      const text = await file.text();
      setPending(decodePackage(text));
    } catch (error) {
      setPending(null);
      setImportError(error instanceof Error ? error.message : String(error));
    }
  }, []);

  const importProject = useCallback(async () => {
    if (!repo || !pending) return;
    try {
      await repo.restoreProject({
        snapshot: snapshotBytes(pending),
        importedTables: pending.project.importedTables,
        queries: pending.queries,
      });
      await repo.logEvent('project_imported', { rowCount: pending.queries.length });
      setFlash(
        `Paket dipulihkan: ${pending.queries.length} query dan database ${pending.snapshot ? 'dipulihkan' : 'kosong'}.`,
      );
      setPending(null);
      await load();
      onProgress();
    } catch (error) {
      setImportError(error instanceof Error ? error.message : String(error));
      setPending(null);
    }
  }, [load, onProgress, pending, repo]);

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

        <LearningReportPanel />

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
                    <p className="flex items-center gap-2 text-[13.5px] font-medium">
                      {query.title}
                      <Badge tone="neutral">{datasetLabel(query.projectId)}</Badge>
                    </p>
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
                    <th className="px-3 py-1.5 text-left font-medium">Dataset</th>
                    <th className="px-3 py-1.5 text-left font-medium">Query</th>
                    <th className="px-3 py-1.5 text-left font-medium">Status</th>
                    <th className="px-3 py-1.5 text-right font-medium">Baris</th>
                    <th className="px-3 py-1.5 text-right font-medium">Durasi</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => (
                    <tr key={run.id} className="border-t border-line">
                      <td className="px-3 py-1.5">
                        <Badge tone="neutral">{datasetLabel(run.projectId)}</Badge>
                      </td>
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

        <section className="mt-8">
          <div className="mb-2 flex items-end justify-between">
            <h2 className="text-[15px] font-medium">Aktivitas lokal</h2>
            <span className="text-[11.5px] text-muted">hanya nama event, tanpa isi query</span>
          </div>
          {events.length === 0 ? (
            <Panel>
              <p className="px-4 py-6 text-[13px] text-muted">Belum ada aktivitas tercatat.</p>
            </Panel>
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
              {events.map((event, index) => (
                <li key={`${event.at}-${index}`} className="flex items-center justify-between gap-3 px-4 py-1.5">
                  <span className="text-[12.5px] text-ink-2">{EVENT_LABEL[event.name] ?? event.name}</span>
                  <span className="num text-[11px] text-muted">
                    {new Date(event.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </li>
              ))}
            </ul>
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
                <Button variant="secondary" size="sm" onClick={() => void exportProject()}>
                  <FileDown className="size-3.5" /> Ekspor proyek
                </Button>
                <Button variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>
                  <FileUp className="size-3.5" /> Impor proyek
                </Button>
                <input
                  ref={fileInput}
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  aria-label="Pilih paket proyek (.json)"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void readPackageFile(file);
                    event.target.value = '';
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {importError && (
        <p role="alert" className="mx-5 mt-3 rounded-md border border-err/30 bg-err-soft px-3 py-1.5 text-[12px] text-err sm:mx-8">
          Impor gagal: {importError}
        </p>
      )}

      <ConfirmDialog
        open={pending !== null}
        title="Pulihkan paket proyek?"
        description="Snapshot database dan query tersimpan saat ini akan diganti dengan isi paket. Draft misi dan progres skill tidak berubah."
        confirmLabel="Pulihkan"
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        onConfirm={() => void importProject()}
      >
        {pending && (
          <dl className="mt-3 space-y-1 rounded-md border border-line bg-surface-2 px-3 py-2 text-[12px]">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Nama proyek</dt>
              <dd className="font-medium">{pending.project.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Query tersimpan</dt>
              <dd className="num">{pending.queries.length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Snapshot database</dt>
              <dd className="num">
                {pending.snapshot
                  ? `${Math.round((snapshotBytes(pending)?.byteLength ?? 0) / 1024)} KB`
                  : 'tidak ada'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Tabel impor</dt>
              <dd className="num">{pending.project.importedTables.length}</dd>
            </div>
          </dl>
        )}
      </ConfirmDialog>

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
