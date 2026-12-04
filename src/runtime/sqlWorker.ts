import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
// Self-hosted wasm: bundled by Vite, never fetched from a CDN (§9.1 L495).
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { LIMITS } from './limits';
import { executeSql, introspect } from './sqlCore';
import { runCheck } from '../eval/runCheck';
import type { InitMsg, Limits, WorkerRequest, WorkerResponse } from './protocol';

interface WorkerScope {
  postMessage(message: WorkerResponse): void;
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
}

const ctx = self as unknown as WorkerScope;

let SQL: SqlJsStatic | undefined;
let session: Database | undefined;
let seedBytes: Uint8Array | undefined;
let limits: Limits = LIMITS;

function post(message: WorkerResponse): void {
  ctx.postMessage(message);
}

async function handleInit(msg: InitMsg): Promise<void> {
  limits = msg.limits ?? LIMITS;
  SQL ??= await initSqlJs({ locateFile: () => wasmUrl });
  session?.close();
  session = msg.seed.kind === 'bytes' ? new SQL.Database(msg.seed.bytes) : new SQL.Database();
  if (msg.seed.kind === 'sql') session.run(msg.seed.sql);
  seedBytes = session.export();
  const version = String(
    session.exec('SELECT sqlite_version()')[0]?.values[0]?.[0] ?? 'unknown',
  );
  post({ type: 'ready', sqliteVersion: version, tables: introspect(session) });
}

function requireSession(): Database {
  if (!session) throw new Error('worker not initialised');
  return session;
}

/** Rebuild the session database from the seed captured at init (FR-06, AC-10). */
function resetSession(): void {
  if (!SQL || !seedBytes) throw new Error('seed unavailable');
  session?.close();
  session = new SQL.Database(seedBytes);
}

ctx.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  void (async () => {
    try {
      switch (msg.type) {
        case 'init':
          await handleInit(msg);
          return;
        case 'run': {
          const result = executeSql(requireSession(), msg.sql, {
            limits,
            deadline: Date.now() + limits.timeoutMs,
          });
          post({ type: 'result', id: msg.id, result });
          return;
        }
        case 'reset': {
          resetSession();
          post({
            type: 'result',
            id: msg.id,
            result: executeSql(requireSession(), '', { limits }),
          });
          return;
        }
        case 'snapshot': {
          post({ type: 'snapshotResult', id: msg.id, bytes: requireSession().export() });
          return;
        }
        case 'ping': {
          post({ type: 'pong', id: msg.id });
          return;
        }
        case 'schema': {
          post({ type: 'schemaResult', id: msg.id, tables: introspect(requireSession()) });
          return;
        }
        case 'check': {
          if (!SQL) throw new Error('sql.js not ready');
          const result = runCheck({ sql: msg.sql, spec: msg.spec, SQL, limits });
          post({ type: 'checkResult', id: msg.id, result });
          return;
        }
        default: {
          const exhaustive: never = msg;
          void exhaustive;
        }
      }
    } catch (err) {
      const id = 'id' in msg ? msg.id : '';
      post({
        type: 'failure',
        id,
        code: 'WORKER_CRASH',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  })();
};
