import { HARD_KILL_GRACE_MS, LIMITS } from './limits';
import type {
  CheckResult,
  CheckSpec,
  Limits,
  ReadyMsg,
  RunResult,
  Seed,
  TableInfo,
  WorkerRequest,
  WorkerResponse,
} from './protocol';

export class RuntimeError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'RuntimeError';
  }
}

interface Pending {
  resolve: (value: WorkerResponse) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const INIT_TIMEOUT_MS = 15_000;

/**
 * Owns the Worker lifecycle. The clock that kills a runaway query lives here,
 * because sql.js runs synchronously inside the worker and cannot be interrupted
 * from within (WORKER-PROTOCOL §5.6).
 */
export class SqlWorkerClient {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private pending = new Map<string, Pending>();
  private chain: Promise<unknown> = Promise.resolve();
  private seq = 0;
  private disposed = false;
  private lastSnapshot: Uint8Array | null = null;

  tables: TableInfo[] = [];
  sqliteVersion = 'unknown';

  constructor(
    private readonly seed: Seed,
    private readonly limits: Limits = LIMITS,
  ) {}

  static async create(seed: Seed, limits: Limits = LIMITS): Promise<SqlWorkerClient> {
    const client = new SqlWorkerClient(seed, limits);
    await client.ensureReady();
    return client;
  }

  /* ------------------------------ public API ------------------------------ */

  run(sql: string): Promise<RunResult> {
    return this.enqueue(async () => {
      await this.ensureReady();
      const response = await this.send({
        type: 'run',
        id: this.nextId(),
        sql,
      });
      return (response as { result: RunResult }).result;
    });
  }

  check(sql: string, spec: CheckSpec): Promise<CheckResult> {
    return this.enqueue(async () => {
      await this.ensureReady();
      // A check clones databases per fixture and can take a few timeouts.
      const response = await this.send(
        { type: 'check', id: this.nextId(), sql, spec },
        this.limits.timeoutMs * (spec.fixtures.length + 1) + HARD_KILL_GRACE_MS,
      );
      return (response as { result: CheckResult }).result;
    });
  }

  async reset(): Promise<void> {
    await this.enqueue(async () => {
      await this.ensureReady();
      this.lastSnapshot = null;
      await this.send({ type: 'reset', id: this.nextId() });
    });
  }

  /** Re-read schema after DDL (e.g. a CSV import). */
  async schema(): Promise<TableInfo[]> {
    return this.enqueue(async () => {
      await this.ensureReady();
      const response = await this.send({ type: 'schema', id: this.nextId() });
      const tables = (response as { tables: TableInfo[] }).tables;
      this.tables = tables;
      return tables;
    });
  }

  /** Capture the current session database; also becomes the recovery point. */
  async snapshot(): Promise<Uint8Array> {
    return this.enqueue(async () => {
      await this.ensureReady();
      const response = await this.send(
        { type: 'snapshot', id: this.nextId() },
        INIT_TIMEOUT_MS,
      );
      const bytes = (response as { bytes: Uint8Array }).bytes;
      this.lastSnapshot = bytes;
      return bytes;
    });
  }

  dispose(): void {
    this.disposed = true;
    this.terminate();
    this.rejectAll(new RuntimeError('WORKER_CRASH', 'Runtime ditutup'));
  }

  /* ------------------------------ internals ------------------------------ */

  private nextId(): string {
    this.seq += 1;
    return `r${this.seq}`;
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.chain.then(task, task);
    this.chain = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private ensureReady(): Promise<void> {
    if (this.disposed) {
      return Promise.reject(new RuntimeError('WORKER_CRASH', 'Runtime sudah ditutup'));
    }
    if (!this.worker) this.ready = this.spawn();
    return this.ready ?? Promise.resolve();
  }

  private spawn(): Promise<void> {
    const worker = new Worker(new URL('./sqlWorker.ts', import.meta.url), {
      type: 'module',
    });
    this.worker = worker;

    const ready = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new RuntimeError('WORKER_CRASH', 'Worker gagal siap dalam 15 detik'));
        this.terminate();
      }, INIT_TIMEOUT_MS);
      this.initHandlers = {
        resolve: () => {
          clearTimeout(timer);
          resolve();
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      };
    });

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.onMessage(event.data);
    worker.onerror = (event) => {
      this.initHandlers?.reject(new RuntimeError('WORKER_CRASH', event.message));
      this.rejectAll(new RuntimeError('WORKER_CRASH', 'Worker berhenti tak terduga'));
      this.terminate();
    };

    const seed: Seed = this.lastSnapshot
      ? { kind: 'bytes', bytes: this.lastSnapshot }
      : this.seed;
    const init: WorkerRequest = { type: 'init', seed, limits: this.limits };
    worker.postMessage(init);
    return ready;
  }

  private initHandlers: { resolve: () => void; reject: (error: Error) => void } | null = null;

  private onMessage(message: WorkerResponse): void {
    if (message.type === 'ready') {
      this.tables = (message as ReadyMsg).tables;
      this.sqliteVersion = message.sqliteVersion;
      this.initHandlers?.resolve();
      this.initHandlers = null;
      return;
    }
    if (message.type === 'failure') {
      const pending = this.pending.get(message.id);
      if (pending) {
        clearTimeout(pending.timer);
        this.pending.delete(message.id);
        pending.reject(new RuntimeError(message.code, message.message));
      }
      return;
    }
    const pending = this.pending.get(message.id);
    if (!pending) return;
    clearTimeout(pending.timer);
    this.pending.delete(message.id);
    pending.resolve(message);
  }

  private send(message: WorkerRequest, timeoutMs?: number): Promise<WorkerResponse> {
    const id = (message as { id?: string }).id;
    if (!id) return Promise.reject(new RuntimeError('WORKER_CRASH', 'Pesan tanpa id'));
    const wait = timeoutMs ?? this.limits.timeoutMs + HARD_KILL_GRACE_MS;
    return new Promise<WorkerResponse>((resolve, reject) => {
      const timer = setTimeout(() => this.onHardTimeout(id, wait), wait);
      this.pending.set(id, { resolve, reject, timer });
      this.worker?.postMessage(message);
    });
  }

  /** Query exceeded its budget: kill the worker, recover from the last snapshot. */
  private onHardTimeout(id: string, waitedMs: number): void {
    const pending = this.pending.get(id);
    this.pending.delete(id);
    this.initHandlers?.reject(new RuntimeError('TIMEOUT', 'Worker tidak merespons'));
    this.initHandlers = null;
    this.rejectAll(
      new RuntimeError(
        'TIMEOUT',
        `Query melewati batas ${Math.round(waitedMs)} ms dan dihentikan.`,
      ),
    );
    pending?.reject(
      new RuntimeError('TIMEOUT', `Query melewati batas ${Math.round(waitedMs)} ms.`),
    );
    this.terminate();
  }

  private rejectAll(error: Error): void {
    for (const [, pending] of this.pending) {
      clearTimeout(pending.timer);
      pending.reject(error);
    }
    this.pending.clear();
  }

  private terminate(): void {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
  }
}
