import { buildSeed, type CustomerRow, type Fixture, type OrderRow } from './datasets';
import type { Fixture as FixtureType } from './types';

/**
 * Hidden fixtures are schema-equivalent but content-different (AC-06, RG-03).
 * They are deterministic: a pinned LCG, fixed pools and fixed specs — regenerating
 * them byte-for-byte is the acceptance-fixture rule (HP-11), so never "improve"
 * a seed without bumping DATASET_ID and logging a QA-EVIDENCE row.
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

/** Values chosen so ties exist in every fixture (tie-break missions). */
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
  const month = 10 + Math.floor(random() * 6); // Oct 2025 → Mar 2026
  const year = month <= 12 ? 2025 : 2026;
  const m = month <= 12 ? month : month - 12;
  const day = 1 + Math.floor(random() * 27);
  return `${year}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export interface FixtureSpec {
  id: string;
  label: string;
  seed: number;
  customerCount: number;
  orderCount: number;
}

export function generateFixture(spec: FixtureSpec): Fixture {
  const random = lcg(spec.seed);
  const customers: CustomerRow[] = [];
  // The last three customers deliberately never order.
  const buying = Math.max(1, spec.customerCount - 3);

  for (let id = 1; id <= spec.customerCount; id += 1) {
    customers.push({
      id,
      nama: pick(random, NAMES),
      // Two customers have an unknown city, like the visible fixture.
      kota: id === 2 || id === 7 ? null : pick(random, CITIES),
      bergabung: isoDate(random),
    });
  }

  const orders: OrderRow[] = [];
  for (let id = 1; id <= spec.orderCount; id += 1) {
    // Round-robin across buyers, then bias so some customers get several orders.
    const base = ((id - 1) % buying) + 1;
    const customerId = random() < 0.35 ? pick(random, Array.from({ length: buying }, (_, i) => i + 1)) : base;
    orders.push({
      id,
      pelanggan_id: customerId,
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
    hidden: spec.id !== 'visible',
  };
}

export const HIDDEN_FIXTURE_SPECS: FixtureSpec[] = [
  { id: 'hidden-a', label: 'Toko ranting (fixture tersembunyi A)', seed: 424242, customerCount: 20, orderCount: 36 },
  { id: 'hidden-b', label: 'Toko berkembang (fixture tersembunyi B)', seed: 1337133, customerCount: 28, orderCount: 60 },
];

export const HIDDEN_FIXTURES: Fixture[] = HIDDEN_FIXTURE_SPECS.map(generateFixture);

export function fixtureById(id: string, visibleSeed: string): FixtureType | undefined {
  if (id === 'visible') {
    return {
      id: 'visible',
      label: 'Toko kecil (data latihan)',
      seedSql: visibleSeed,
      customerCount: 24,
      orderCount: 48,
      hidden: false,
    };
  }
  return HIDDEN_FIXTURES.find((f) => f.id === id);
}

export function fixtureSeed(id: string, visibleSeed: string): string {
  const fixture = fixtureById(id, visibleSeed);
  if (!fixture) throw new Error(`unknown fixture: ${id}`);
  return fixture.seedSql;
}
