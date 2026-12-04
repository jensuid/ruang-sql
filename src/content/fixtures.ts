import {
  LIBRARY_DATASET_ID,
  VISIBLE_SEED,
  buildLibrarySeed,
  buildSeed,
  type CustomerRow,
  type OrderRow,
} from './datasets';
import type { DatasetFixtures, Fixture } from './types';

/**
 * Deterministic hidden fixtures. Regenerating them byte-for-byte is an acceptance
 * rule (HP-11): never "improve" a seed without bumping the dataset id and logging
 * a QA-EVIDENCE row.
 */

const NAMES = [
  'Ayu', 'Bagas', 'Cahya', 'Dewi', 'Erwin', 'Fitri', 'Galih', 'Hesti', 'Iqbal',
  'Jihan', 'Krisna', 'Laras', 'Mega', 'Nanda', 'Okta', 'Prita', 'Rangga', 'Sinta',
  'Tirta', 'Umar', 'Vera', 'Wahyu', 'Yani', 'Zaki', 'Ari', 'Bella', 'Candra',
];

const CITIES = [
  'Bandung', 'Jakarta', 'Surabaya', 'Yogyakarta', 'Semarang', 'Medan', 'Denpasar', 'Malang',
];

const PRODUCTS = [
  'Kopi Arabika', 'Kopi Robusta', 'Teh Hijau', 'Gula Aren', 'Filter V60', 'Cangkir Keramik',
];

const TOTALS = [45000, 65000, 75000, 95000, 120000, 150000, 180000, 220000];

function lcg(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(random: () => number, values: readonly T[]): T {
  return values[Math.floor(random() * values.length)]!;
}

function isoDate(random: () => number): string {
  const month = 10 + Math.floor(random() * 6);
  const year = month <= 12 ? 2025 : 2026;
  const m = month <= 12 ? month : month - 12;
  const day = 1 + Math.floor(random() * 27);
  return `${year}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/* ------------------------------ toko-kecil ------------------------------ */

interface ShopSpec {
  id: string;
  label: string;
  seed: number;
  customerCount: number;
  orderCount: number;
}

export function generateShopFixture(spec: ShopSpec): Fixture {
  const random = lcg(spec.seed);
  const customers: CustomerRow[] = [];
  const buying = Math.max(1, spec.customerCount - 3);

  for (let id = 1; id <= spec.customerCount; id += 1) {
    customers.push({
      id,
      nama: pick(random, NAMES),
      kota: id === 2 || id === 7 ? null : pick(random, CITIES),
      bergabung: isoDate(random),
    });
  }

  const orders: OrderRow[] = [];
  for (let id = 1; id <= spec.orderCount; id += 1) {
    const base = ((id - 1) % buying) + 1;
    const pelanggan_id =
      random() < 0.35 ? pick(random, Array.from({ length: buying }, (_, i) => i + 1)) : base;
    orders.push({
      id,
      pelanggan_id,
      produk: pick(random, PRODUCTS),
      total: pick(random, TOTALS),
      tanggal: isoDate(random),
    });
  }

  return {
    id: spec.id,
    label: spec.label,
    seedSql: buildSeed(customers, orders),
    customerCount: spec.customerCount,
    orderCount: spec.orderCount,
    summary: `${spec.customerCount} pelanggan · ${spec.orderCount} pesanan`,
    hidden: spec.id !== 'visible',
  };
}

/* ------------------------------ perpustakaan ----------------------------- */

const LIB_NAMES = [
  'Alya', 'Beno', 'Cindy', 'Darmawan', 'Elsa', 'Fikri', 'Gita', 'Hanif', 'Indah',
  'Jatmiko', 'Kezia', 'Luthfi', 'Mira', 'Nabil', 'Oktavia', 'Pandu', 'Qori', 'Rizky',
  'Salsa', 'Tegar', 'Ulfa', 'Vito', 'Wanda', 'Yusuf',
];

const BOOKS: { judul: string; kategori: string }[] = [
  { judul: 'Laut Bercerita', kategori: 'Fiksi' },
  { judul: 'Bumi Manusia', kategori: 'Fiksi' },
  { judul: 'Cantik Itu Luka', kategori: 'Fiksi' },
  { judul: 'Sapiens', kategori: 'Sains' },
  { judul: 'Kosmos', kategori: 'Sains' },
  { judul: 'Genom', kategori: 'Sains' },
  { judul: 'Sejarah Indonesia Modern', kategori: 'Sejarah' },
  { judul: 'Api Sejarah', kategori: 'Sejarah' },
  { judul: 'Nusantara', kategori: 'Sejarah' },
  { judul: 'Si Kancil', kategori: 'Anak' },
  { judul: 'Petualangan Keju', kategori: 'Anak' },
  { judul: 'Algoritma dan Struktur Data', kategori: 'Teknologi' },
  { judul: 'Basis Data Relasional', kategori: 'Teknologi' },
  { judul: 'Jaringan Komputer', kategori: 'Teknologi' },
  { judul: 'Kecerdasan Buatan', kategori: 'Teknologi' },
  { judul: 'Filosofi Teras', kategori: 'Nonfiksi' },
  { judul: 'Atomic Habits', kategori: 'Nonfiksi' },
  { judul: 'Ekonomi Kecil', kategori: 'Nonfiksi' },
];

interface LibrarySpec {
  id: string;
  label: string;
  seed: number;
  anggotaCount: number;
  bukuCount: number;
  loanCount: number;
}

function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function loanDate(random: () => number): string {
  const month = Math.floor(random() * 6); // Sep 2025 → Feb 2026
  const year = month <= 3 ? 2025 : 2026;
  const m = month <= 3 ? 9 + month : month - 3;
  const day = 1 + Math.floor(random() * 27);
  return `${year}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function generateLibraryFixture(spec: LibrarySpec): Fixture {
  const random = lcg(spec.seed);
  const anggotaCount = Math.max(8, spec.anggotaCount);
  const bukuCount = Math.max(6, spec.bukuCount);

  const anggota = Array.from({ length: anggotaCount }, (_, index) => {
    const id = index + 1;
    return {
      id,
      nama: pick(random, LIB_NAMES),
      // Two members have an unknown city, like the shop dataset.
      kota: id === 4 || id === 11 ? null : pick(random, CITIES),
      bergabung: isoDate(random),
      // The last two members are inactive.
      aktif: id > anggotaCount - 2 ? 0 : 1,
    };
  });

  // The last two books are never borrowed.
  const buku = Array.from({ length: bukuCount }, (_, index) => {
    const source = BOOKS[index % BOOKS.length]!;
    return {
      id: index + 1,
      judul: source.judul,
      kategori: source.kategori,
      tahun: 1998 + Math.floor(random() * 28),
    };
  });

  const borrowable = anggotaCount - 2;
  const lendable = bukuCount - 2;
  // A small group of heavy borrowers so HAVING > n always has an answer.
  const heavy = Math.max(2, Math.min(5, Math.floor(borrowable / 4)));

  const peminjaman = Array.from({ length: spec.loanCount }, (_, index) => {
    const id = index + 1;
    const anggota_id =
      random() < 0.45
        ? 1 + Math.floor(random() * heavy)
        : 1 + Math.floor(random() * borrowable);
    const buku_id = 1 + Math.floor(random() * lendable);
    const tanggal_pinjam = loanDate(random);
    const returned = random() < 0.8;
    const late = returned && random() < 0.35 ? 1 + Math.floor(random() * 10) : 0;
    const tanggal_kembali = returned ? addDays(tanggal_pinjam, 10 + Math.floor(random() * 12)) : null;
    return { id, anggota_id, buku_id, tanggal_pinjam, tanggal_kembali, terlambat_hari: late };
  });

  return {
    id: spec.id,
    label: spec.label,
    seedSql: buildLibrarySeed({ anggota, buku, peminjaman }),
    summary: `${anggotaCount} anggota · ${bukuCount} buku · ${spec.loanCount} peminjaman`,
    hidden: spec.id !== 'visible',
  };
}

/* ------------------------------- registry -------------------------------- */

export const TOKO_FIXTURES: DatasetFixtures = {
  id: 'toko-kecil@1',
  label: 'Toko kecil',
  description: 'Pelanggan dan pesanan toko kopi kecil; anomali NULL, duplikat, dan total seri.',
  tables: ['pelanggan', 'pesanan'],
  visible: {
    id: 'visible',
    label: 'Toko kecil (data latihan)',
    seedSql: VISIBLE_SEED,
    summary: '24 pelanggan · 48 pesanan',
    customerCount: 24,
    orderCount: 48,
    hidden: false,
  },
  hidden: [
    generateShopFixture({
      id: 'hidden-a',
      label: 'Toko ranting (fixture tersembunyi A)',
      seed: 424242,
      customerCount: 20,
      orderCount: 36,
    }),
    generateShopFixture({
      id: 'hidden-b',
      label: 'Toko berkembang (fixture tersembunyi B)',
      seed: 1337133,
      customerCount: 28,
      orderCount: 60,
    }),
  ],
};

export const LIBRARY_FIXTURES: DatasetFixtures = {
  id: LIBRARY_DATASET_ID,
  label: 'Perpustakaan kota',
  description: 'Anggota, koleksi buku, dan peminjaman; termasuk buku yang tak pernah dipinjam.',
  tables: ['anggota', 'buku', 'peminjaman'],
  visible: generateLibraryFixture({
    id: 'visible',
    label: 'Perpustakaan kota (data latihan)',
    seed: 777001,
    anggotaCount: 20,
    bukuCount: 15,
    loanCount: 60,
  }),
  hidden: [
    generateLibraryFixture({
      id: 'hidden-a',
      label: 'Perpustakaan cabang (fixture tersembunyi A)',
      seed: 880011,
      anggotaCount: 16,
      bukuCount: 12,
      loanCount: 42,
    }),
    generateLibraryFixture({
      id: 'hidden-b',
      label: 'Perpustakaan besar (fixture tersembunyi B)',
      seed: 990022,
      anggotaCount: 26,
      bukuCount: 18,
      loanCount: 84,
    }),
  ],
};

export const DATASETS_FIXTURES: Record<string, DatasetFixtures> = {
  [TOKO_FIXTURES.id]: TOKO_FIXTURES,
  [LIBRARY_FIXTURES.id]: LIBRARY_FIXTURES,
};

export function getDatasetFixtures(datasetId: string): DatasetFixtures {
  const dataset = DATASETS_FIXTURES[datasetId];
  if (!dataset) throw new Error(`unknown dataset: ${datasetId}`);
  return dataset;
}

/** Resolve a fixture seed by dataset + fixture id (visible | hidden-a | …). */
export function fixtureSeed(datasetId: string, fixtureId: string): string {
  const dataset = getDatasetFixtures(datasetId);
  if (fixtureId === 'visible') return dataset.visible.seedSql;
  const fixture = dataset.hidden.find((entry) => entry.id === fixtureId);
  if (!fixture) throw new Error(`unknown fixture ${fixtureId} for ${datasetId}`);
  return fixture.seedSql;
}

export function fixtureById(datasetId: string, fixtureId: string): Fixture {
  const dataset = getDatasetFixtures(datasetId);
  if (fixtureId === 'visible') return dataset.visible;
  const fixture = dataset.hidden.find((entry) => entry.id === fixtureId);
  if (!fixture) throw new Error(`unknown fixture ${fixtureId} for ${datasetId}`);
  return fixture;
}
