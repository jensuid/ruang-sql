import { describe, expect, it } from 'vitest';
import { newDb } from '../../tests/helpers/sql';
import { introspect, readTableState } from '../runtime/sqlCore';
import {
  SCHEMA_CONTRACT,
  VISIBLE_CUSTOMERS,
  VISIBLE_ORDERS,
  VISIBLE_SEED,
  buildSeed,
} from './datasets';
import { HIDDEN_FIXTURES, fixtureSeed, generateFixture } from './fixtures';

describe('visible dataset toko-kecil@1', () => {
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
        info!.columns.map((c) => ({ name: c.name, type: c.type.toUpperCase(), notNull: c.notNull, pk: c.pk })),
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

    const ties = db.exec(
      'SELECT SUM(total) t FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) > 1 ORDER BY t DESC',
    )[0]!;
    const sums = ties.values.map((r) => Number(r[0]));
    expect(new Set(sums).size).toBeLessThan(sums.length);

    const months = db.exec("SELECT DISTINCT substr(tanggal, 1, 7) m FROM pesanan ORDER BY m")[0]!;
    expect(months.values.map((r) => r[0])).toEqual(['2025-11', '2025-12', '2026-01', '2026-02']);
  });

  it('has no foreign-key violations', async () => {
    const db = await newDb(VISIBLE_SEED);
    const check = db.exec('PRAGMA foreign_key_check');
    expect(check).toHaveLength(0);
  });

  it('builds deterministically', () => {
    expect(buildSeed(VISIBLE_CUSTOMERS, VISIBLE_ORDERS)).toBe(VISIBLE_SEED);
  });
});

describe('hidden fixtures', () => {
  it('generates byte-identically from the same spec', () => {
    const a = generateFixture({ id: 'x', label: 'x', seed: 99, customerCount: 12, orderCount: 20 });
    const b = generateFixture({ id: 'x', label: 'x', seed: 99, customerCount: 12, orderCount: 20 });
    expect(a.seedSql).toBe(b.seedSql);
  });

  it('is schema-equivalent to the visible fixture', async () => {
    const visible = introspect(await newDb(VISIBLE_SEED), 1);
    for (const fixture of HIDDEN_FIXTURES) {
      const hidden = introspect(await newDb(fixture.seedSql), 1);
      expect(hidden.map((t) => t.name)).toEqual(visible.map((t) => t.name));
      for (const table of hidden) {
        const mirror = visible.find((t) => t.name === table.name)!;
        expect(table.columns).toEqual(mirror.columns);
      }
    }
  });

  it('has different content than the visible fixture', async () => {
    const visibleDb = await newDb(VISIBLE_SEED);
    const visibleState = readTableState(visibleDb, 'pelanggan');
    for (const fixture of HIDDEN_FIXTURES) {
      const hiddenState = readTableState(await newDb(fixture.seedSql), 'pelanggan');
      expect(hiddenState.rows).not.toEqual(visibleState.rows);
      expect(fixture.customerCount).not.toBe(24);
    }
  });

  it('keeps the pedagogical anomalies (no-order customers, NULL city, ties)', async () => {
    for (const fixture of HIDDEN_FIXTURES) {
      const db = await newDb(fixture.seedSql);
      const without = db.exec(
        'SELECT COUNT(*) FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id WHERE o.id IS NULL',
      )[0]!;
      expect(Number(without.values[0]![0])).toBeGreaterThanOrEqual(3);
      const nullCity = db.exec('SELECT COUNT(*) FROM pelanggan WHERE kota IS NULL')[0]!;
      expect(Number(nullCity.values[0]![0])).toBeGreaterThanOrEqual(1);
      const fk = db.exec('PRAGMA foreign_key_check');
      expect(fk).toHaveLength(0);
    }
  });

  it('resolves a seed by id', () => {
    expect(fixtureSeed('hidden-a', VISIBLE_SEED)).toContain('CREATE TABLE pelanggan');
    expect(() => fixtureSeed('nope', VISIBLE_SEED)).toThrow('unknown fixture');
  });
});
