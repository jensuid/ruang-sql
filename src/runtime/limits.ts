import type { Limits } from './protocol';

/**
 * Named limits with provenance. Every number here is traceable to the spec.
 * Do not tune these without a QA-EVIDENCE row.
 */
export const LIMITS: Limits = {
  /** §09 L476: "Timeout awal 5 detik untuk misi" */
  timeoutMs: 5000,
  /** §09 L477: "preview maksimum 200–500 baris" → 500 chosen */
  maxRows: 500,
  /** §09 L489: cap bytes shipped to the UI, not only rendered rows → 2 MB */
  maxBytes: 2 * 1024 * 1024,
};

/** Extra time the main thread waits before killing the worker (clock skew + transfer). */
export const HARD_KILL_GRACE_MS = 250;

/** Worker-side watchdog: checked between statements, never inside one. */
export function isExpired(deadline: number): boolean {
  return Date.now() > deadline;
}
