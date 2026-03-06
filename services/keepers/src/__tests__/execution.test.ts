// ═══════════════════════════════════════════════════════════════
// Test Suite — Execution Utilities (idempotency, retry)
// ═══════════════════════════════════════════════════════════════

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { withIdempotency, withRetry, cleanupExecutionLog } from '../utils/execution';

describe('withIdempotency', () => {
  beforeEach(() => {
    cleanupExecutionLog();
  });

  it('executes function on first call', async () => {
    const fn = vi.fn().mockResolvedValue('result');
    const result = await withIdempotency('test-key-1', fn);
    expect(fn).toHaveBeenCalledOnce();
    expect(result).toBe('result');
  });

  it('skips duplicate call within window', async () => {
    const fn = vi.fn().mockResolvedValue('result');
    await withIdempotency('test-key-2', fn);
    const result2 = await withIdempotency('test-key-2', fn);

    expect(fn).toHaveBeenCalledOnce(); // Only first call executes
    expect(result2).toBeUndefined();
  });

  it('allows call after window expires', async () => {
    const fn = vi.fn().mockResolvedValue('result');
    await withIdempotency('test-key-3', fn, 10); // 10ms window

    await new Promise((r) => setTimeout(r, 20)); // Wait past window

    await withIdempotency('test-key-3', fn, 10);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('different keys are independent', async () => {
    const fn1 = vi.fn().mockResolvedValue('a');
    const fn2 = vi.fn().mockResolvedValue('b');

    await withIdempotency('key-a', fn1);
    await withIdempotency('key-b', fn2);

    expect(fn1).toHaveBeenCalledOnce();
    expect(fn2).toHaveBeenCalledOnce();
  });
});

describe('withRetry', () => {
  it('returns on first success', async () => {
    const fn = vi.fn().mockResolvedValue('ok');
    const result = await withRetry(fn, 3, 10);
    expect(fn).toHaveBeenCalledOnce();
    expect(result).toBe('ok');
  });

  it('retries on failure and succeeds', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail 1'))
      .mockRejectedValueOnce(new Error('fail 2'))
      .mockResolvedValue('ok');

    const result = await withRetry(fn, 3, 10);
    expect(fn).toHaveBeenCalledTimes(3);
    expect(result).toBe('ok');
  });

  it('throws after exhausting retries', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('persistent failure'));

    await expect(withRetry(fn, 3, 10)).rejects.toThrow('persistent failure');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('respects custom delay', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('ok');

    const start = Date.now();
    await withRetry(fn, 2, 50);
    const elapsed = Date.now() - start;

    // Should have waited at least ~50ms for the retry
    expect(elapsed).toBeGreaterThanOrEqual(40);
  });
});
