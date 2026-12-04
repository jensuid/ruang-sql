import initSqlJs, { type SqlJsStatic } from 'sql.js';
import path from 'node:path';

let cached: SqlJsStatic | null = null;

/** sql.js in Node: wasm is read from the installed package, never from a CDN. */
export async function loadSqlJs(): Promise<SqlJsStatic> {
  if (cached) return cached;
  cached = await initSqlJs({
    locateFile: (file) => path.resolve(process.cwd(), 'node_modules/sql.js/dist', file),
  });
  return cached;
}

export async function newDb(seedSql?: string) {
  const SQL = await loadSqlJs();
  const db = new SQL.Database();
  if (seedSql) db.run(seedSql);
  return db;
}
