import { useState } from 'react';
import { ChevronRight, KeyRound, Link2, Table2 } from 'lucide-react';
import type { TableInfo } from '../../runtime/protocol';
import { renderCell } from '../../lib/format';
import { Badge } from '../components/badge';
import { cn } from '../../lib/cn';

export function SchemaExplorer({ tables }: { tables: TableInfo[] }) {
  if (tables.length === 0) {
    return <p className="px-3 py-4 text-[13px] text-muted">Belum ada tabel di dataset ini.</p>;
  }
  return (
    <div className="space-y-2 p-2">
      {tables.map((table) => (
        <TableBlock key={table.name} table={table} />
      ))}
    </div>
  );
}

function TableBlock({ table }: { table: TableInfo }) {
  const [open, setOpen] = useState(true);
  const [showSample, setShowSample] = useState(false);
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 border-b border-line bg-surface-2 px-3 py-2 text-left hover:bg-surface-3"
      >
        <ChevronRight
          className={cn('size-3.5 shrink-0 text-muted transition-transform', open && 'rotate-90')}
          aria-hidden
        />
        <Table2 className="size-3.5 shrink-0 text-accent" aria-hidden />
        <span className="min-w-0 flex-1 truncate font-mono text-[13px] font-semibold text-ink">
          {table.name}
        </span>
        <Badge tone="neutral">{table.rowCount} baris</Badge>
      </button>
      {open && (
        <div className="pb-2">
          <ul className="px-3">
            {table.columns.map((column) => {
              const fk = table.foreignKeys.find((entry) => entry.column === column.name);
              return (
                <li
                  key={column.name}
                  className="flex items-center gap-2 border-b border-line/60 py-1 last:border-0"
                >
                  <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink-2">
                    {column.name}
                  </span>
                  <span className="rounded-sm bg-surface-3 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-ink-2">
                    {column.type || 'any'}
                  </span>
                  {column.pk && (
                    <KeyRound className="size-3 text-accent" aria-label="primary key" />
                  )}
                  {fk && (
                    <Link2
                      className="size-3 text-info"
                      aria-label={`relasi ke ${fk.refTable}.${fk.refColumn}`}
                    />
                  )}
                  {column.notNull && (
                    <span className="text-[10px] font-semibold text-warn" title="NOT NULL">
                      *
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {table.foreignKeys.length > 0 && (
            <p className="px-3 pt-1 text-[11px] text-muted">
              Relasi:{' '}
              {table.foreignKeys
                .map((fk) => `${table.name}.${fk.column} → ${fk.refTable}.${fk.refColumn}`)
                .join(', ')}
            </p>
          )}
          <button
            type="button"
            onClick={() => setShowSample((value) => !value)}
            className="mt-1 px-3 text-[11px] font-medium text-accent hover:underline"
          >
            {showSample ? 'Sembunyikan contoh baris' : 'Lihat contoh baris'}
          </button>
          {showSample && (
            <div className="mt-1 overflow-x-auto px-3">
              <table className="text-[11px]">
                <thead>
                  <tr>
                    {table.sample.columns.map((column) => (
                      <th
                        key={column}
                        className="border-b border-line px-1.5 py-1 text-left text-muted"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.sample.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => {
                        const rendered = renderCell(cell);
                        return (
                          <td
                            key={cellIndex}
                            className={cn(
                              'border-b border-line/50 px-1.5 py-0.5 font-mono',
                              rendered.isNull && 'italic text-muted',
                            )}
                          >
                            {rendered.text}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
