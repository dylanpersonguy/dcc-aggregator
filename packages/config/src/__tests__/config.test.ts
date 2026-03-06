// ═══════════════════════════════════════════════════════════════
// Test Suite — Config Package
// ═══════════════════════════════════════════════════════════════

import { describe, it, expect } from 'vitest';
import {
  PRECISION_8,
  BPS_BASE,
  DEAD_SHARES,
  DEFAULT_MANAGEMENT_FEE_BPS,
  MAX_MANAGEMENT_FEE_BPS,
  VAULT_TYPE_RISK,
  VAULT_TYPES,
  getNetwork,
  KEEPER_DEFAULTS,
} from '../src/index';

describe('@dcc-agg/config constants', () => {
  it('PRECISION_8 is 10^8', () => {
    expect(PRECISION_8).toBe(100_000_000n);
  });

  it('BPS_BASE is 10000', () => {
    expect(BPS_BASE).toBe(10_000n);
  });

  it('DEAD_SHARES is 1000', () => {
    expect(DEAD_SHARES).toBe(1000n);
  });

  it('fee defaults are within caps', () => {
    expect(DEFAULT_MANAGEMENT_FEE_BPS).toBeLessThanOrEqual(MAX_MANAGEMENT_FEE_BPS);
  });

  it('all vault types have a risk level', () => {
    for (const vt of VAULT_TYPES) {
      expect(VAULT_TYPE_RISK[vt]).toBeDefined();
      expect(['low', 'medium', 'high']).toContain(VAULT_TYPE_RISK[vt]);
    }
  });
});

describe('getNetwork', () => {
  it('returns testnet config', () => {
    const net = getNetwork('testnet');
    expect(net.chainId).toBe('T');
    expect(net.nodeUrl).toContain('testnet');
  });

  it('returns mainnet config', () => {
    const net = getNetwork('mainnet');
    expect(net.chainId).toBe('D');
  });

  it('returns local config', () => {
    const net = getNetwork('local');
    expect(net.chainId).toBe('L');
    expect(net.nodeUrl).toContain('localhost');
  });

  it('throws for unknown network', () => {
    expect(() => getNetwork('invalid')).toThrow('Unknown network');
  });
});

describe('KEEPER_DEFAULTS', () => {
  it('harvest interval > 0', () => {
    expect(KEEPER_DEFAULTS.harvestIntervalMs).toBeGreaterThan(0);
  });

  it('retry attempts > 0', () => {
    expect(KEEPER_DEFAULTS.retryAttempts).toBeGreaterThan(0);
  });

  it('min profit threshold is positive bigint', () => {
    expect(KEEPER_DEFAULTS.minProfitThreshold).toBeGreaterThan(0n);
  });
});
