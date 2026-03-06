// ═══════════════════════════════════════════════════════════════
// Test Suite — Key Schema
// Validates key generation matches RIDE contract expectations
// ═══════════════════════════════════════════════════════════════

import { describe, it, expect } from 'vitest';
import { keys } from '../src/utils/keys';

describe('keys', () => {
  const vaultId = '3N9abc123def456';
  const addr = '3Mxyz789ghi012';

  it('vault.totalAssets', () => {
    expect(keys.vault.totalAssets(vaultId)).toBe(`vault:totalAssets:${vaultId}`);
  });

  it('vault.totalShares', () => {
    expect(keys.vault.totalShares(vaultId)).toBe(`vault:totalShares:${vaultId}`);
  });

  it('vault.sharePrice', () => {
    expect(keys.vault.sharePrice(vaultId)).toBe(`vault:sharePrice:${vaultId}`);
  });

  it('vault.userShares', () => {
    expect(keys.vault.userShares(vaultId, addr)).toBe(
      `vault:userShares:${vaultId}:${addr}`,
    );
  });

  it('vault.strategy', () => {
    expect(keys.vault.strategy(vaultId)).toBe(`vault:strategy:${vaultId}`);
  });

  it('vault.paused', () => {
    expect(keys.vault.paused(vaultId)).toBe(`vault:paused:${vaultId}`);
  });

  it('vault.emergency', () => {
    expect(keys.vault.emergency(vaultId)).toBe(`vault:emergency:${vaultId}`);
  });

  it('role key', () => {
    expect(keys.role('admin', addr)).toBe(`role:admin:${addr}`);
  });

  it('registry.vaultActive', () => {
    expect(keys.registry.vaultActive(vaultId)).toBe(`vault:active:${vaultId}`);
  });

  it('strategy.healthCode', () => {
    expect(keys.strategy.healthCode(vaultId)).toBe(`strategy:healthCode:${vaultId}`);
  });
});
