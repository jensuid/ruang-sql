import { useEffect, useState } from 'react';
import { RuntimeError, SqlWorkerClient } from '../runtime/client';
import type { Seed, TableInfo } from '../runtime/protocol';

type Status = 'idle' | 'loading' | 'ready' | 'error';

export interface WorkerState {
  client: SqlWorkerClient | null;
  tables: TableInfo[];
  status: Status;
  error: string | null;
  timeout: boolean;
  refreshTables: () => Promise<void>;
}

/** Create a worker for one context (mission sandbox or explore project). */
export function useSqlWorker(seed: Seed | null, datasetKey = ''): WorkerState {
  const [state, setState] = useState<WorkerState>({
    client: null,
    tables: [],
    status: 'idle',
    error: null,
    timeout: false,
    refreshTables: async () => undefined,
  });
  const seedKey = seed
    ? `${datasetKey}|${seed.kind === 'bytes' ? `bytes:${seed.bytes.length}` : `sql:${seed.sql.length}`}`
    : 'none';

  useEffect(() => {
    if (!seed) {
      setState((prev) => ({ ...prev, client: null, tables: [], status: 'loading', error: null }));
      return;
    }
    let cancelled = false;
    let created: SqlWorkerClient | null = null;
    setState((prev) => ({ ...prev, status: 'loading', error: null, timeout: false }));

    SqlWorkerClient.create(seed)
      .then((client) => {
        if (cancelled) {
          client.dispose();
          return;
        }
        created = client;
        setState({
          client,
          tables: client.tables,
          status: 'ready',
          error: null,
          timeout: false,
          refreshTables: async () => {
            const tables = await client.schema();
            setState((prev) => ({ ...prev, tables }));
          },
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : String(error);
        setState((prev) => ({
          ...prev,
          client: null,
          tables: [],
          status: 'error',
          error: message,
          timeout: error instanceof RuntimeError && error.code === 'TIMEOUT',
        }));
      });

    return () => {
      cancelled = true;
      created?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedKey]);

  return state;
}
