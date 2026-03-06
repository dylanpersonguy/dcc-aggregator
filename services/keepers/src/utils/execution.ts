// ═══════════════════════════════════════════════════════════════
// Keeper — Idempotent execution guard & retry logic
// ═══════════════════════════════════════════════════════════════

import { Logger } from './logger';

const logger = new Logger('execution-guard');

/** Tracks recent executions to prevent duplicate runs */
const executionLog = new Map<string, number>();
const DEDUP_WINDOW_MS = 30_000; // 30 seconds

/**
 * Idempotent execution guard.
 * Prevents the same job from running concurrently or within a dedup window.
 */
export function withIdempotency(jobId: string): { canRun: boolean; release: () => void } {
  const lastRun = executionLog.get(jobId);
  const now = Date.now();

  if (lastRun && now - lastRun < DEDUP_WINDOW_MS) {
    logger.debug('Skipping duplicate execution', { jobId, lastRunMs: now - lastRun });
    return { canRun: false, release: () => {} };
  }

  executionLog.set(jobId, now);

  return {
    canRun: true,
    release: () => {
      // Allow re-execution after release
    },
  };
}

/**
 * Retry wrapper with exponential backoff.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  opts: {
    maxRetries?: number;
    baseDelayMs?: number;
    maxDelayMs?: number;
    jobId?: string;
  } = {},
): Promise<T> {
  const maxRetries = opts.maxRetries ?? 3;
  const baseDelay = opts.baseDelayMs ?? 1000;
  const maxDelay = opts.maxDelayMs ?? 30_000;
  const jobId = opts.jobId ?? 'unknown';

  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      if (attempt === maxRetries) break;

      const delay = Math.min(baseDelay * 2 ** attempt, maxDelay);
      logger.warn('Retrying after error', {
        jobId,
        attempt: attempt + 1,
        maxRetries,
        delayMs: delay,
        error: lastError.message,
      });

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/**
 * Cleanup old entries from execution log.
 */
export function cleanupExecutionLog(): void {
  const now = Date.now();
  for (const [key, ts] of executionLog.entries()) {
    if (now - ts > DEDUP_WINDOW_MS * 10) {
      executionLog.delete(key);
    }
  }
}
