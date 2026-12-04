import { Table2 } from 'lucide-react';
import type { SqlValue } from '../../runtime/protocol';
import { formatDuration, formatNumber, renderCell } from '../../lib/format';
import { Badge } from '../components/badge';
import { cn } from '../../lib/cn';

export interface ResultView {
  columns: string[];
  rows: SqlValue[][];
  rowCount: number;
  elapsedMs?: number;
  truncated?: { rows: boolean; bytes: boolean };
}

export function ResultMeta({ result }: { result: ResultView }) {
  const truncated = result.truncated?.rows || result.truncated?.bytes;
  return (
    <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
      <Badge tone="neutral">{formatNumber(result.rowCount)} baris</Badge>
      <Badge tone="neutral">{result.columns.length} kolom</Badge>
      {result.elapsedMs !== undefined && (
        <span className="num">{formatDuration(result.elapsedMs)}</span>
      )}
      {truncated && <Badge tone="warn">dipotong</Badge>}
    </div>
  );
}

/**
 * The result is its own surface: a captioned card with a raised header band,
 * so the table reads as a distinct area instead of a flat grid in the panel.
 */
export function ResultTable({
  result,
  emptyMessage = 'Belum ada hasil. Jalankan query untuk melihat datanya.',
  className,
}: {
  result: ResultView | null;
  emptyMessage?: string;
  className?: string;
}) {
  if (!result) {
    return (
      <div
        className={cn(
          'flex h-full items-center justify-center px-6 py-10 text-center text-[13px] text-muted',
          className,
        )}
      >
        {emptyMessage}
      </div>
    );
  }
  if (result.columns.length === 0) {
    return (
      <div className={cn('px-4 py-6 text-[13px] text-ink-2', className)}>
        Query berhasil dijalankan, tetapi tidak menghasilkan kolom. Untuk tugas perubahan data,
        hasilnya diperiksa dari isi tabel, bukan dari baris hasil.
      </div>
    );
  }
  const truncated = result.truncated?.rows || result.truncated?.bytes;
  return (
    <div className={cn('flex h-full min-h-0 flex-col p-2', className)}>
      <figure className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-line-2/80 bg-surface shadow-card">
        <figcaption className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line bg-surface-2 px-3 py-1.5">
          <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-2">
            <Table2 className="size-3.5 text-accent" aria-hidden />
            Tabel hasil
          </span>
          <span className="num shrink-0 text-[11px] text-muted">
            {formatNumber(result.rowCount)} baris · {result.columns.length} kolom
            {result.elapsedMs !== undefined ? ` · ${formatDuration(result.elapsedMs)}` : ''}
          </span>
        </figcaption>

        <div className="min-h-0 flex-1 overflow-auto">
          <table data-testid="result-table" className="w-full border-collapse text-[12.5px]">
            <thead className="sticky top-0 z-10">
              <tr className="bg-surface-3">
                <th className="w-10 border-b-2 border-line-2 px-2 py-1.5 text-right text-[11px] font-normal text-muted">
                  #
                </th>
                {result.columns.map((column) => (
                  <th
                    key={column}
                    className="border-b-2 border-line-2 px-2.5 py-1.5 text-left font-semibold text-ink"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="odd:bg-surface even:bg-surface-2/45 hover:bg-accent-soft/40">
                  <td className="border-b border-line/70 px-2 py-1 text-right text-[11px] text-muted num">
                    {rowIndex + 1}
                  </td>
                  {row.map((cell, cellIndex) => {
                    const rendered = renderCell(cell);
                    return (
                      <td
                        key={cellIndex}
                        className={cn(
                          'max-w-[28rem] truncate border-b border-line/70 px-2.5 py-1',
                          rendered.isNumeric && 'num text-right',
                          rendered.isNull && 'italic text-muted',
                        )}
                        title={rendered.text}
                      >
                        {rendered.text}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {result.rows.length === 0 && (
            <p className="px-4 py-4 text-[13px] text-muted">
              Query berjalan tanpa error, tetapi tidak ada baris yang cocok.
            </p>
          )}
        </div>

        {truncated && (
          <p className="shrink-0 border-t border-warn/30 bg-warn-soft px-3 py-1.5 text-[12px] text-warn">
            Hasil dipotong agar tetap ringan. Tambahkan LIMIT atau filter untuk melihat bagian
            tertentu.
          </p>
        )}
      </figure>
    </div>
  );
}
