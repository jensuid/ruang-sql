import type { Skill } from './types';

/** Competency map — the 18 topics from §6, one skill id per mission minimum. */
export const SKILLS: Skill[] = [
  { id: 'select-proyeksi', label: 'SELECT & proyeksi', concept: 'Memilih kolom dan menentukan grain hasil.' },
  { id: 'where-null', label: 'WHERE & NULL', concept: 'Menyaring baris dan menangani nilai yang belum ada.' },
  { id: 'distinct-order-limit', label: 'DISTINCT, ORDER BY, LIMIT', concept: 'Daftar unik dan hasil teratas.' },
  { id: 'case-ekspresi', label: 'Ekspresi & CASE', concept: 'Mengubah nilai menjadi label yang bermakna.' },
  { id: 'agregasi-group-by', label: 'Agregasi & GROUP BY', concept: 'Meringkas banyak baris menjadi kelompok.' },
  { id: 'having', label: 'HAVING', concept: 'Menyaring kelompok setelah agregasi.' },
  { id: 'inner-join', label: 'INNER JOIN', concept: 'Menghubungkan baris yang punya pasangan.' },
  { id: 'left-join', label: 'LEFT JOIN', concept: 'Mempertahankan semua baris sisi kiri, termasuk yang tanpa pasangan.' },
  { id: 'subquery-exists', label: 'Subquery & EXISTS', concept: 'Menyusun pertanyaan di dalam pertanyaan.' },
  { id: 'cte-with', label: 'CTE dengan WITH', concept: 'Memecah analisis menjadi langkah bernama.' },
  { id: 'window-fungsi', label: 'Window functions', concept: 'Ranking dan agregat tanpa menghilangkan baris.' },
  { id: 'union', label: 'UNION & UNION ALL', concept: 'Menggabungkan dua daftar.' },
  { id: 'tanggal-bulanan', label: 'Tanggal & laporan bulanan', concept: 'Mengubah transaksi harian menjadi tren.' },
  { id: 'dml', label: 'INSERT, UPDATE, DELETE', concept: 'Mengubah data dengan aman.' },
  { id: 'ddl-constraints', label: 'DDL & constraints', concept: 'Mencegah data tidak valid sejak skema.' },
  { id: 'transaksi', label: 'Transaksi', concept: 'Semua perubahan berhasil atau dibatalkan bersama.' },
  { id: 'indeks-plan', label: 'Indeks & query plan', concept: 'Cara SQLite mencari baris dan biayanya.' },
  { id: 'capstone', label: 'Pelanggan prioritas', concept: 'Menggabungkan JOIN, agregasi, urutan dan limit.' },
];

export const SKILL_BY_ID = new Map(SKILLS.map((skill) => [skill.id, skill]));
