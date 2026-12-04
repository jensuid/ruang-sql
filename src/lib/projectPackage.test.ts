import { describe, expect, it } from 'vitest';
import {
  PackageError,
  base64ToBytes,
  decodePackage,
  encodePackage,
  serialisePackage,
  snapshotBytes,
} from './projectPackage';

const MAGIC = 'SQLite format 3\u0000';

function sqliteBytes(size = 64): Uint8Array {
  const bytes = new Uint8Array(size);
  bytes.set(new TextEncoder().encode(MAGIC), 0);
  for (let i = MAGIC.length; i < size; i += 1) bytes[i] = i % 251;
  return bytes;
}

function validPackage(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    format: 'ruang-sql-project',
    version: 1,
    exportedAt: new Date().toISOString(),
    project: { name: 'Explore Lab', importedTables: ['pelanggan_baru'] },
    snapshot: btoa(String.fromCharCode(...sqliteBytes())),
    queries: [{ title: 'Pelanggan', sql: 'SELECT 1', notes: '' }],
    ...overrides,
  });
}

describe('project package round-trip', () => {
  it('encodes and decodes a snapshot byte-for-byte', () => {
    const bytes = sqliteBytes(1024);
    const pkg = encodePackage({
      name: 'Explore Lab',
      importedTables: ['impor'],
      snapshot: bytes,
      queries: [{ title: 'Q', sql: 'SELECT 1', notes: 'n' }],
    });
    const decoded = decodePackage(serialisePackage(pkg));
    expect(decoded.project.name).toBe('Explore Lab');
    expect(decoded.queries).toEqual([{ title: 'Q', sql: 'SELECT 1', notes: 'n' }]);
    expect(Array.from(snapshotBytes(decoded)!)).toEqual(Array.from(bytes));
  });

  it('supports a package without a snapshot', () => {
    const pkg = encodePackage({ name: 'P', importedTables: [], snapshot: null, queries: [] });
    const decoded = decodePackage(serialisePackage(pkg));
    expect(decoded.snapshot).toBeNull();
    expect(snapshotBytes(decoded)).toBeNull();
  });

  it('trims query titles and defaults notes', () => {
    const decoded = decodePackage(
      validPackage({ queries: [{ title: '  Q  ', sql: 'SELECT 1' }] }),
    );
    expect(decoded.queries[0]).toEqual({ title: 'Q', sql: 'SELECT 1', notes: '' });
  });
});

describe('project package validation', () => {
  const code = (text: string): string => {
    try {
      decodePackage(text);
      return 'none';
    } catch (error) {
      return error instanceof PackageError ? error.code : 'unknown';
    }
  };

  it('rejects non-JSON and foreign files', () => {
    expect(code('not json')).toBe('PROJECT_FORMAT');
    expect(code('{"format":"other"}')).toBe('PROJECT_FORMAT');
  });

  it('rejects unsupported versions', () => {
    expect(code(validPackage({ version: 2 }))).toBe('PROJECT_VERSION');
  });

  it('rejects a snapshot that is not SQLite', () => {
    const notSqlite = btoa('hello world 1234');
    expect(code(validPackage({ snapshot: notSqlite }))).toBe('PROJECT_SNAPSHOT');
  });

  it('rejects invalid base64 and invalid queries', () => {
    expect(code(validPackage({ snapshot: '!!!not-base64!!!' }))).toBe('PROJECT_SNAPSHOT');
    expect(code(validPackage({ queries: [{ title: '', sql: 'SELECT 1' }] }))).toBe('PROJECT_QUERIES');
    expect(code(validPackage({ queries: 'nope' }))).toBe('PROJECT_QUERIES');
  });

  it('rejects oversized packages', () => {
    expect(code(validPackage())).toBe('none');
    expect(() => decodePackage(validPackage(), 10)).toThrow(PackageError);
  });

  it('round-trips base64 helpers', () => {
    const bytes = sqliteBytes(500);
    expect(Array.from(base64ToBytes(btoa(String.fromCharCode(...bytes))))).toEqual(
      Array.from(bytes),
    );
  });
});
