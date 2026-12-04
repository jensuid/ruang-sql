import { describe, expect, it } from 'vitest';
import { compareColumns, compareRows, canonicalCell } from './compare';

const rows = (...values: (string | number | null)[][]) => values;

describe('canonicalCell', () => {
  it('keeps types distinct', () => {
    expect(canonicalCell(10)).not.toBe(canonicalCell('10'));
    expect(canonicalCell(null)).toBe('null');
    expect(canonicalCell(1)).toBe(canonicalCell(1.0));
  });
});

describe('compareColumns', () => {
  it('always checks the count', () => {
    const diff = compareColumns(['a', 'b'], ['a'], { expectNames: false });
    expect(diff.ok).toBe(false);
    expect(diff.code).toBe('EVAL_COLUMN_COUNT');
  });

  it('ignores names when the task does not require them', () => {
    expect(compareColumns(['x'], ['nama'], { expectNames: false }).ok).toBe(true);
  });

  it('checks names in order when required', () => {
    expect(compareColumns(['nama'], ['nama'], { expectNames: true }).ok).toBe(true);
    const wrongOrder = compareColumns(['kota', 'nama'], ['nama', 'kota'], { expectNames: true });
    expect(wrongOrder.code).toBe('EVAL_COLUMN_ORDER');
  });

  it('prefers explicit names over solution names', () => {
    const diff = compareColumns(['alias'], ['nama'], { expectNames: false, names: ['nama'] });
    expect(diff.code).toBe('EVAL_COLUMN_NAME');
  });
});

describe('compareRows', () => {
  it('compares as a multiset, preserving duplicates', () => {
    const diff = compareRows(rows([1], [1], [2]), rows([1], [2]), { order: 'any' });
    expect(diff.ok).toBe(false);
    expect(diff.code).toBe('EVAL_ROWS_EXTRA');
  });

  it('never treats NULL as an empty string', () => {
    const diff = compareRows(rows([null]), rows(['']), { order: 'any' });
    expect(diff.ok).toBe(false);
    expect(diff.code).toBe('EVAL_ROWS_VALUE');
  });

  it('detects missing rows', () => {
    const diff = compareRows(rows([1]), rows([1], [2]), { order: 'any' });
    expect(diff.code).toBe('EVAL_ROWS_MISSING');
  });

  it('reports duplicate multiplicity problems distinctly', () => {
    const diff = compareRows(rows([1], [1], [2]), rows([1], [2], [3]), { order: 'any' });
    expect(diff.ok).toBe(false);
  });

  it('ignores order by default', () => {
    expect(compareRows(rows([2], [1]), rows([1], [2]), { order: 'any' }).ok).toBe(true);
  });

  it('enforces order only when required', () => {
    const diff = compareRows(rows([2], [1]), rows([1], [2]), { order: 'required' });
    expect(diff.code).toBe('EVAL_ORDER');
  });

  it('reports a value diff, not an order diff, when the set differs', () => {
    const diff = compareRows(rows([9], [1]), rows([1], [2]), { order: 'required' });
    expect(diff.code).toBe('EVAL_ROWS_VALUE');
  });

  it('treats numeric and text differently', () => {
    expect(compareRows(rows([10]), rows(['10']), { order: 'any' }).ok).toBe(false);
  });
});
