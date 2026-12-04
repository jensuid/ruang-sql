import { useState } from 'react';
import { ChevronRight, KeyRound, Link2 } from 'lucide-react';
import type { TableInfo } from '../../runtime/protocol';
import { renderCell } from '../../lib/format';
import { cn } from '../../lib/cn';

export function SchemaExplorer({ tables }: { tables: TableInfo[] }) {
  if (tables.length === 0) {
    return <p className="px-3 py-4 text-[13px] text-muted">Belum ada tabel di dataset ini.</p>;
  }
  return (
    <div className="divide-y divide-line">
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
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-surface-2"
      >
        <ChevronRight
          className={cn('size-3.5 shrink-0 text-muted transition-transform', open && 'rotate-90')}
          aria-hidden
        />
        <span className="font-mono text-[13px] text-ink">{table.name}</span>
        <span className="ml-auto text-[11px] text-muted num">{table.rowCount} baris</span>
      </button>
      {open && (
        <div className="pb-2">
          <ul className="px-3">
            {table.columns.map((column) => {
              const fk = table.foreignKeys.find((f) => f.column === column.name);
              return (
                <li
                  key={column.name}
                  className="flex items-center gap-2 border-b border-line/60 py-1 last:border-0"
                >
                  <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink-2">
                    {column.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-wide text-muted">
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
                    <span className="text-[10px] text-warn" title="NOT NULL">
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
            onClick={() => setShowSample((v) => !v)}
            className="mt-1 px-3 text-[11px] text-accent hover:underline"
          >
            {showSample ? 'Sembunyikan contoh baris' : 'Lihat contoh baris'}
          </button>
          {showSample && (
            <div className="mt-1 overflow-x-auto px-3">
              <table className="text-[11px]">
                <thead>
                  <tr>
                    {table.sample.columns.map((c) => (
                      <th key={c} className="border-b border-line px-1.5 py-1 text-left text-muted">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.sample.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => {
                        const rendered = renderCell(cell);
                        return (
                          <td
                            key={j}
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
