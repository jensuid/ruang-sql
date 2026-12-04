import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCheck,
  Database,
  Eraser,
  Lightbulb,
  Play,
  RotateCcw,
  SquareTerminal,
} from 'lucide-react';
import {
  SHOP_DATASET_ID,
  datasetMeta,
  getDatasetFixtures,
  getMission,
  missionSkills,
  nextMission,
  previousMission,
} from '../../content';
import { fixtureSeed } from '../../content/fixtures';
import { useRepository } from '../../state/repository';
import { useSqlWorker } from '../../state/useSqlWorker';
import { createDraftAutosaver } from '../../db/repositories';
import { RuntimeError } from '../../runtime/client';
import type { CheckResult, CheckSpec, RunResult, Seed, SqlError } from '../../runtime/protocol';
import { feedback, PASS_COPY } from '../../eval/feedback';
import { Badge } from '../components/badge';
import { Button } from '../components/button';
import { Panel } from '../components/panel';
import { StatusAnnouncer } from '../components/status-announcer';
import { SchemaExplorer } from '../data/SchemaExplorer';
import { ResultMeta, ResultTable } from '../data/ResultTable';
import { SqlEditor, type SqlEditorHandle } from '../editor/SqlEditor';
import { ResizeHandle } from '../layout/ResizeHandle';
import { cn } from '../../lib/cn';
import { formatDuration } from '../../lib/format';

type MobileTab = 'data' | 'sql' | 'coach';

const DEFAULT_LEFT = 280;
const DEFAULT_RIGHT = 320;
const DEFAULT_SPLIT = 46;

function storedSize(key: string, fallback: number, min: number, max: number): number {
  const raw = Number(localStorage.getItem(key));
  return Number.isFinite(raw) && raw > 0 ? Math.min(max, Math.max(min, raw)) : fallback;
}

export function MissionLab({
  missionId,
  viaTransfer,
  onOpenMission,
  onBack,
  onProgress,
}: {
  missionId: string;
  viaTransfer: boolean;
  onOpenMission: (id: string, options?: { viaTransfer?: boolean }) => void;
  onBack: () => void;
  onProgress: () => void;
}) {
  const mission = getMission(missionId);
  const { repo } = useRepository();
  const datasetId = mission?.datasetId ?? SHOP_DATASET_ID;
  const seed = useMemo<Seed>(
    () => ({ kind: 'sql', sql: getDatasetFixtures(datasetId).visible.seedSql }),
    [datasetId],
  );
  const { client, tables, status: workerStatus, error: workerError } = useSqlWorker(seed, datasetId);

  const [sql, setSql] = useState('');
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [running, setRunning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<SqlError | null>(null);
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [hintsOpened, setHintsOpened] = useState(0);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [passedHere, setPassedHere] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [mobileTab, setMobileTab] = useState<MobileTab>('sql');
  const [leftWidth, setLeftWidth] = useState(() =>
    storedSize('ui.leftW', DEFAULT_LEFT, 224, 420),
  );
  const [rightWidth, setRightWidth] = useState(() =>
    storedSize('ui.rightW', DEFAULT_RIGHT, 288, 440),
  );
  const [editorSplit, setEditorSplit] = useState(() =>
    storedSize('ui.editorSplit', DEFAULT_SPLIT, 20, 78),
  );
  const [panelTab, setPanelTab] = useState<'brief' | 'data'>('brief');
  const [prediction, setPrediction] = useState<string | null>(null);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const transferLogged = useRef(false);

  const editor = useRef<SqlEditorHandle | null>(null);
  const autosaver = useRef<ReturnType<typeof createDraftAutosaver> | null>(null);

  useEffect(() => {
    if (!repo) return;
    autosaver.current = createDraftAutosaver(repo, 400);
    return () => {
      void autosaver.current?.flush();
    };
  }, [repo]);

  // Reset per mission.
  useEffect(() => {
    setDraftLoaded(false);
    setResult(null);
    setRunError(null);
    setCheck(null);
    setHintsOpened(0);
    setSolutionOpen(false);
    setPassedHere(false);
    setPrediction(null);
    setQuizChoice(null);
    transferLogged.current = false;
    setSql('');
    if (repo) {
      void repo.getDraft(missionId).then((draft) => {
        if (draft) setSql(draft.sql);
        setDraftLoaded(true);
      });
    } else {
      setDraftLoaded(true);
    }
  }, [missionId, repo]);

  useEffect(() => {
    if (!draftLoaded || !autosaver.current) return;
    autosaver.current.save(missionId, sql);
  }, [sql, missionId, draftLoaded]);

  useEffect(() => {
    localStorage.setItem('ui.leftW', String(leftWidth));
  }, [leftWidth]);
  useEffect(() => {
    localStorage.setItem('ui.rightW', String(rightWidth));
  }, [rightWidth]);
  useEffect(() => {
    localStorage.setItem('ui.editorSplit', String(editorSplit));
  }, [editorSplit]);

  const schema = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const table of tables) map[table.name] = table.columns.map((c) => c.name);
    return map;
  }, [tables]);

  const spec = useMemo<CheckSpec | null>(() => {
    if (!mission) return null;
    const ids = [mission.eval.fixtures.visible, ...mission.eval.fixtures.hidden];
    return {
      ...mission.eval,
      fixtures: ids.map((id) => ({ id, seedSql: fixtureSeed(mission.datasetId, id) })),
    };
  }, [mission]);

  const announce = useCallback((message: string) => {
    setAnnouncement('');
    setAnnouncement(message);
  }, []);

  const runQuery = useCallback(async () => {
    if (!client) {
      announce('Mesin SQL masih disiapkan. Coba lagi sebentar.');
      return;
    }
    if (running) return;
    setRunning(true);
    announce('Menjalankan query.');
    try {
      const outcome = await client.run(sql);
      setResult(outcome);
      if (outcome.error) {
        setRunError(outcome.error);
        announce(`Query berhenti: ${outcome.error.message}`);
        await repo?.logEvent('query_error', {
          missionId,
          durationMs: outcome.elapsedMs,
          ok: false,
        });
      } else {
        setRunError(null);
        announce(`Query selesai dalam ${formatDuration(outcome.elapsedMs)}.`);
        await repo?.logEvent('query_run', {
          missionId,
          durationMs: outcome.elapsedMs,
          rowCount: outcome.statements.at(-1)?.rowCount ?? 0,
          ok: true,
        });
      }
    } catch (error) {
      const code = error instanceof RuntimeError ? error.code : 'WORKER_CRASH';
      setRunError({
        code,
        message: error instanceof Error ? error.message : String(error),
        statementIndex: 0,
        fragment: '',
      });
      announce('Query dihentikan.');
      await repo?.logEvent('query_cancelled', { missionId });
    } finally {
      setRunning(false);
    }
  }, [announce, client, missionId, repo, running, sql]);

  const checkAnswer = useCallback(async () => {
    if (!client || !spec || !mission || checking) return;
    setChecking(true);
    announce('Memeriksa jawaban.');
    try {
      const outcome = await client.check(sql, spec);
      setCheck(outcome);
      const attemptStatus =
        outcome.verdict === 'pass' ? 'pass' : outcome.verdict === 'error' ? 'error' : 'fail';
      await repo?.recordAttempt({
        missionId,
        sql,
        status: attemptStatus,
        hintsUsed: hintsOpened,
        solutionOpened: solutionOpen,
        durationMs: outcome.elapsedMs,
        resultSummary: outcome.diagnosis?.code ?? 'PASS',
      });
      await repo?.logEvent('answer_checked', {
        missionId,
        layer: outcome.diagnosis?.code,
        ok: outcome.verdict === 'pass',
      });

      if (outcome.verdict === 'pass') {
        if (viaTransfer && !transferLogged.current) {
          transferLogged.current = true;
          await repo?.logEvent('transfer_passed', { missionId });
        }
        if (!passedHere) {
          const assisted = hintsOpened > 0 || solutionOpen;
          await repo?.recordOutcome(mission.skillIds, assisted ? 'assisted' : 'independent');
          await repo?.logEvent('challenge_passed', {
            missionId,
            skillIds: mission.skillIds,
            ok: !assisted,
          });
          setPassedHere(true);
        }
        announce('Temuanmu cocok dengan pertanyaan misi.');
        onProgress();
      } else if (outcome.verdict === 'error') {
        announce('Query belum bisa dijalankan.');
      } else {
        const copy = feedback(outcome.diagnosis?.code ?? 'SQL_SYNTAX');
        announce(`Belum cocok. ${copy.title}.`);
      }
    } catch (error) {
      announce('Pemeriksaan gagal. Coba lagi.');
      setCheck(null);
    } finally {
      setChecking(false);
    }
  }, [
    announce,
    checking,
    viaTransfer,
    client,
    hintsOpened,
    mission,
    missionId,
    onProgress,
    passedHere,
    repo,
    solutionOpen,
    spec,
    sql,
  ]);

  const clearEditor = useCallback(() => {
    setSql('');
    editor.current?.setValue('');
    editor.current?.focus();
    autosaver.current?.save(missionId, '');
    announce('Editor dibersihkan.');
  }, [announce, missionId]);

  const resetSandbox = useCallback(async () => {
    if (!client) return;
    await client.reset();
    setResult(null);
    setRunError(null);
    setCheck(null);
    announce('Sandbox dikembalikan ke data awal.');
    await repo?.logEvent('project_reset', { missionId });
  }, [announce, client, missionId, repo]);

  if (!mission) {
    return (
      <div className="p-8">
        <p className="text-ink-2">Misi tidak ditemukan.</p>
        <Button className="mt-3" onClick={onBack}>
          Kembali ke daftar misi
        </Button>
      </div>
    );
  }

  const coordinator = check ? (check.verdict === 'pass' ? PASS_COPY : feedback(check.diagnosis?.code ?? 'SQL_SYNTAX', check.diagnosis?.params)) : null;
  const lastStatement = result?.statements.at(-1);
  const canCheck = Boolean(client) && !running && !checking;

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      <StatusAnnouncer message={announcement} assertive={Boolean(runError)} />

      <div className="flex shrink-0 items-start gap-3 px-3 pt-3">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Kembali ke daftar misi">
          <ArrowLeft className="size-4" />
        </Button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[12px] text-muted">
              MISI {String(mission.order).padStart(2, '0')}
            </span>
            <Badge tone="neutral">{mission.phase}</Badge>
            <Badge tone="info">{datasetMeta(mission.datasetId).label}</Badge>
            {missionSkills(mission).map((skill) => (
              <Badge key={skill.id} tone="accent">
                {skill.label}
              </Badge>
            ))}
          </div>
          <h1 className="mt-0.5 min-w-0 font-display text-[24px] leading-tight break-words">{mission.title}</h1>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <Button
            variant="secondary"
            size="sm"
            onClick={resetSandbox}
            disabled={!client}
            aria-label="Reset sandbox ke data awal"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>
      </div>

      <div className="flex shrink-0 gap-1 px-3 pt-2 lg:hidden" role="tablist" aria-label="Panel misi">
        {(['data', 'sql', 'coach'] as const).map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={mobileTab === tab}
            onClick={() => setMobileTab(tab)}
            className={cn(
              'rounded-md px-3 py-1.5 text-[12.5px] font-medium',
              mobileTab === tab ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-surface-2',
            )}
          >
            {tab === 'data' ? 'Data' : tab === 'sql' ? 'SQL' : 'Coach'}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 p-2">
        {/* left: mission & data */}
        <div
          style={{ '--left-pane': `${leftWidth}px` } as CSSProperties}
          className={cn(
            'min-h-0 w-full shrink-0 flex-col gap-2 pr-2 lg:w-[var(--left-pane)]',
            mobileTab === 'data' ? 'flex' : 'hidden lg:flex',
          )}
        >
          <Panel
            eyebrow="Brief"
            title="Apa yang dicari?"
            className="shrink-0"
            bodyClassName="overflow-visible"
            actions={
              <div className="flex gap-1">
                {(['brief', 'data'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setPanelTab(tab)}
                    className={cn(
                      'rounded-sm px-2 py-0.5 text-[11.5px]',
                      panelTab === tab ? 'bg-accent-soft text-accent' : 'text-muted',
                    )}
                  >
                    {tab === 'brief' ? 'Brief' : 'Data'}
                  </button>
                ))}
              </div>
            }
          >
            {panelTab === 'brief' ? (
              <div className="px-3 py-3">
                <p className="text-[13px] leading-relaxed text-ink-2">{mission.story}</p>
                <p className="mt-3 text-[14px] font-medium leading-snug">{mission.question}</p>
                <ul className="mt-3 space-y-1">
                  {mission.challenge.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-2 text-[12.5px] text-ink-2">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden />
                      {bullet}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 rounded-md bg-surface-2 px-2.5 py-2 text-[12px] text-ink-2">
                  <span className="font-medium">Dataset:</span> {mission.datasetId} · tabel
                  pelanggan, pesanan
                </p>
              </div>
            ) : (
              <SchemaExplorer tables={tables} />
            )}
          </Panel>
        </div>

        <ResizeHandle
          orientation="vertical"
          value={leftWidth}
          min={224}
          max={420}
          defaultValue={DEFAULT_LEFT}
          onChange={setLeftWidth}
          label="Lebar panel data"
        />

        {/* centre: editor + results */}
        <div
          className={cn(
            'min-h-0 min-w-0 flex-1 flex-col gap-2',
            mobileTab === 'sql' ? 'flex' : 'hidden lg:flex',
          )}
        >
          <Panel className="min-h-0 flex-1" bodyClassName="flex min-h-0 flex-col">
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-2 py-1.5">
              <Button
                variant="primary"
                size="sm"
                onClick={() => void runQuery()}
                disabled={!client || running}
              >
                <Play className="size-3.5" />
                {running ? 'Menjalankan…' : 'Jalankan'}
                <kbd className="ml-1 hidden rounded-sm border border-white/25 px-1 text-[10px] opacity-80 sm:inline">
                  ⌘⏎
                </kbd>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void checkAnswer()}
                disabled={!canCheck}
              >
                <CheckCheck className="size-3.5" />
                {checking ? 'Memeriksa…' : 'Periksa'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearEditor}
                aria-label="Bersihkan editor SQL"
                title="Kosongkan editor dan draft misi"
              >
                <Eraser className="size-3.5" />
                <span className="hidden sm:inline">Bersihkan</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetSandbox}
                disabled={!client}
                className="sm:hidden"
                aria-label="Reset sandbox ke data awal"
              >
                <RotateCcw className="size-3.5" />
              </Button>
              <span className="ml-auto text-[11.5px] text-muted">
                {workerStatus === 'loading'
                  ? 'Menyiapkan mesin SQL…'
                  : workerStatus === 'error'
                    ? 'Mesin SQL gagal dimulai'
                    : `${tables.length} tabel siap`}
              </span>
            </div>

            <div
              className="min-h-[120px] overflow-hidden"
              style={{ flex: `0 0 ${editorSplit}%` }}
            >
              <SqlEditor
                ref={editor}
                value={sql}
                onChange={setSql}
                onRun={() => void runQuery()}
                onCheck={() => void checkAnswer()}
                schema={schema}
                label={`Editor SQL misi ${mission.order}`}
              />
            </div>

            <ResizeHandle
              orientation="horizontal"
              value={editorSplit}
              min={20}
              max={78}
              defaultValue={DEFAULT_SPLIT}
              onChange={setEditorSplit}
              label="Tinggi editor SQL"
              className="mx-1"
            />

            <div className="flex shrink-0 items-center justify-between gap-2 border-y border-line bg-surface-2/60 px-2 py-1">
              <div className="flex items-center gap-2 text-[11.5px] text-ink-2">
                <SquareTerminal className="size-3.5 text-muted" aria-hidden />
                Hasil
              </div>
              {result && (
                <ResultMeta
                  result={{
                    columns: lastStatement?.columns ?? [],
                    rows: lastStatement?.rows ?? [],
                    rowCount: lastStatement?.rowCount ?? 0,
                    elapsedMs: result.elapsedMs,
                    truncated: lastStatement?.truncated,
                  }}
                />
              )}
            </div>
            <div className="min-h-[140px] flex-1 overflow-hidden">
              {runError && (
                <div className="border-b border-err/30 bg-err-soft px-3 py-2">
                  <p className="text-[12.5px] font-medium text-err">{runError.message}</p>
                  {runError.fragment && (
                    <pre className="mt-1 overflow-x-auto rounded-sm bg-surface/60 p-1.5 font-mono text-[11px] text-ink-2">
                      {runError.fragment}
                    </pre>
                  )}
                  <p className="mt-1 text-[11.5px] text-err/90">
                    {feedback(runError.code as never).next}
                  </p>
                </div>
              )}
              <ResultTable
                result={
                  lastStatement
                    ? {
                        columns: lastStatement.columns,
                        rows: lastStatement.rows,
                        rowCount: lastStatement.rowCount,
                        elapsedMs: result?.elapsedMs,
                        truncated: lastStatement.truncated,
                      }
                    : null
                }
              />
            </div>
          </Panel>
          {workerError && (
            <p className="rounded-md border border-err/30 bg-err-soft px-3 py-2 text-[12px] text-err">
              {workerError}
            </p>
          )}
        </div>

        <ResizeHandle
          orientation="vertical"
          value={rightWidth}
          min={288}
          max={440}
          defaultValue={DEFAULT_RIGHT}
          onChange={setRightWidth}
          invert={-1}
          label="Lebar panel coach"
        />

        {/* right: coach */}
        <div
          style={{ '--right-pane': `${rightWidth}px` } as CSSProperties}
          className={cn(
            'min-h-0 w-full shrink-0 flex-col gap-2 lg:w-[var(--right-pane)]',
            mobileTab === 'coach' ? 'flex' : 'hidden lg:flex',
          )}
        >
          <Panel eyebrow="Coach" title="Konsep & bantuan" className="min-h-0 flex-1">
            <div className="min-w-0 space-y-4 px-3 py-3">
              {mission.prediction && !result && (
                <section className="rounded-md border border-info/30 bg-info-soft px-2.5 py-2">
                  <p className="label-caps text-info">Sebelum menjalankan</p>
                  <p className="mt-1 text-[12.5px] text-ink-2">{mission.prediction.prompt}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {mission.prediction.options.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => {
                          setPrediction(option);
                          void repo?.logEvent('mission_opened', {
                            missionId,
                            hintLevel: 0,
                            ok: option === mission.prediction?.answer,
                          });
                        }}
                        className={
                          'rounded-full border px-2 py-0.5 text-[11.5px] ' +
                          (prediction === option
                            ? 'border-info/50 bg-surface text-info'
                            : 'border-line text-ink-2 hover:bg-surface')
                        }
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {prediction && result && (
                <p className="rounded-md border border-line bg-surface-2 px-2.5 py-1.5 text-[12px] text-ink-2">
                  Dugaanmu: <span className="font-medium">{prediction}</span>. Bandingkan dengan
                  hasil yang terlihat.
                </p>
              )}

              <section>
                <p className="label-caps">Konsep</p>
                <p className="mt-1 break-words text-[12.5px] leading-relaxed text-ink-2">
                  {mission.concept.body}
                </p>
                <pre className="mt-2 whitespace-pre-wrap break-words rounded-md bg-surface-3 px-2.5 py-2 font-mono text-[11.5px] text-ink-2">
                  {mission.concept.exampleSql}
                </pre>
                <p className="mt-2 break-words rounded-md border border-warn/30 bg-warn-soft px-2.5 py-1.5 text-[12px] text-warn">
                  <span className="font-medium">Pitfall: </span>
                  {mission.concept.pitfall}
                </p>
              </section>

              <section>
                <p className="label-caps">Hint bertahap</p>
                <div className="mt-1 space-y-1.5">
                  {mission.hints.map((hint, index) => {
                    const level = index + 1;
                    const opened = hintsOpened >= level;
                    const available = level === hintsOpened + 1;
                    return opened ? (
                      <p
                        key={level}
                        className="rounded-md border border-accent/25 bg-accent-soft px-2.5 py-1.5 text-[12px] text-ink-2"
                      >
                        <span className="font-medium text-accent">Hint {level}. </span>
                        {hint}
                      </p>
                    ) : (
                      <Button
                        key={level}
                        variant="ghost"
                        size="sm"
                        disabled={!available}
                        className="w-full justify-start border border-dashed border-line-2 text-[12px]"
                        onClick={() => {
                          setHintsOpened(level);
                          announce(`Hint ${level} dibuka.`);
                          void repo?.logEvent('hint_opened', { missionId, hintLevel: level });
                        }}
                      >
                        <Lightbulb className="size-3.5" />
                        {available ? `Buka hint ${level}` : `Hint ${level} terkunci`}
                      </Button>
                    );
                  })}
                </div>
              </section>

              {coordinator && (
                <section
                  className={cn(
                    'rounded-md border px-3 py-2',
                    coordinator.tone === 'ok'
                      ? 'border-ok/30 bg-ok-soft'
                      : coordinator.tone === 'err'
                        ? 'border-err/30 bg-err-soft'
                        : 'border-warn/30 bg-warn-soft',
                  )}
                  aria-live="polite"
                >
                  <p className="text-[13px] font-medium">{coordinator.title}</p>
                  <p className="mt-0.5 text-[12px] text-ink-2">{coordinator.body}</p>
                  <p className="mt-1 text-[12px] text-ink-2">
                    <span className="font-medium">Langkah: </span>
                    {coordinator.next}
                  </p>
                </section>
              )}

              <section>
                <div className="flex items-center justify-between gap-2">
                  <p className="label-caps">Solusi & pembahasan</p>
                  {solutionOpen && <Badge tone="warn">dengan solusi</Badge>}
                </div>
                {solutionOpen ? (
                  <div className="mt-1 space-y-2">
                    <pre className="whitespace-pre-wrap break-words rounded-md bg-surface-3 px-2.5 py-2 font-mono text-[11.5px] text-ink-2">
                      {mission.solutionSql}
                    </pre>
                    <p className="text-[12.5px] leading-relaxed text-ink-2">{mission.debrief}</p>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-1 w-full justify-start border border-dashed border-line-2 text-[12px]"
                    onClick={() => {
                      setSolutionOpen(true);
                      announce('Solusi dibuka. Status kelulusan akan dicatat sebagai dengan bantuan.');
                      void repo?.logEvent('solution_opened', { missionId });
                    }}
                  >
                    Buka solusi dan alasannya
                  </Button>
                )}
              </section>

              {mission.quiz && (
                <section className="rounded-md border border-line bg-surface-2 px-2.5 py-2">
                  <p className="label-caps">Cek konsep</p>
                  <p className="mt-1 text-[12.5px] text-ink-2">{mission.quiz.question}</p>
                  <div className="mt-1.5 space-y-1">
                    {mission.quiz.options.map((option, index) => {
                      const revealed = quizChoice !== null;
                      const isChoice = quizChoice === index;
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={revealed}
                          onClick={() => setQuizChoice(index)}
                          className={
                            'block w-full rounded-md border px-2 py-1 text-left text-[12px] ' +
                            (revealed && index === mission.quiz!.correct
                              ? 'border-ok/40 bg-ok-soft text-ink'
                              : revealed && isChoice
                                ? 'border-warn/40 bg-warn-soft text-ink'
                                : 'border-line bg-surface text-ink-2 hover:bg-surface-3')
                          }
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {quizChoice !== null && (
                    <p className="mt-1.5 text-[12px] text-ink-2">
                      {quizChoice === mission.quiz.correct ? 'Tepat. ' : 'Belum tepat. '}
                      {mission.quiz.explain}
                    </p>
                  )}
                </section>
              )}

              {check?.verdict === 'pass' && (
                <section className="rounded-md border border-line bg-surface-2 px-2.5 py-2">
                  <p className="label-caps">Transfer</p>
                  <p className="mt-1 text-[12.5px] text-ink-2">{mission.transfer.prompt}</p>
                  {mission.transfer.missionId && (
                    <Button
                      variant="link"
                      className="mt-1 h-auto px-0 text-[12px]"
                      onClick={() => {
                        void repo?.logEvent('transfer_attempted', {
                          missionId: mission.transfer.missionId,
                        });
                        onOpenMission(mission.transfer.missionId!, { viaTransfer: true });
                      }}
                    >
                      Buka variasi ini <ArrowRight className="size-3" />
                    </Button>
                  )}
                </section>
              )}
            </div>
          </Panel>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line bg-paper px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <Database className="size-3.5 text-muted" aria-hidden />
          <span className="text-[11.5px] text-muted">
            {check?.verdict === 'pass'
              ? 'Temuanmu cocok · coba variasi lain'
              : hintsOpened > 0
                ? `${hintsOpened} hint dibuka`
                : 'Belum ada bantuan'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {previousMission(mission.id) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenMission(previousMission(mission.id)!.id)}
            >
              <ArrowLeft className="size-3.5" /> Sebelumnya
            </Button>
          )}
          {nextMission(mission.id) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenMission(nextMission(mission.id)!.id)}
            >
              Berikutnya <ArrowRight className="size-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
