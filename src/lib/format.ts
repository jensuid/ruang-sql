export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms)) return '—';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

export function pluralRows(count: number): string {
  return `${formatNumber(count)} baris`;
}

/** Render a SQL cell without lying about NULL. */
export function renderCell(value: string | number | null | Uint8Array): {
  text: string;
  isNull: boolean;
  isNumeric: boolean;
} {
  if (value === null) return { text: 'NULL', isNull: true, isNumeric: false };
  if (value instanceof Uint8Array) {
    return { text: `<blob ${value.byteLength} B>`, isNull: false, isNumeric: false };
  }
  if (typeof value === 'number') {
    return { text: String(value), isNull: false, isNumeric: true };
  }
  return { text: value, isNull: false, isNumeric: false };
}

/** Short, stable label for a mission id. */
export function missionLabel(order: number): string {
  return String(order).padStart(2, '0');
}
