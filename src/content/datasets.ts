/**
 * Dataset `toko-kecil@1` — the one teaching dataset (§6.2 L347–358).
 *
 * Deliberate anomalies, each used by at least one mission:
 *  - customers with no orders (ids 21–24)
 *  - customers with several orders (3, 11, 17 have 4–5)
 *  - NULL city (ids 5, 17)
 *  - duplicated person name across two ids (Anisa 1 and 12)
 *  - tied revenue totals (c3 and c11 both 455 000; c5/c14 both 270 000; …)
 *  - dates across Nov 2025 → Feb 2026, so monthly aggregation is non-trivial
 *  - repeated products
 */

export const DATASET_ID = 'toko-kecil@1';
export const VISIBLE_FIXTURE_ID = 'visible';

export interface CustomerRow {
  id: number;
  nama: string;
  kota: string | null;
  bergabung: string;
}

export interface OrderRow {
  id: number;
  pelanggan_id: number;
  produk: string;
  total: number;
  tanggal: string;
}

export const VISIBLE_CUSTOMERS: CustomerRow[] = [
  { id: 1, nama: 'Anisa', kota: 'Bandung', bergabung: '2025-10-02' },
  { id: 2, nama: 'Bima', kota: 'Jakarta', bergabung: '2025-10-05' },
  { id: 3, nama: 'Citra', kota: 'Surabaya', bergabung: '2025-10-11' },
  { id: 4, nama: 'Dimas', kota: 'Bandung', bergabung: '2025-10-19' },
  { id: 5, nama: 'Eka', kota: null, bergabung: '2025-10-24' },
  { id: 6, nama: 'Fajar', kota: 'Yogyakarta', bergabung: '2025-11-02' },
  { id: 7, nama: 'Gita', kota: 'Jakarta', bergabung: '2025-11-08' },
  { id: 8, nama: 'Hana', kota: 'Semarang', bergabung: '2025-11-15' },
  { id: 9, nama: 'Indra', kota: 'Surabaya', bergabung: '2025-11-21' },
  { id: 10, nama: 'Joko', kota: 'Bandung', bergabung: '2025-11-27' },
  { id: 11, nama: 'Kirana', kota: 'Jakarta', bergabung: '2025-12-03' },
  { id: 12, nama: 'Anisa', kota: 'Medan', bergabung: '2025-12-09' },
  { id: 13, nama: 'Lestari', kota: 'Yogyakarta', bergabung: '2025-12-14' },
  { id: 14, nama: 'Made', kota: 'Denpasar', bergabung: '2025-12-20' },
  { id: 15, nama: 'Naufal', kota: 'Semarang', bergabung: '2025-12-28' },
  { id: 16, nama: 'Omar', kota: 'Jakarta', bergabung: '2026-01-04' },
  { id: 17, nama: 'Putri', kota: null, bergabung: '2026-01-10' },
  { id: 18, nama: 'Qori', kota: 'Bandung', bergabung: '2026-01-16' },
  { id: 19, nama: 'Raka', kota: 'Surabaya', bergabung: '2026-01-22' },
  { id: 20, nama: 'Sari', kota: 'Medan', bergabung: '2026-01-28' },
  { id: 21, nama: 'Tono', kota: 'Bandung', bergabung: '2026-02-02' },
  { id: 22, nama: 'Umi', kota: 'Jakarta', bergabung: '2026-02-07' },
  { id: 23, nama: 'Vino', kota: 'Yogyakarta', bergabung: '2026-02-11' },
  { id: 24, nama: 'Wulan', kota: 'Semarang', bergabung: '2026-02-16' },
];

export const VISIBLE_ORDERS: OrderRow[] = [
  { id: 1, pelanggan_id: 1, produk: 'Kopi Arabika', total: 120000, tanggal: '2025-11-03' },
  { id: 2, pelanggan_id: 1, produk: 'Teh Hijau', total: 65000, tanggal: '2025-11-19' },
  { id: 3, pelanggan_id: 1, produk: 'Gula Aren', total: 45000, tanggal: '2025-12-02' },
  { id: 4, pelanggan_id: 2, produk: 'Filter V60', total: 95000, tanggal: '2025-11-06' },
  { id: 5, pelanggan_id: 2, produk: 'Kopi Arabika', total: 120000, tanggal: '2026-01-12' },
  { id: 6, pelanggan_id: 3, produk: 'Kopi Robusta', total: 75000, tanggal: '2025-11-08' },
  { id: 7, pelanggan_id: 3, produk: 'Cangkir Keramik', total: 150000, tanggal: '2025-11-21' },
  { id: 8, pelanggan_id: 3, produk: 'Kopi Arabika', total: 120000, tanggal: '2025-12-05' },
  { id: 9, pelanggan_id: 3, produk: 'Teh Hijau', total: 65000, tanggal: '2026-01-15' },
  { id: 10, pelanggan_id: 3, produk: 'Gula Aren', total: 45000, tanggal: '2026-02-01' },
  { id: 11, pelanggan_id: 4, produk: 'Filter V60', total: 95000, tanggal: '2025-11-11' },
  { id: 12, pelanggan_id: 5, produk: 'Kopi Arabika', total: 120000, tanggal: '2025-11-14' },
  { id: 13, pelanggan_id: 5, produk: 'Cangkir Keramik', total: 150000, tanggal: '2025-12-09' },
  { id: 14, pelanggan_id: 6, produk: 'Teh Hijau', total: 65000, tanggal: '2025-11-17' },
  { id: 15, pelanggan_id: 6, produk: 'Kopi Robusta', total: 75000, tanggal: '2025-12-12' },
  { id: 16, pelanggan_id: 6, produk: 'Filter V60', total: 95000, tanggal: '2026-01-18' },
  { id: 17, pelanggan_id: 7, produk: 'Kopi Arabika', total: 120000, tanggal: '2025-11-20' },
  { id: 18, pelanggan_id: 7, produk: 'Gula Aren', total: 45000, tanggal: '2025-12-15' },
  { id: 19, pelanggan_id: 8, produk: 'Cangkir Keramik', total: 150000, tanggal: '2025-11-23' },
  { id: 20, pelanggan_id: 9, produk: 'Kopi Robusta', total: 75000, tanggal: '2025-11-26' },
  { id: 21, pelanggan_id: 9, produk: 'Teh Hijau', total: 65000, tanggal: '2025-12-18' },
  { id: 22, pelanggan_id: 9, produk: 'Kopi Arabika', total: 120000, tanggal: '2026-01-21' },
  { id: 23, pelanggan_id: 10, produk: 'Cangkir Keramik', total: 150000, tanggal: '2025-11-29' },
  { id: 24, pelanggan_id: 10, produk: 'Filter V60', total: 95000, tanggal: '2025-12-21' },
  { id: 25, pelanggan_id: 11, produk: 'Kopi Arabika', total: 120000, tanggal: '2025-12-01' },
  { id: 26, pelanggan_id: 11, produk: 'Gula Aren', total: 45000, tanggal: '2025-12-24' },
  { id: 27, pelanggan_id: 11, produk: 'Teh Hijau', total: 65000, tanggal: '2026-01-05' },
  { id: 28, pelanggan_id: 11, produk: 'Kopi Robusta', total: 75000, tanggal: '2026-02-03' },
  { id: 29, pelanggan_id: 11, produk: 'Cangkir Keramik', total: 150000, tanggal: '2026-02-09' },
  { id: 30, pelanggan_id: 12, produk: 'Filter V60', total: 95000, tanggal: '2025-12-06' },
  { id: 31, pelanggan_id: 13, produk: 'Kopi Arabika', total: 120000, tanggal: '2025-12-11' },
  { id: 32, pelanggan_id: 13, produk: 'Teh Hijau', total: 65000, tanggal: '2026-01-08' },
  { id: 33, pelanggan_id: 14, produk: 'Gula Aren', total: 45000, tanggal: '2025-12-17' },
  { id: 34, pelanggan_id: 14, produk: 'Cangkir Keramik', total: 150000, tanggal: '2026-01-11' },
  { id: 35, pelanggan_id: 14, produk: 'Kopi Robusta', total: 75000, tanggal: '2026-02-06' },
  { id: 36, pelanggan_id: 15, produk: 'Filter V60', total: 95000, tanggal: '2025-12-19' },
  { id: 37, pelanggan_id: 16, produk: 'Kopi Arabika', total: 120000, tanggal: '2025-12-23' },
  { id: 38, pelanggan_id: 16, produk: 'Teh Hijau', total: 65000, tanggal: '2026-01-24' },
  { id: 39, pelanggan_id: 17, produk: 'Cangkir Keramik', total: 150000, tanggal: '2025-12-27' },
  { id: 40, pelanggan_id: 17, produk: 'Kopi Arabika', total: 120000, tanggal: '2026-01-02' },
  { id: 41, pelanggan_id: 17, produk: 'Gula Aren', total: 45000, tanggal: '2026-01-27' },
  { id: 42, pelanggan_id: 17, produk: 'Filter V60', total: 95000, tanggal: '2026-02-12' },
  { id: 43, pelanggan_id: 18, produk: 'Kopi Robusta', total: 75000, tanggal: '2025-12-30' },
  { id: 44, pelanggan_id: 19, produk: 'Teh Hijau', total: 65000, tanggal: '2026-01-06' },
  { id: 45, pelanggan_id: 19, produk: 'Cangkir Keramik', total: 150000, tanggal: '2026-01-30' },
  { id: 46, pelanggan_id: 20, produk: 'Kopi Arabika', total: 120000, tanggal: '2026-01-09' },
  { id: 47, pelanggan_id: 20, produk: 'Gula Aren', total: 45000, tanggal: '2026-02-04' },
  { id: 48, pelanggan_id: 20, produk: 'Filter V60', total: 95000, tanggal: '2026-02-15' },
];

function sqlString(value: string | null): string {
  if (value === null) return 'NULL';
  return `'${value.replace(/'/g, "''")}'`;
}

/** Build a deterministic seed script from rows. */
export function buildSeed(customers: CustomerRow[], orders: OrderRow[]): string {
  const lines: string[] = [
    'CREATE TABLE pelanggan (',
    '  id INTEGER PRIMARY KEY,',
    '  nama TEXT NOT NULL,',
    '  kota TEXT,',
    '  bergabung TEXT NOT NULL',
    ');',
    'CREATE TABLE pesanan (',
    '  id INTEGER PRIMARY KEY,',
    '  pelanggan_id INTEGER NOT NULL REFERENCES pelanggan(id),',
    '  produk TEXT NOT NULL,',
    '  total REAL NOT NULL,',
    '  tanggal TEXT NOT NULL',
    ');',
  ];
  for (const c of customers) {
    lines.push(
      `INSERT INTO pelanggan (id, nama, kota, bergabung) VALUES (${c.id}, ${sqlString(c.nama)}, ${sqlString(c.kota)}, ${sqlString(c.bergabung)});`,
    );
  }
  for (const o of orders) {
    lines.push(
      `INSERT INTO pesanan (id, pelanggan_id, produk, total, tanggal) VALUES (${o.id}, ${o.pelanggan_id}, ${sqlString(o.produk)}, ${o.total}, ${sqlString(o.tanggal)});`,
    );
  }
  return lines.join('\n');
}

export const VISIBLE_SEED = buildSeed(VISIBLE_CUSTOMERS, VISIBLE_ORDERS);

/** Column contract shared by every fixture — hidden ones must match exactly. */
export const SCHEMA_CONTRACT = {
  pelanggan: [
    { name: 'id', type: 'INTEGER', notNull: false, pk: true },
    { name: 'nama', type: 'TEXT', notNull: true, pk: false },
    { name: 'kota', type: 'TEXT', notNull: false, pk: false },
    { name: 'bergabung', type: 'TEXT', notNull: true, pk: false },
  ],
  pesanan: [
    { name: 'id', type: 'INTEGER', notNull: false, pk: true },
    { name: 'pelanggan_id', type: 'INTEGER', notNull: true, pk: false },
    { name: 'produk', type: 'TEXT', notNull: true, pk: false },
    { name: 'total', type: 'REAL', notNull: true, pk: false },
    { name: 'tanggal', type: 'TEXT', notNull: true, pk: false },
  ],
} as const;


/* ========================================================================== *
 * Dataset 2 — perpustakaan@1 (Stage 4 thematic expansion)
 * ========================================================================== */

export const LIBRARY_DATASET_ID = 'perpustakaan@1';

export interface AnggotaRow {
  id: number;
  nama: string;
  kota: string | null;
  bergabung: string;
  aktif: number;
}

export interface BukuRow {
  id: number;
  judul: string;
  kategori: string;
  tahun: number;
}

export interface PeminjamanRow {
  id: number;
  anggota_id: number;
  buku_id: number;
  tanggal_pinjam: string;
  tanggal_kembali: string | null;
  terlambat_hari: number;
}

export function buildLibrarySeed(data: {
  anggota: AnggotaRow[];
  buku: BukuRow[];
  peminjaman: PeminjamanRow[];
}): string {
  const lines: string[] = [
    'CREATE TABLE anggota (',
    '  id INTEGER PRIMARY KEY,',
    '  nama TEXT NOT NULL,',
    '  kota TEXT,',
    '  bergabung TEXT NOT NULL,',
    '  aktif INTEGER NOT NULL',
    ');',
    'CREATE TABLE buku (',
    '  id INTEGER PRIMARY KEY,',
    '  judul TEXT NOT NULL,',
    '  kategori TEXT NOT NULL,',
    '  tahun INTEGER NOT NULL',
    ');',
    'CREATE TABLE peminjaman (',
    '  id INTEGER PRIMARY KEY,',
    '  anggota_id INTEGER NOT NULL REFERENCES anggota(id),',
    '  buku_id INTEGER NOT NULL REFERENCES buku(id),',
    '  tanggal_pinjam TEXT NOT NULL,',
    '  tanggal_kembali TEXT,',
    '  terlambat_hari INTEGER NOT NULL',
    ');',
  ];
  for (const a of data.anggota) {
    lines.push(
      `INSERT INTO anggota (id, nama, kota, bergabung, aktif) VALUES (${a.id}, ${sqlString(a.nama)}, ${sqlString(a.kota)}, ${sqlString(a.bergabung)}, ${a.aktif});`,
    );
  }
  for (const b of data.buku) {
    lines.push(
      `INSERT INTO buku (id, judul, kategori, tahun) VALUES (${b.id}, ${sqlString(b.judul)}, ${sqlString(b.kategori)}, ${b.tahun});`,
    );
  }
  for (const p of data.peminjaman) {
    lines.push(
      `INSERT INTO peminjaman (id, anggota_id, buku_id, tanggal_pinjam, tanggal_kembali, terlambat_hari) VALUES (${p.id}, ${p.anggota_id}, ${p.buku_id}, ${sqlString(p.tanggal_pinjam)}, ${sqlString(p.tanggal_kembali)}, ${p.terlambat_hari});`,
    );
  }
  return lines.join('\n');
}

export const LIBRARY_SCHEMA_CONTRACT = {
  anggota: [
    { name: 'id', type: 'INTEGER', notNull: false, pk: true },
    { name: 'nama', type: 'TEXT', notNull: true, pk: false },
    { name: 'kota', type: 'TEXT', notNull: false, pk: false },
    { name: 'bergabung', type: 'TEXT', notNull: true, pk: false },
    { name: 'aktif', type: 'INTEGER', notNull: true, pk: false },
  ],
  buku: [
    { name: 'id', type: 'INTEGER', notNull: false, pk: true },
    { name: 'judul', type: 'TEXT', notNull: true, pk: false },
    { name: 'kategori', type: 'TEXT', notNull: true, pk: false },
    { name: 'tahun', type: 'INTEGER', notNull: true, pk: false },
  ],
  peminjaman: [
    { name: 'id', type: 'INTEGER', notNull: false, pk: true },
    { name: 'anggota_id', type: 'INTEGER', notNull: true, pk: false },
    { name: 'buku_id', type: 'INTEGER', notNull: true, pk: false },
    { name: 'tanggal_pinjam', type: 'TEXT', notNull: true, pk: false },
    { name: 'tanggal_kembali', type: 'TEXT', notNull: false, pk: false },
    { name: 'terlambat_hari', type: 'INTEGER', notNull: true, pk: false },
  ],
} as const;
