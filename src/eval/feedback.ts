import type { FeedbackCode } from '../runtime/protocol';

export interface FeedbackCopy {
  tone: 'ok' | 'warn' | 'err' | 'info';
  title: string;
  body: string;
  next: string;
}

function asNumber(value: string | number | boolean | undefined, fallback: number): number {
  return typeof value === 'number' ? value : fallback;
}

/**
 * Indonesian, exploration-toned copy (§4.5 L233–242). Never judgemental:
 * describe what was detected → where → one check step.
 */
export function feedback(
  code: FeedbackCode,
  params: Record<string, string | number | boolean> = {},
): FeedbackCopy {
  switch (code) {
    case 'EVAL_COLUMN_COUNT':
      return {
        tone: 'warn',
        title: 'Jumlah kolom belum sesuai',
        body: `Hasilmu punya ${asNumber(params.actual, 0)} kolom; kontrak misi meminta ${asNumber(params.expected, 0)} kolom.`,
        next: 'Baca ulang bagian "Yang perlu dihasilkan" pada tantangan, lalu cocokkan daftar kolomnya.',
      };
    case 'EVAL_COLUMN_ORDER':
      return {
        tone: 'warn',
        title: 'Urutan kolom berbeda',
        body: 'Kolomnya sudah benar, tetapi urutannya tidak sesuai kontrak.',
        next: 'Susun ulang daftar kolom di SELECT sesuai urutan pada tantangan.',
      };
    case 'EVAL_COLUMN_NAME':
      return {
        tone: 'warn',
        title: 'Nama kolom berbeda',
        body: `Kolom ke-${String(params.position ?? '?')} belum memakai nama yang diminta kontrak.`,
        next: 'Tambahkan atau perbaiki alias dengan AS sesuai nama kolom di tantangan.',
      };
    case 'EVAL_ROWS_EXTRA':
      return {
        tone: 'warn',
        title: 'Hasil memuat baris berlebih',
        body: `Ada ${asNumber(params.actual, 0)} baris, seharusnya ${asNumber(params.expected, 0)}. Kondisi filter kemungkinan terlalu longgar.`,
        next: 'Uji dugaanmu: tambah atau perketat kondisi di WHERE, atau periksa apakah JOIN-mu menggandakan baris.',
      };
    case 'EVAL_ROWS_MISSING':
      return {
        tone: 'warn',
        title: 'Ada baris yang belum muncul',
        body: `Hasilmu ${asNumber(params.actual, 0)} baris, seharusnya ${asNumber(params.expected, 0)}. Filter atau JOIN mungkin membuang sebagian data.`,
        next: 'Coba jalankan query bertahap: lihat dulu isi tabel sebelum filter, lalu tambahkan satu kondisi.',
      };
    case 'EVAL_ROWS_VALUE':
      return {
        tone: 'warn',
        title: 'Jumlah baris pas, isinya berbeda',
        body: 'Bentuk hasil sudah dekat, tetapi ada nilai yang belum cocok.',
        next: 'Bandingkan kolom demi kolom; cek ekspresi, pembulatan, atau kolom yang tertukar.',
      };
    case 'EVAL_ROWS_DUPLICATE':
      return {
        tone: 'warn',
        title: 'Ada baris berulang',
        body: 'Jumlah baris sama, tetapi ada baris yang muncul lebih dari sekali dan ada yang hilang.',
        next: 'Periksa apakah perlu DISTINCT, atau apakah JOIN memakai kunci yang tepat.',
      };
    case 'EVAL_ORDER':
      return {
        tone: 'warn',
        title: 'Urutan belum tepat',
        body: `Isi baris sudah benar, tetapi urutannya berbeda pada baris ke-${String(params.position ?? '?')}.`,
        next: 'Tambahkan ORDER BY dengan kolom dan arah (ASC/DESC) yang diminta tantangan.',
      };
    case 'EVAL_STATE':
      return {
        tone: 'warn',
        title: 'Data berubah, tetapi belum sesuai',
        body: 'Perubahan yang tersimpan di database belum sama dengan hasil yang diminta.',
        next: 'Periksa kondisi WHERE dan urutan statement; jalankan SELECT dulu untuk melihat nilai sebelum diubah.',
      };
    case 'EVAL_PLAN':
      return {
        tone: 'warn',
        title: 'Query belum memakai indeks',
        body: 'Rencana eksekusi belum menunjukkan pemakaian indeks yang diminta.',
        next: 'Pastikan indeks dibuat pada kolom yang dipakai di WHERE, lalu periksa dengan EXPLAIN QUERY PLAN.',
      };
    case 'EVAL_STRUCTURE':
      return {
        tone: 'warn',
        title: 'Bentuk query belum sesuai misi',
        body: String(params.token ? `Misi ini meminta konstruksi ${String(params.token).toUpperCase()}.` : 'Misi ini menuntut bentuk query tertentu.'),
        next: 'Tulis ulang bagian tersebut sesuai konsep yang sedang dilatih.',
      };
    case 'EVAL_FIXTURE_ONLY':
      return {
        tone: 'warn',
        title: 'Berhasil di data latihan, belum di data lain',
        body: 'Query-mu cocok untuk data yang terlihat, tetapi tidak untuk data lain dengan skema yang sama. Ini biasanya berarti ada nilai yang ditulis manual.',
        next: 'Ubah nilai tetap menjadi kondisi yang membaca kolom, lalu jalankan lagi. Data di toko lain akan berbeda.',
      };
    case 'EVAL_SOLUTION_INVALID':
      return {
        tone: 'err',
        title: 'Kontrak misi bermasalah',
        body: 'Solusi referensi gagal dijalankan pada data uji. Ini bukan kesalahanmu.',
        next: 'Laporkan misi ini; sementara itu coba misi lain.',
      };
    case 'TIMEOUT':
      return {
        tone: 'err',
        title: 'Query melewati batas waktu',
        body: 'Query dihentikan agar aplikasi tetap bisa dipakai.',
        next: 'Sederhanakan query atau tambahkan kondisi yang mempersempit data.',
      };
    case 'SQL_NO_SUCH_TABLE':
      return {
        tone: 'err',
        title: 'Tabel tidak ditemukan',
        body: 'SQLite tidak mengenali nama tabel yang kamu tulis.',
        next: 'Buka schema explorer dan periksa nama tabelnya.',
      };
    case 'SQL_NO_SUCH_COLUMN':
      return {
        tone: 'err',
        title: 'Kolom tidak ditemukan',
        body: 'Ada nama kolom yang tidak dikenal oleh query.',
        next: 'Cocokkan nama kolom di schema explorer, termasuk alias yang kamu pakai.',
      };
    case 'SQL_CONSTRAINT':
      return {
        tone: 'err',
        title: 'Aturan tabel dilanggar',
        body: 'Nilai yang dimasukkan melanggar PRIMARY KEY, NOT NULL, UNIQUE, CHECK, atau FOREIGN KEY.',
        next: 'Periksa nilai dan kolom yang kamu tulis; lihat pesan SQLite untuk detailnya.',
      };
    case 'WORKER_CRASH':
      return {
        tone: 'err',
        title: 'Mesin SQL perlu dimulai ulang',
        body: 'Runtime dihentikan, tetapi draft dan data tersimpan tidak hilang.',
        next: 'Coba jalankan lagi; jika berulang, reset sandbox.',
      };
    case 'OUTPUT_TRUNCATED':
      return {
        tone: 'info',
        title: 'Hasil dipotong',
        body: 'Sebagian hasil tidak ditampilkan agar aplikasi tetap ringan.',
        next: 'Tambahkan LIMIT atau filter untuk melihat bagian yang kamu butuhkan.',
      };
    case 'SQL_SYNTAX':
    default:
      return {
        tone: 'err',
        title: 'Query belum bisa dijalankan',
        body: 'SQLite menemukan kesalahan pada query.',
        next: 'Periksa bagian yang ditandai: tanda kutip, koma, atau kata kunci yang hilang.',
      };
  }
}

export const PASS_COPY: FeedbackCopy = {
  tone: 'ok',
  title: 'Temuanmu cocok',
  body: 'Hasil query menjawab pertanyaan misi ini, termasuk pada data lain dengan skema yang sama.',
  next: 'Baca pembahasan untuk melihat mengapa, lalu coba satu variasi.',
};
