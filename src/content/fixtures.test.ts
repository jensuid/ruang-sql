import { describe, expect, it } from 'vitest';
import { newDb } from '../../tests/helpers/sql';
import { introspect, readTableState } from '../runtime/sqlCore';
import {
  LIBRARY_SCHEMA_CONTRACT,
  SCHEMA_CONTRACT,
  VISIBLE_CUSTOMERS,
  VISIBLE_ORDERS,
  VISIBLE_SEED,
  buildSeed,
} from './datasets';
import {
  DATASETS_FIXTURES,
  LIBRARY_FIXTURES,
  TOKO_FIXTURES,
  fixtureById,
  fixtureSeed,
  generateLibraryFixture,
  generateShopFixture,
  getDatasetFixtures,
} from './fixtures';

describe('toko-kecil dataset', () => {
  it('has the documented row counts', () => {
    expect(VISIBLE_CUSTOMERS).toHaveLength(24);
    expect(VISIBLE_ORDERS).toHaveLength(48);
  });

  it('matches its column contract', async () => {
    const db = await newDb(VISIBLE_SEED);
    const tables = introspect(db, 2);
    for (const [table, columns] of Object.entries(SCHEMA_CONTRACT)) {
      const info = tables.find((t) => t.name === table);
      expect(info, table).toBeDefined();
      expect(
        info!.columns.map((c) => ({
          name: c.name,
          type: c.type.toUpperCase(),
          notNull: c.notNull,
          pk: c.pk,
        })),
      ).toEqual(columns.map((c) => ({ ...c })));
    }
  });

  it('carries every deliberate anomaly', async () => {
    const db = await newDb(VISIBLE_SEED);
    const withoutOrders = db.exec(
      'SELECT p.id FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.id IS NULL ORDER BY p.id',
    )[0]!;
    expect(withoutOrders.values.map((r) => r[0])).toEqual([21, 22, 23, 24]);

    const nullCity = db.exec('SELECT COUNT(*) FROM pelanggan WHERE kota IS NULL')[0]!;
    expect(Number(nullCity.values[0]![0])).toBe(2);

    const duplicateNames = db.exec(
      'SELECT nama FROM pelanggan GROUP BY nama HAVING COUNT(*) > 1',
    )[0]!;
    expect(duplicateNames.values.map((r) => r[0])).toContain('Anisa');

    const months = db.exec("SELECT DISTINCT substr(tanggal, 1, 7) m FROM pesanan ORDER BY m")[0]!;
    expect(months.values.map((r) => r[0])).toEqual(['2025-11', '2025-12', '2026-01', '2026-02']);
  });

  it('has no foreign-key violations', async () => {
    const db = await newDb(VISIBLE_SEED);
    expect(db.exec('PRAGMA foreign_key_check')).toHaveLength(0);
  });

  it('builds deterministically', () => {
    expect(buildSeed(VISIBLE_CUSTOMERS, VISIBLE_ORDERS)).toBe(VISIBLE_SEED);
  });
});

describe('hidden shop fixtures', () => {
  it('generates byte-identically from the same spec', () => {
    const spec = { id: 'x', label: 'x', seed: 99, customerCount: 12, orderCount: 20 };
    expect(generateShopFixture(spec).seedSql).toBe(generateShopFixture(spec).seedSql);
  });

  it('is schema-equivalent but content-different', async () => {
    const visible = introspect(await newDb(VISIBLE_SEED), 1);
    for (const fixture of TOKO_FIXTURES.hidden) {
      const hidden = introspect(await newDb(fixture.seedSql), 1);
      expect(hidden.map((t) => t.name)).toEqual(visible.map((t) => t.name));
      for (const table of hidden) {
        const mirror = visible.find((t) => t.name === table.name)!;
        expect(table.columns).toEqual(mirror.columns);
      }
      expect(readTableState(await newDb(fixture.seedSql), 'pelanggan').rows).not.toEqual(
        readTableState(await newDb(VISIBLE_SEED), 'pelanggan').rows,
      );
    }
  });
});

describe('perpustakaan dataset', () => {
  it('has the documented row counts and schema', async () => {
    const db = await newDb(LIBRARY_FIXTURES.visible.seedSql);
    expect(Number(db.exec('SELECT COUNT(*) FROM anggota')[0]!.values[0]![0])).toBe(20);
    expect(Number(db.exec('SELECT COUNT(*) FROM buku')[0]!.values[0]![0])).toBe(15);
    expect(Number(db.exec('SELECT COUNT(*) FROM peminjaman')[0]!.values[0]![0])).toBe(60);

    const tables = introspect(db, 2);
    for (const [table, columns] of Object.entries(LIBRARY_SCHEMA_CONTRACT)) {
      const info = tables.find((t) => t.name === table);
      expect(info, table).toBeDefined();
      expect(
        info!.columns.map((c) => ({
          name: c.name,
          type: c.type.toUpperCase(),
          notNull: c.notNull,
          pk: c.pk,
        })),
      ).toEqual(columns.map((c) => ({ ...c })));
    }
  });

  it('carries the pedagogical anomalies on every fixture', async () => {
    for (const fixture of [LIBRARY_FIXTURES.visible, ...LIBRARY_FIXTURES.hidden]) {
      const db = await newDb(fixture.seedSql);
      const unreturned = db.exec(
        'SELECT COUNT(*) FROM peminjaman WHERE tanggal_kembali IS NULL',
      )[0]!;
      expect(Number(unreturned.values[0]![0]), `${fixture.id} unreturned`).toBeGreaterThan(0);

      const neverBorrowed = db.exec(
        'SELECT COUNT(*) FROM buku b LEFT JOIN peminjaman p ON p.buku_id = b.id WHERE p.id IS NULL',
      )[0]!;
      expect(Number(neverBorrowed.values[0]![0]), `${fixture.id} never borrowed`).toBeGreaterThanOrEqual(2);

      const heavy = db.exec(
        'SELECT COUNT(*) FROM (SELECT anggota_id FROM peminjaman GROUP BY anggota_id HAVING COUNT(*) > 4)',
      )[0]!;
      expect(Number(heavy.values[0]![0]), `${fixture.id} heavy borrowers`).toBeGreaterThanOrEqual(1);

      const inactive = db.exec('SELECT COUNT(*) FROM anggota WHERE aktif = 0')[0]!;
      expect(Number(inactive.values[0]![0]), `${fixture.id} inactive`).toBe(2);

      const nullCity = db.exec('SELECT COUNT(*) FROM anggota WHERE kota IS NULL')[0]!;
      expect(Number(nullCity.values[0]![0]), `${fixture.id} null city`).toBe(2);

      expect(db.exec('PRAGMA foreign_key_check'), `${fixture.id} fk`).toHaveLength(0);
    }
  });

  it('is schema-equivalent and deterministic across hidden fixtures', async () => {
    const visible = introspect(await newDb(LIBRARY_FIXTURES.visible.seedSql), 1);
    for (const fixture of LIBRARY_FIXTURES.hidden) {
      const hidden = introspect(await newDb(fixture.seedSql), 1);
      expect(hidden.map((t) => t.name)).toEqual(visible.map((t) => t.name));
      for (const table of hidden) {
        const mirror = visible.find((t) => t.name === table.name)!;
        expect(table.columns).toEqual(mirror.columns);
      }
    }
    const spec = { id: 'x', label: 'x', seed: 5, anggotaCount: 12, bukuCount: 8, loanCount: 20 };
    expect(generateLibraryFixture(spec).seedSql).toBe(generateLibraryFixture(spec).seedSql);
  });
});

describe('dataset registry', () => {
  it('resolves fixtures by dataset and id', () => {
    expect(fixtureSeed('toko-kecil@1', 'visible')).toContain('CREATE TABLE pelanggan');
    expect(fixtureSeed('perpustakaan@1', 'hidden-a')).toContain('CREATE TABLE peminjaman');
    expect(fixtureById('perpustakaan@1', 'visible').summary).toContain('anggota');
    expect(() => fixtureSeed('nope', 'visible')).toThrow('unknown dataset');
    expect(() => fixtureSeed('toko-kecil@1', 'nope')).toThrow('unknown fixture');
  });

  it('exposes both datasets', () => {
    expect(Object.keys(DATASETS_FIXTURES).sort()).toEqual(['perpustakaan@1', 'toko-kecil@1']);
    expect(getDatasetFixtures('perpustakaan@1').tables).toEqual([
      'anggota',
      'buku',
      'peminjaman',
    ]);
  });
});
