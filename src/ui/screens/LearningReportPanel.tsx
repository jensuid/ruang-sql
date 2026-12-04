import { useCallback, useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { SKILLS } from '../../content';
import { useRepository } from '../../state/repository';
import {
  buildLearningReport,
  reportToCsv,
  reportToJson,
  type LearningReport,
  type ReportMetric,
} from '../../lib/learningReport';
import { formatDuration, formatNumber } from '../../lib/format';
import { Badge } from '../components/badge';
import { Button } from '../components/button';
import { Card } from '../components/card';

function download(name: string, content: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function MetricCard({ metric }: { metric: ReportMetric }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-3">
      <p className="text-[11.5px] text-muted">{metric.label}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="num text-[20px] font-semibold text-ink">{metric.actual}</span>
        <span className="text-[11px] text-muted">target {metric.target}</span>
      </p>
      <Badge
        className="mt-1"
        tone={metric.status === 'met' ? 'ok' : metric.status === 'below' ? 'warn' : 'neutral'}
      >
        {metric.status === 'met' ? 'tercapai' : metric.status === 'below' ? 'di bawah target' : 'belum ada data'}
      </Badge>
    </div>
  );
}

function Funnel({ report }: { report: LearningReport }) {
  const steps = [
    { label: 'Dibuka', value: report.funnel.opened },
    { label: 'Dijalankan', value: report.funnel.ran },
    { label: 'Diperiksa', value: report.funnel.checked },
    { label: 'Lulus', value: report.funnel.passed },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {steps.map((step, index) => (
        <div key={step.label} className="rounded-md border border-line bg-surface-2 px-3 py-2">
          <p className="label-caps">{step.label}</p>
          <p className="num text-[18px] font-semibold">{formatNumber(step.value)}</p>
          {index < steps.length - 1 && (
            <span className="text-[10px] text-muted">misi unik</span>
          )}
        </div>
      ))}
    </div>
  );
}

function HintBars({ report }: { report: LearningReport }) {
  const rows = [
    { label: 'tanpa hint', value: report.hints.none },
    { label: '1 hint', value: report.hints.one },
    { label: '2 hint', value: report.hints.two },
    { label: '3+ hint', value: report.hints.threePlus },
  ];
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="space-y-1">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-2">
          <span className="w-20 shrink-0 text-[11px] text-muted">{row.label}</span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
            <span
              className="block h-full rounded-full bg-accent"
              style={{ width: `${(row.value / max) * 100}%` }}
            />
          </span>
          <span className="num w-6 text-right text-[11px] text-muted">{row.value}</span>
        </div>
      ))}
    </div>
  );
}

export function LearningReportPanel() {
  const { repo } = useRepository();
  const [report, setReport] = useState<LearningReport | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!repo) return;
    setBusy(true);
    try {
      const [attempts, events, skills] = await Promise.all([
        repo.listAllAttempts(),
        repo.listEvents(500),
        repo.listSkillProgress(),
      ]);
      setReport(
        buildLearningReport({
          attempts,
          events,
          skills,
          skillLabels: new Map(SKILLS.map((skill) => [skill.id, skill.label])),
        }),
      );
    } finally {
      setBusy(false);
    }
  }, [repo]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="mt-8">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-medium">Laporan belajar</h2>
          <p className="text-[11.5px] text-muted">
            Dihitung dari percobaan dan event di perangkat ini · tanpa teks SQL
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => void load()} disabled={busy}>
            <RefreshCw className="size-3.5" /> Muat ulang
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!report}
            onClick={() =>
              report &&
              download(
                `ruang-sql-laporan-${new Date().toISOString().slice(0, 10)}.json`,
                reportToJson(report),
                'application/json',
              )
            }
          >
            <Download className="size-3.5" /> JSON
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!report}
            onClick={() =>
              report &&
              download(
                `ruang-sql-laporan-${new Date().toISOString().slice(0, 10)}.csv`,
                reportToCsv(report),
                'text/csv;charset=utf-8;',
              )
            }
          >
            <Download className="size-3.5" /> CSV
          </Button>
        </div>
      </div>

      {!report ? (
        <Card className="p-4 text-[13px] text-muted">Memuat laporan…</Card>
      ) : (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {report.metrics.map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))}
          </div>

          <Card className="p-4">
            <p className="label-caps mb-2">Funnel misi</p>
            <Funnel report={report} />
          </Card>

          <div className="grid gap-3 md:grid-cols-3">
            <Card className="p-4">
              <p className="label-caps">Cara lulus</p>
              <p className="mt-1 text-[13px] text-ink-2">
                <span className="num text-[20px] font-semibold text-ink">
                  {Math.round(report.outcomes.independentRate * 100)}%
                </span>{' '}
                mandiri
              </p>
              <p className="text-[12px] text-muted">
                {report.outcomes.independent} mandiri · {report.outcomes.assisted} dengan bantuan ·{' '}
                {report.outcomes.solutionOpened} membuka solusi
              </p>
              <div className="mt-3">
                <p className="label-caps mb-1">Kedalaman hint</p>
                <HintBars report={report} />
              </div>
            </Card>

            <Card className="p-4">
              <p className="label-caps">Transfer</p>
              <p className="mt-1 text-[13px] text-ink-2">
                <span className="num text-[20px] font-semibold text-ink">
                  {report.transfer.rate === null
                    ? '—'
                    : `${Math.round(report.transfer.rate * 100)}%`}
                </span>{' '}
                variasi lulus
              </p>
              <p className="text-[12px] text-muted">
                {report.transfer.attempted} upaya · {report.transfer.passed} lulus
              </p>
            </Card>

            <Card className="p-4">
              <p className="label-caps">Waktu & keandalan</p>
              <p className="mt-1 text-[13px] text-ink-2">
                median lulus pertama{' '}
                <span className="num font-semibold text-ink">
                  {report.timing.medianFirstPassMs === null
                    ? '—'
                    : formatDuration(report.timing.medianFirstPassMs)}
                </span>
              </p>
              <p className="text-[12px] text-muted">
                {report.engagement.runs} run · {report.engagement.errors} error ·{' '}
                {Math.round(report.engagement.errorRate * 100)}% · {report.engagement.activeDays}{' '}
                hari aktif
              </p>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="border-b border-line px-4 py-2">
              <p className="label-caps">Per skill</p>
            </div>
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-[12px]">
                <thead className="sticky top-0 bg-surface-2 text-ink-2">
                  <tr>
                    <th className="px-3 py-1.5 text-left font-medium">Skill</th>
                    <th className="px-3 py-1.5 text-right font-medium">Percobaan</th>
                    <th className="px-3 py-1.5 text-right font-medium">Mandiri</th>
                    <th className="px-3 py-1.5 text-right font-medium">Dengan bantuan</th>
                    <th className="px-3 py-1.5 text-right font-medium">Keyakinan</th>
                  </tr>
                </thead>
                <tbody>
                  {report.skills.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-3 text-muted">
                        Belum ada skill yang dilatih.
                      </td>
                    </tr>
                  )}
                  {report.skills.map((skill) => (
                    <tr key={skill.skillId} className="border-t border-line">
                      <td className="px-3 py-1.5">{skill.label}</td>
                      <td className="px-3 py-1.5 text-right num">{skill.attempts}</td>
                      <td className="px-3 py-1.5 text-right num">{skill.independent}</td>
                      <td className="px-3 py-1.5 text-right num">{skill.assisted}</td>
                      <td className="px-3 py-1.5 text-right num">
                        {Math.round(skill.confidence * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </section>
  );
}
