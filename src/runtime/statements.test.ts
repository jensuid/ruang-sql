import { describe, expect, it } from 'vitest';
import { splitSql, splitStatements } from './statements';

describe('splitStatements', () => {
  it('splits simple statements and drops the trailing empty fragment', () => {
    expect(splitSql('SELECT 1; SELECT 2;')).toEqual(['SELECT 1', 'SELECT 2']);
  });

  it('ignores semicolons inside single-quoted strings', () => {
    expect(splitSql("SELECT 'a;b' AS x; SELECT 2")).toEqual(["SELECT 'a;b' AS x", 'SELECT 2']);
  });

  it('handles doubled single quotes as an escape', () => {
    expect(splitSql("SELECT 'it''s; fine'; SELECT 2")).toEqual([
      "SELECT 'it''s; fine'",
      'SELECT 2',
    ]);
  });

  it('ignores semicolons in line comments (leading comments are dropped)', () => {
    expect(splitSql('-- a; b\nSELECT 1; SELECT 2')).toEqual(['SELECT 1', 'SELECT 2']);
  });

  it('ignores semicolons in block comments (leading comments are dropped)', () => {
    expect(splitSql('/* a; b */ SELECT 1;')).toEqual(['SELECT 1']);
  });

  it('handles quoted identifiers', () => {
    expect(splitSql('SELECT "a;b" FROM t; SELECT 2')).toEqual([
      'SELECT "a;b" FROM t',
      'SELECT 2',
    ]);
    expect(splitSql('SELECT [a;b] FROM t')).toEqual(['SELECT [a;b] FROM t']);
    expect(splitSql('SELECT `a;b` FROM t')).toEqual(['SELECT `a;b` FROM t']);
  });

  it('keeps CREATE TRIGGER bodies intact', () => {
    const sql =
      'CREATE TRIGGER t AFTER INSERT ON a BEGIN UPDATE a SET x = 1; END; SELECT 1;';
    expect(splitSql(sql)).toEqual([
      'CREATE TRIGGER t AFTER INSERT ON a BEGIN UPDATE a SET x = 1; END',
      'SELECT 1',
    ]);
  });

  it('handles CASE ... END inside a trigger body', () => {
    const sql =
      'CREATE TRIGGER t AFTER INSERT ON a BEGIN SELECT CASE WHEN 1 THEN 1 ELSE 2 END; END; SELECT 9';
    expect(splitSql(sql)).toHaveLength(2);
    expect(splitSql(sql)[1]).toBe('SELECT 9');
  });

  it('treats transaction BEGIN/COMMIT as separate statements', () => {
    expect(splitSql('BEGIN; INSERT INTO t VALUES (1); COMMIT;')).toEqual([
      'BEGIN',
      'INSERT INTO t VALUES (1)',
      'COMMIT',
    ]);
  });

  it('returns empty for blank or comment-only input', () => {
    expect(splitSql('   ')).toEqual([]);
    expect(splitSql('-- nothing here')).toEqual([]);
    expect(splitSql('/* nothing */')).toEqual([]);
    expect(splitSql(';;;')).toEqual([]);
  });

  it('reports source offsets', () => {
    const [fragment] = splitStatements('  SELECT 1');
    expect(fragment?.start).toBe(2);
    expect(fragment?.end).toBe(10);
  });
});
