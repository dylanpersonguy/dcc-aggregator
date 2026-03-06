// ═══════════════════════════════════════════════════════════════
// Test Suite — Vault Client
// Unit tests for vault client methods with mocked node client
// ═══════════════════════════════════════════════════════════════

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { VaultClient } from '../src/vault/vault-client';
import type { NodeClient } from '../src/client/node-client';

const P = 100_000_000n;

function createMockNode(): NodeClient {
  return {
    queryData: vi.fn(),
    queryDataMulti: vi.fn(),
    getBalance: vi.fn(),
    broadcast: vi.fn(),
    waitForTx: vi.fn(),
    buildInvokeScript: vi.fn(),
  } as unknown as NodeClient;
}

describe('VaultClient', () => {
  let mockNode: NodeClient;
  let client: VaultClient;
  const registryAddr = '3NRegistry';
  const vaultAddr = '3NVault1';

  beforeEach(() => {
    mockNode = createMockNode();
    client = new VaultClient(mockNode, registryAddr);
  });

  describe('getVaultState', () => {
    it('returns parsed vault state from on-chain data', async () => {
      const queryFn = mockNode.queryData as ReturnType<typeof vi.fn>;
      queryFn
        .mockResolvedValueOnce({ value: Number(100n * P) })  // totalAssets
        .mockResolvedValueOnce({ value: Number(100n * P) })  // totalShares
        .mockResolvedValueOnce({ value: Number(P) })          // sharePrice
        .mockResolvedValueOnce({ value: Number(80n * P) })   // idleAssets
        .mockResolvedValueOnce({ value: Number(20n * P) })   // strategyAssets
        .mockResolvedValueOnce({ value: Number(P) })          // highWaterMark
        .mockResolvedValueOnce({ value: 200 })                // managementFeeBps
        .mockResolvedValueOnce({ value: 1000 })               // performanceFeeBps
        .mockResolvedValueOnce({ value: 10 })                 // withdrawFeeBps
        .mockResolvedValueOnce({ value: Number(1000n * P) }) // depositCapTotal
        .mockResolvedValueOnce({ value: 0 })                  // depositCapPerUser
        .mockResolvedValueOnce({ value: false })              // paused
        .mockResolvedValueOnce({ value: false })              // emergency
        .mockResolvedValueOnce({ value: 1700000000000 });     // lastHarvestTs

      const state = await client.getVaultState(vaultAddr);

      expect(state.totalAssets).toBe(100n * P);
      expect(state.totalShares).toBe(100n * P);
      expect(state.sharePrice).toBe(P);
      expect(state.paused).toBe(false);
      expect(state.emergency).toBe(false);
      expect(state.managementFeeBps).toBe(200);
    });
  });

  describe('getUserPosition', () => {
    it('returns user shares and computed value', async () => {
      const queryFn = mockNode.queryData as ReturnType<typeof vi.fn>;
      queryFn
        .mockResolvedValueOnce({ value: Number(50n * P) })   // userShares
        .mockResolvedValueOnce({ value: Number(100n * P) })  // totalShares
        .mockResolvedValueOnce({ value: Number(200n * P) })  // totalAssets
        .mockResolvedValueOnce({ value: Number(2n * P) });    // sharePrice

      const pos = await client.getUserPosition(vaultAddr, '3NUser1');

      expect(pos.shares).toBe(50n * P);
      // 50 shares * 200 assets / 100 shares = 100 assets
      expect(pos.assetsValue).toBe(100n * P);
    });

    it('returns zero for user with no position', async () => {
      const queryFn = mockNode.queryData as ReturnType<typeof vi.fn>;
      queryFn
        .mockResolvedValueOnce(null)                           // userShares → null
        .mockResolvedValueOnce({ value: Number(100n * P) })
        .mockResolvedValueOnce({ value: Number(100n * P) })
        .mockResolvedValueOnce({ value: Number(P) });

      const pos = await client.getUserPosition(vaultAddr, '3NUser2');

      expect(pos.shares).toBe(0n);
      expect(pos.assetsValue).toBe(0n);
    });
  });

  describe('previewDeposit / previewWithdraw', () => {
    it('previewDeposit returns expected shares', async () => {
      const queryFn = mockNode.queryData as ReturnType<typeof vi.fn>;
      queryFn
        .mockResolvedValueOnce({ value: Number(100n * P) })  // totalShares
        .mockResolvedValueOnce({ value: Number(100n * P) }); // totalAssets

      const shares = await client.previewDeposit(vaultAddr, 10n * P);
      expect(shares).toBe(10n * P); // 1:1 ratio
    });

    it('previewWithdraw returns expected assets', async () => {
      const queryFn = mockNode.queryData as ReturnType<typeof vi.fn>;
      queryFn
        .mockResolvedValueOnce({ value: Number(100n * P) })  // totalShares
        .mockResolvedValueOnce({ value: Number(200n * P) }); // totalAssets

      const assets = await client.previewWithdraw(vaultAddr, 10n * P);
      expect(assets).toBe(20n * P); // 2:1 ratio
    });
  });
});
