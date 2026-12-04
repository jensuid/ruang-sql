import type { SqlError } from './protocol';

/**
 * Map a raw sqlite/sql.js error message to an ERROR-TAXONOMY code.
 * Never invent a cause that was not observed (§7.5 L406): unmatched messages
 * keep their raw text and become SQL_SYNTAX.
 */
export function mapSqlError(
  raw: unknown,
  statementIndex: number,
  fragment: string,
): SqlError {
  const message = raw instanceof Error ? raw.message : String(raw);

  const code = ((): string => {
    if (/no such table:\s*/i.test(message)) return 'SQL_NO_SUCH_TABLE';
    if (/no such column:\s*/i.test(message)) return 'SQL_NO_SUCH_COLUMN';
    if (/UNIQUE constraint failed/i.test(message)) return 'SQL_CONSTRAINT';
    if (/NOT NULL constraint failed/i.test(message)) return 'SQL_CONSTRAINT';
    if (/CHECK constraint failed/i.test(message)) return 'SQL_CONSTRAINT';
    if (/FOREIGN KEY constraint failed/i.test(message)) return 'SQL_CONSTRAINT';
    if (/no such function/i.test(message)) return 'SQL_NO_SUCH_COLUMN';
    if (/syntax error|near \".*\": syntax error|incomplete input/i.test(message)) return 'SQL_SYNTAX';
    return 'SQL_SYNTAX';
  })();

  return {
    code,
    message,
    statementIndex,
    fragment: fragment.slice(0, 240),
  };
}

/** Human-facing Indonesian hint for a code — the detail always comes from sqlite. */
export function sqlErrorHint(code: string): string {
  switch (code) {
    case 'SQL_NO_SUCH_TABLE':
      return 'Periksa nama tabel di panel Data — mungkin ada salah ketik atau alias.';
    case 'SQL_NO_SUCH_COLUMN':
      return 'Buka schema explorer dan cocokkan nama kolom; cek juga alias yang kamu pakai.';
    case 'SQL_CONSTRAINT':
      return 'Ada aturan tabel yang dilanggar. Lihat nilai yang kamu masukkan.';
    case 'SQL_SYNTAX':
      return 'Cek bagian query yang ditandai: tanda kutip, koma, atau kata kunci yang hilang.';
    default:
      return 'Jalankan ulang setelah memperbaiki bagian yang ditandai.';
  }
}
