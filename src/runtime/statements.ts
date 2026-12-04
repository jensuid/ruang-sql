/**
 * SQL statement splitting.
 *
 * Splits on top-level `;` only, respecting:
 *  - single quotes (with '' escape), double quotes, backticks, [brackets]
 *  - `-- line` and `/* block *\/` comments
 *  - CREATE TRIGGER … BEGIN … END; bodies, including CASE … END inside them
 *
 * The result is deliberately conservative: a fragment is only emitted when it
 * contains a non-comment token.
 */

export interface SqlFragment {
  sql: string;
  start: number;
  end: number;
}

const WORD = /[A-Za-z0-9_$]/;

export function splitStatements(input: string): SqlFragment[] {
  const out: SqlFragment[] = [];
  let start = -1;
  let i = 0;

  let inSingle = false;
  let inDouble = false;
  let inBacktick = false;
  let inBracket = false;
  let inLine = false;
  let inBlock = false;

  let triggerDepth = 0;
  let caseDepth = 0;
  let sawCreate = false;
  let sawTrigger = false;

  const push = (endExclusive: number): void => {
    if (start < 0) return;
    const raw = input.slice(start, endExclusive);
    const sql = raw.trim();
    if (sql.length > 0) out.push({ sql, start, end: endExclusive });
    start = -1;
    triggerDepth = 0;
    caseDepth = 0;
    sawCreate = false;
    sawTrigger = false;
  };

  while (i < input.length) {
    const ch = input[i]!;
    const next = input[i + 1];

    if (inLine) {
      if (ch === '\n') inLine = false;
      i += 1;
      continue;
    }
    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false;
        i += 2;
      } else i += 1;
      continue;
    }
    if (inSingle) {
      if (ch === "'" && next === "'") {
        i += 2;
      } else if (ch === "'") {
        inSingle = false;
        i += 1;
      } else i += 1;
      continue;
    }
    if (inDouble) {
      if (ch === '"' && next === '"') i += 2;
      else if (ch === '"') {
        inDouble = false;
        i += 1;
      } else i += 1;
      continue;
    }
    if (inBacktick) {
      if (ch === '`') inBacktick = false;
      i += 1;
      continue;
    }
    if (inBracket) {
      if (ch === ']') inBracket = false;
      i += 1;
      continue;
    }

    if (ch === '-' && next === '-') {
      inLine = true;
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlock = true;
      i += 2;
      continue;
    }
    if (ch === "'") {
      if (start < 0) start = i;
      inSingle = true;
      i += 1;
      continue;
    }
    if (ch === '"') {
      if (start < 0) start = i;
      inDouble = true;
      i += 1;
      continue;
    }
    if (ch === '`') {
      if (start < 0) start = i;
      inBacktick = true;
      i += 1;
      continue;
    }
    if (ch === '[') {
      if (start < 0) start = i;
      inBracket = true;
      i += 1;
      continue;
    }

    if (ch === ';') {
      if (triggerDepth === 0) push(i);
      i += 1;
      continue;
    }

    if (WORD.test(ch)) {
      let j = i;
      while (j < input.length && WORD.test(input[j]!)) j += 1;
      const word = input.slice(i, j).toUpperCase();
      if (start < 0) {
        start = i;
        sawCreate = false;
        sawTrigger = false;
      }
      if (word === 'CREATE') sawCreate = true;
      if (word === 'TRIGGER' && sawCreate) sawTrigger = true;
      if (word === 'CASE' && triggerDepth > 0) caseDepth += 1;
      if (word === 'BEGIN' && sawTrigger) triggerDepth += 1;
      if (word === 'END' && triggerDepth > 0) {
        if (caseDepth > 0) caseDepth -= 1;
        else triggerDepth -= 1;
      }
      i = j;
      continue;
    }

    if (start < 0 && !/\s/.test(ch)) start = i;
    i += 1;
  }

  push(input.length);
  return out;
}

/** Split and return only the SQL text (convenience for tests and tooling). */
export function splitSql(input: string): string[] {
  return splitStatements(input).map((f) => f.sql);
}
