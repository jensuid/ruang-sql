import type { SqlValue } from '../runtime/protocol';

/** Characters that make a spreadsheet treat a cell as a formula (FR-19). */
const FORMULA_START = /^[=+\-@\t\r]/;

/**
 * Neutralise spreadsheet formula injection. A leading apostrophe forces text in
 * Excel/Sheets/LibreOffice; it is visible in the cell's edit view, not the value.
 */
export function neutraliseFormula(value: string): string {
  return FORMULA_START.test(value) ? `'${value}` : value;
}

function escapeCell(value: SqlValue): string {
  if (value === null) return '';
  if (value instanceof Uint8Array) return '';
  if (typeof value === 'number') return String(value);
  const text = neutraliseFormula(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(columns: string[], rows: SqlValue[][]): string {
  const header = columns.map((name) => escapeCell(name)).join(',');
  const body = rows.map((row) => row.map(escapeCell).join(',')).join('\r\n');
  return `${header}\r\n${body}\r\n`;
}

export function downloadCsv(columns: string[], rows: SqlValue[][], filename: string): void {
  const blob = new Blob([toCsv(columns, rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
