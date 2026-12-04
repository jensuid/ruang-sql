import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Eraser, FileUp, Play, RotateCcw, Save } from 'lucide-react';
import { DATASET_ORDER, datasetMeta, getDatasetFixtures } from '../../content';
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
import { SqlEditor, type SqlEditorHandle } from '../editor/SqlEditor';
import { downloadCsv } from '../../lib/csv';
import { MAX_CSV_BYTES, planImport, type ImportPlan } from '../../lib/csvImport';
import { formatDuration } from '../../lib/format';
import { cn } from '../../lib/cn';

export function ExploreLab({ onProgress }: { onProgress: () => void }) {
  const { repo } = useRepository();
  const [datasetId, setDatasetId] = useState(() => {
    const stored = localStorage.getItem('ui.dataset');
    return stored && DATASET_ORDER.includes(stored) ? stored : DATASET_ORDER[0]!;
  });
  const projectId = datasetId === DATASET_ORDER[0] ? 'default' : `default:${datasetId}`;
  const [seed, setSeed] = useState<Seed | null>(null);
  const { client, tables, status, error, refreshTables } = useSqlWorker(seed, datasetId);
  const [sql, setSql] = useState(
    () => `SELECT * FROM ${getDatasetFixtures(datasetId).tables[0]} LIMIT 10;`,
  );
  const [result, setResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<SqlError | null>(null);
  const [running, setRunning] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [savedFlash, setSavedFlash] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [tab, setTab] = useState<'schema' | 'saved'>('schema');
  const [saved, setSaved] = useState<{ id: string; title: string; sql: string }[]>([]);
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const editor = useRef<SqlEditorHandle | null>(null);
  const snapshotTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    localStorage.setItem('ui.dataset', datasetId);
    let cancelled = false;
    setSeed(null);
    setResult(null);
    setRunError(null);
    setSql(`SELECT * FROM ${getDatasetFixtures(datasetId).tables[0]} LIMIT 10;`);
    void (async () => {
      const project = await repo?.getProject(projectId);
      if (cancelled) return;
      setSeed(
        project?.snapshot
          ? { kind: 'bytes', bytes: project.snapshot }
          : { kind: 'sql', sql: getDatasetFixtures(datasetId).visible.seedSql },
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [datasetId, projectId, repo]);

  const refreshSaved = useCallback(async () => {
    if (!repo) return;
    setSaved(await repo.listQueries(projectId));
  }, [repo]);

  useEffect(() => {
    void refreshSaved();
  }, [refreshSaved, projectId]);

  const persistSnapshot = useCallback(async () => {
    if (!client || !repo) return;
    const bytes = await client.snapshot();
    await repo.saveSnapshot(bytes, projectId);
  }, [client, projectId, repo]);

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
        projectId,
        sql,
        datasetId,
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
  }, [client, datasetId, persistSnapshot, projectId, repo, running, sql]);

  const resetDatabase = useCallback(async () => {
    if (!client) return;
    await client.reset();
    await repo?.clearSnapshot(projectId);
    setResult(null);
    setRunError(null);
    setAnnouncement('Database Explore dikembalikan ke data awal.');
  }, [client, projectId, repo]);

  const saveQuery = useCallback(async () => {
    if (!repo || !title.trim()) return;
    await repo.saveQuery({
      projectId,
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
  }, [onProgress, projectId, refreshSaved, repo, sql, title]);

  const schema = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const table of tables) map[table.name] = table.columns.map((c) => c.name);
    return map;
  }, [tables]);

  const readFile = useCallback(async (file: File) => {
    setImportError(null);
    if (file.size > MAX_CSV_BYTES) {
      setImportError('Ukuran file melebihi 10 MB. Pecah file atau gunakan sebagian data.');
      return;
    }
    try {
      const text = await file.text();
      const table =
        file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[^\p{L}\p{N}_]+/gu, '_')
          .replace(/^_+|_+$/g, '') || 'impor';
      setPlan(planImport(text, { table }));
    } catch (err) {
      setPlan(null);
      setImportError(String(err instanceof Error ? err.message : err).replace('IMPORT: ', ''));
    }
  }, []);

  const runImport = useCallback(async () => {
    if (!client) {
      setImportError('Mesin SQL belum siap. Tunggu sebentar lalu coba lagi.');
      return;
    }
    if (!plan) return;
    setImportBusy(true);
    setImportError(null);
    try {
      const outcome = await client.run(plan.sql);
      if (outcome.error) {
        setImportError(outcome.error.message);
        return;
      }
      await persistSnapshot();
      await refreshTables();
      await repo?.logEvent('csv_imported', { rowCount: plan.rows.length });
      setAnnouncement(`Tabel ${plan.table} diimpor (${plan.rows.length} baris).`);
      setSavedFlash(`Tabel ${plan.table} diimpor.`);
      setPlan(null);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : String(err));
    } finally {
      setImportBusy(false);
    }
  }, [client, persistSnapshot, plan, refreshTables, repo]);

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
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="dataset" className="sr-only">
            Dataset
          </label>
          <select
            id="dataset"
            value={datasetId}
            onChange={(event) => setDatasetId(event.target.value)}
            className="h-8 rounded-md border border-control-line bg-surface px-2 text-[12.5px]"
          >
            {DATASET_ORDER.map((id) => (
              <option key={id} value={id}>
                {datasetMeta(id).label}
              </option>
            ))}
          </select>
          {savedFlash && <Badge tone="ok">{savedFlash}</Badge>}
          <Button variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>
            <FileUp className="size-3.5" /> Impor CSV
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv,text/plain"
            className="sr-only"
            aria-label="Pilih file CSV"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void readFile(file);
              event.target.value = '';
            }}
          />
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
            className="min-w-56 flex-1 rounded-sm border border-control-line bg-paper px-2 py-1 text-[13px]"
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

      {plan && (
        <section className="mx-4 mt-3 rounded-lg border border-line bg-surface p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="label-caps">Pratinjau impor</p>
              <p className="text-[13px] text-ink-2">
                <span className="font-mono">{plan.table}</span> · {plan.rows.length} baris ·{' '}
                {plan.header.length} kolom
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => void runImport()}
                disabled={importBusy || !client}
              >
                {importBusy ? 'Mengimpor…' : 'Impor tabel'}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setPlan(null)}>
                Batal
              </Button>
            </div>
          </div>
          <div className="mt-2 max-h-48 overflow-auto rounded-md border border-line">
            <table className="w-full text-[11.5px]">
              <thead className="sticky top-0 bg-surface-2">
                <tr>
                  <th className="px-2 py-1 text-left font-medium text-muted">kolom</th>
                  <th className="px-2 py-1 text-left font-medium text-muted">tipe</th>
                  {plan.rows.slice(0, 3).map((_, index) => (
                    <th key={index} className="px-2 py-1 text-left font-medium text-muted">
                      baris {index + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {plan.header.map((name, column) => (
                  <tr key={name} className="border-t border-line">
                    <td className="px-2 py-1 font-mono">{name}</td>
                    <td className="px-2 py-1 text-muted">{plan.types[column]}</td>
                    {plan.rows.slice(0, 3).map((row, index) => (
                      <td key={index} className="max-w-40 truncate px-2 py-1 font-mono">
                        {row[column] === '' ? 'NULL' : row[column]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {plan.warnings.length > 0 && (
            <ul className="mt-1.5 space-y-0.5">
              {plan.warnings.map((warning) => (
                <li key={warning} className="text-[11.5px] text-warn">
                  {warning}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-1 text-[11px] text-muted">
            Nilai kosong disimpan sebagai NULL. File tetap di perangkat ini.
          </p>
        </section>
      )}

      {importError && (
        <p role="alert" className="mx-4 mt-2 rounded-md border border-err/30 bg-err-soft px-3 py-1.5 text-[12px] text-err">
          Impor gagal: {importError}
        </p>
      )}

      <div className="grid min-h-0 flex-1 gap-2 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(260px,320px)]">
        <Panel className="min-h-0" bodyClassName="flex min-h-0 flex-col">
          <div className="flex shrink-0 items-center gap-2 border-b border-line px-2 py-1.5">
            <Button variant="primary" size="sm" onClick={() => void run()} disabled={!client || running}>
              <Play className="size-3.5" />
              {running ? 'Menjalankan…' : 'Jalankan'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Bersihkan editor SQL"
              title="Kosongkan editor"
              onClick={() => {
                setSql('');
                editor.current?.setValue('');
                editor.current?.focus();
              }}
            >
              <Eraser className="size-3.5" />
              <span className="hidden sm:inline">Bersihkan</span>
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
              ref={editor}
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
          title={datasetMeta(datasetId).label}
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
