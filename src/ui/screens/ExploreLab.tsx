import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Play, RotateCcw, Save } from 'lucide-react';
import { VISIBLE_SEED } from '../../content/datasets';
import { useRepository } from '../../state/repository';
import { useSqlWorker } from '../../state/useSqlWorker';
import type { RunResult, Seed, SqlError } from '../../runtime/protocol';
import { RuntimeError } from '../../runtime/client';
import { feedback } from '../../eval/feedback';
import { Badge } from '../components/badge';
import { Button } from '../components/button';
import { Panel } from '../components/panel';
import { StatusAnnouncer } from '../components/status-announcer';
import { SchemaExplorer } from '../data/SchemaExplorer';
import { ResultMeta, ResultTable } from '../data/ResultTable';
import { SqlEditor } from '../editor/SqlEditor';
import { downloadCsv } from '../../lib/csv';
import { formatDuration } from '../../lib/format';
import { cn } from '../../lib/cn';

export function ExploreLab({ onProgress }: { onProgress: () => void }) {
  const { repo } = useRepository();
  const [seed, setSeed] = useState<Seed | null>(null);
  const { client, tables, status, error } = useSqlWorker(seed);
  const [sql, setSql] = useState('SELECT * FROM pelanggan LIMIT 10;');
  const [result, setResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<SqlError | null>(null);
  const [running, setRunning] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [savedFlash, setSavedFlash] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [tab, setTab] = useState<'schema' | 'saved'>('schema');
  const [saved, setSaved] = useState<{ id: string; title: string; sql: string }[]>([]);
  const snapshotTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const project = await repo?.getProject();
      if (cancelled) return;
      setSeed(
        project?.snapshot ? { kind: 'bytes', bytes: project.snapshot } : { kind: 'sql', sql: VISIBLE_SEED },
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [repo]);

  const refreshSaved = useCallback(async () => {
    if (!repo) return;
    setSaved(await repo.listQueries());
  }, [repo]);

  useEffect(() => {
    void refreshSaved();
  }, [refreshSaved]);

  const persistSnapshot = useCallback(async () => {
    if (!client || !repo) return;
    const bytes = await client.snapshot();
    await repo.saveSnapshot(bytes);
  }, [client, repo]);

  const run = useCallback(async () => {
    if (!client || running) return;
    setRunning(true);
    setAnnouncement('Menjalankan query.');
    try {
      const outcome = await client.run(sql);
      setResult(outcome);
      setRunError(outcome.error ?? null);
      setAnnouncement(
        outcome.error
          ? `Query berhenti: ${outcome.error.message}`
          : `Query selesai dalam ${formatDuration(outcome.elapsedMs)}.`,
      );
      await repo?.recordRun({
        projectId: 'default',
        sql,
        datasetId: 'toko-kecil@1',
        status: outcome.error ? 'error' : 'ok',
        rowsPreview: outcome.statements.at(-1)?.rowCount ?? 0,
        durationMs: outcome.elapsedMs,
      });
      if (snapshotTimer.current) clearTimeout(snapshotTimer.current);
      snapshotTimer.current = setTimeout(() => void persistSnapshot(), 800);
    } catch (err) {
      const code = err instanceof RuntimeError ? err.code : 'WORKER_CRASH';
      setRunError({ code, message: err instanceof Error ? err.message : String(err), statementIndex: 0, fragment: '' });
    } finally {
      setRunning(false);
    }
  }, [client, persistSnapshot, repo, running, sql]);

  const resetDatabase = useCallback(async () => {
    if (!client) return;
    await client.reset();
    await repo?.clearSnapshot();
    setResult(null);
    setRunError(null);
    setAnnouncement('Database Explore dikembalikan ke data awal.');
  }, [client, repo]);

  const saveQuery = useCallback(async () => {
    if (!repo || !title.trim()) return;
    await repo.saveQuery({
      projectId: 'default',
      title: title.trim(),
      sql,
      notes: '',
    });
    await repo.logEvent('query_saved', {});
    setTitle('');
    setSaveOpen(false);
    setSavedFlash('Query tersimpan.');
    await refreshSaved();
    onProgress();
  }, [onProgress, refreshSaved, repo, sql, title]);

  const schema = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const table of tables) map[table.name] = table.columns.map((c) => c.name);
    return map;
  }, [tables]);

  const selected = result?.statements.at(-1) ?? null;
  const savedRecords = saved;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <StatusAnnouncer message={announcement} assertive={Boolean(runError)} />
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3 px-4 pt-4">
        <div>
          <p className="label-caps">Explore Lab</p>
          <h1 className="font-display text-[30px] leading-tight">Sandbox bebas</h1>
          <p className="text-[12.5px] text-muted">
            Tidak ada benar/salah. Database bertahan antar sesi selama kamu tidak me-reset-nya.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedFlash && <Badge tone="ok">{savedFlash}</Badge>}
          <Button variant="secondary" size="sm" onClick={() => setSaveOpen(true)}>
            <Save className="size-3.5" /> Simpan query
          </Button>
          <Button variant="secondary" size="sm" onClick={resetDatabase} disabled={!client}>
            <RotateCcw className="size-3.5" /> Reset database
          </Button>
        </div>
      </div>

      {saveOpen && (
        <form
          className="mx-4 mt-3 flex flex-wrap items-center gap-2 rounded-md border border-line bg-surface p-2"
          onSubmit={(event) => {
            event.preventDefault();
            void saveQuery();
          }}
        >
          <label htmlFor="query-title" className="text-[12px] text-ink-2">
            Nama query
          </label>
          <input
            id="query-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Pelanggan tanpa pesanan"
            className="min-w-56 flex-1 rounded-sm border border-line bg-paper px-2 py-1 text-[13px]"
            autoFocus
          />
          <Button type="submit" variant="primary" size="sm" disabled={!title.trim()}>
            Simpan
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setSaveOpen(false)}>
            Batal
          </Button>
        </form>
      )}

      <div className="grid min-h-0 flex-1 gap-2 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(260px,320px)]">
        <Panel className="min-h-0" bodyClassName="flex min-h-0 flex-col">
          <div className="flex shrink-0 items-center gap-2 border-b border-line px-2 py-1.5">
            <Button variant="primary" size="sm" onClick={() => void run()} disabled={!client || running}>
              <Play className="size-3.5" />
              {running ? 'Menjalankan…' : 'Jalankan'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!selected || selected.rows.length === 0}
              onClick={() =>
                selected &&
                downloadCsv(
                  selected.columns,
                  selected.rows,
                  `ruang-sql-${new Date().toISOString().slice(0, 10)}.csv`,
                )
              }
            >
              <Download className="size-3.5" /> Ekspor CSV
            </Button>
            <span className="ml-auto text-[11.5px] text-muted">
              {status === 'loading' ? 'Menyiapkan mesin…' : status === 'error' ? 'Mesin gagal mulai' : 'Siap'}
            </span>
          </div>
          <div className="min-h-[180px] flex-1 overflow-hidden">
            <SqlEditor
              value={sql}
              onChange={setSql}
              onRun={() => void run()}
              schema={schema}
              label="Editor SQL Explore Lab"
            />
          </div>
          <div className="flex shrink-0 items-center justify-between border-y border-line bg-surface-2/60 px-2 py-1">
            <span className="text-[11.5px] text-ink-2">Hasil</span>
            {selected && (
              <ResultMeta
                result={{
                  columns: selected.columns,
                  rows: selected.rows,
                  rowCount: selected.rowCount,
                  elapsedMs: result?.elapsedMs,
                  truncated: selected.truncated,
                }}
              />
            )}
          </div>
          <div className="min-h-[120px] flex-1 overflow-hidden">
            {runError && (
              <p className="border-b border-err/30 bg-err-soft px-3 py-2 text-[12px] text-err">
                {runError.message} — {feedback(runError.code as never).next}
              </p>
            )}
            <ResultTable
              result={
                selected
                  ? {
                      columns: selected.columns,
                      rows: selected.rows,
                      rowCount: selected.rowCount,
                      elapsedMs: result?.elapsedMs,
                      truncated: selected.truncated,
                    }
                  : null
              }
              emptyMessage="Tulis query bebas, lalu jalankan. Tidak ada penilaian di sini."
            />
          </div>
        </Panel>

        <Panel
          eyebrow="Dataset"
          title="toko-kecil@1"
          className="min-h-0"
          bodyClassName="overflow-auto"
          actions={
            <div className="flex gap-1">
              {(['schema', 'saved'] as const).map((value) => (
                <button
                  key={value}
                  onClick={() => setTab(value)}
                  className={cn(
                    'rounded-sm px-2 py-0.5 text-[11.5px]',
                    tab === value ? 'bg-accent-soft text-accent' : 'text-muted',
                  )}
                >
                  {value === 'schema' ? 'Schema' : `Tersimpan (${savedRecords.length})`}
                </button>
              ))}
            </div>
          }
        >
          {tab === 'schema' ? (
            <SchemaExplorer tables={tables} />
          ) : savedRecords.length === 0 ? (
            <p className="px-3 py-4 text-[13px] text-muted">Belum ada query tersimpan.</p>
          ) : (
            <ul className="divide-y divide-line">
              {savedRecords.map((query) => (
                <li key={query.id} className="px-3 py-2">
                  <button
                    type="button"
                    className="w-full text-left"
                    onClick={() => {
                      setSql(query.sql);
                      setAnnouncement(`Query "${query.title}" dimuat.`);
                    }}
                  >
                    <p className="text-[13px] font-medium">{query.title}</p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted">{query.sql}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      {error && (
        <p className="px-4 pb-3 text-[12px] text-err">{error}</p>
      )}
    </div>
  );
}
