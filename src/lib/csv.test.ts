import { describe, expect, it } from 'vitest';
import { detectDelimiter, inferType, normaliseHeader, parseCsv, planImport } from './csvImport';
import { toCsv, neutraliseFormula } from './csv';

describe('delimiter detection', () => {
  it('detects comma, semicolon and tab', () => {
    expect(detectDelimiter('a,b,c\n1,2,3')).toBe(',');
    expect(detectDelimiter('a;b;c\n1;2;3')).toBe(';');
    expect(detectDelimiter('a\tb\tc\n1\t2\t3')).toBe('\t');
  });

  it('ignores delimiters inside quotes', () => {
    expect(detectDelimiter('"a;b";c\n"x;y";z')).toBe(';');
  });
});

describe('parseCsv', () => {
  it('handles quoted fields, doubled quotes and embedded newlines', () => {
    const rows = parseCsv('nama,catatan\n"Anisa, S.","baris\nkedua"\nBima,"kata ""kutip"""');
    expect(rows).toEqual([
      ['nama', 'catatan'],
      ['Anisa, S.', 'baris\nkedua'],
      ['Bima', 'kata "kutip"'],
    ]);
  });

  it('handles CRLF and skips blank lines', () => {
    expect(parseCsv('a,b\r\n1,2\r\n\r\n3,4\r\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
      ['3', '4'],
    ]);
  });

  it('keeps empty trailing cells', () => {
    expect(parseCsv('a,b\n1,')).toEqual([
      ['a', 'b'],
      ['1', ''],
    ]);
  });
});

describe('headers and types', () => {
  it('strips BOM and disambiguates duplicates', () => {
    expect(normaliseHeader(['\uFEFFnama', 'nama', 'kota'])).toEqual(['nama', 'nama_2', 'kota']);
  });

  it('normalises unsafe characters', () => {
    expect(normaliseHeader(['Total (Rp)', '', 'a-b'])).toEqual(['Total_Rp', 'kolom_2', 'a_b']);
  });

  it('infers INTEGER, REAL and TEXT', () => {
    expect(inferType(['1', '2', ''])).toBe('INTEGER');
    expect(inferType(['1.5', '-2', '3.25'])).toBe('REAL');
    expect(inferType(['1', 'dua'])).toBe('TEXT');
    expect(inferType([''])).toBe('TEXT');
  });
});

describe('planImport', () => {
  const csv = '\uFEFFnama;total;catatan\nAnisa;1250.5;ok\nBima;90;\n';

  it('detects the delimiter, strips BOM and quotes identifiers', () => {
    const plan = planImport(csv, { table: 'pesanan impor' });
    expect(plan.table).toBe('pesanan impor');
    expect(plan.header).toEqual(['nama', 'total', 'catatan']);
    expect(plan.sql).toContain('CREATE TABLE "pesanan impor"');
    expect(plan.sql).toContain('"total" REAL');
    expect(plan.warnings.some((w) => w.includes('BOM'))).toBe(true);
    const dashed = planImport('a\n1\n', { table: 'x-y' });
    expect(dashed.warnings.some((w) => w.includes('karakter khusus'))).toBe(true);
  });

  it('writes empty cells as NULL, never as empty string', () => {
    const plan = planImport(csv, { table: 't' });
    expect(plan.sql).toContain("'Bima', 90, NULL");
  });

  it('escapes single quotes in values', () => {
    const plan = planImport("nama\nO'Neil\n", { table: 't' });
    expect(plan.sql).toContain("'O''Neil'");
  });

  it('rejects inconsistent column counts', () => {
    expect(() => planImport('a,b\n1,2,3\n', { table: 't' })).toThrow(/kolom/);
  });

  it('rejects empty files', () => {
    expect(() => planImport('', { table: 't' })).toThrow(/kosong/);
  });

  it('supports files without a header', () => {
    const plan = planImport('1,2\n3,4\n', { table: 't', hasHeader: false });
    expect(plan.header).toEqual(['kolom_1', 'kolom_2']);
    expect(plan.rows).toHaveLength(2);
  });
});

describe('csv export', () => {
  it('neutralises formula-leading strings', () => {
    expect(neutraliseFormula('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(neutraliseFormula('+1')).toBe("'+1");
    expect(neutraliseFormula('-1')).toBe("'-1");
    expect(neutraliseFormula('@cmd')).toBe("'@cmd");
    expect(neutraliseFormula('biasa')).toBe('biasa');
  });

  it('quotes cells with commas, quotes and newlines', () => {
    const csv = toCsv(['nama', 'catatan'], [['Anisa, S.', 'baris\nkedua'], [null, 1]]);
    expect(csv).toContain('"Anisa, S."');
    expect(csv).toContain('"baris\nkedua"');
    expect(csv.endsWith(',1\r\n')).toBe(true);
  });
});
