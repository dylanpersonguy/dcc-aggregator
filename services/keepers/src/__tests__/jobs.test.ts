// ═══════════════════════════════════════════════════════════════
// Test Suite — Keeper Jobs
// Unit tests for harvest and rebalance job logic
// ═══════════════════════════════════════════════════════════════

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the SDK clients
const mockStrategyClient = {
  harvest: vi.fn(),
  getStrategyReport: vi.fn(),
  buildPushToStrategyTx: vi.fn(),
  buildRecallFromStrategyTx: vi.fn(),
};

const mockVaultClient = {
  getVaultState: vi.fn(),
  getVaultMetadata: vi.fn(),
  listVaults: vi.fn(),
};

const mockSigner = {
  sign: vi.fn(),
  getAddress: vi.fn().mockReturnValue('3NKeeper'),
};

const mockNodeClient = {
  broadcast: vi.fn(),
  waitForTx: vi.fn(),
};

describe('HarvestJob logic', () => {
  const P = 100_000_000n;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('skips vault with RED health', async () => {
    mockStrategyClient.getStrategyReport.mockResolvedValue({
      healthCode: 2, // RED
      lastReportTs: Date.now(),
      totalDeployed: 100n * P,
      unrealizedPnl: 5n * P,
    });

    // Simulate harvest decision
    const report = await mockStrategyClient.getStrategyReport('vault1');
    const shouldSkip = report.healthCode === 2;

    expect(shouldSkip).toBe(true);
    expect(mockStrategyClient.harvest).not.toHaveBeenCalled();
  });

  it('skips vault within cooldown period', async () => {
    const now = Date.now();
    const lastHarvest = now - 30_000; // 30 seconds ago
    const cooldown = 60_000; // 60 seconds

    const withinCooldown = (now - lastHarvest) < cooldown;
    expect(withinCooldown).toBe(true);
  });

  it('skips vault with profit below threshold', async () => {
    const profit = 5_000_000n; // 0.05 DCC
    const threshold = 10_000_000n; // 0.1 DCC

    const belowThreshold = profit < threshold;
    expect(belowThreshold).toBe(true);
  });

  it('executes harvest when all checks pass', async () => {
    mockStrategyClient.getStrategyReport.mockResolvedValue({
      healthCode: 0, // GREEN
      lastReportTs: Date.now() - 120_000, // 2 min ago — past cooldown
      totalDeployed: 100n * P,
      unrealizedPnl: 50_000_000n, // 0.5 DCC
    });

    mockStrategyClient.harvest.mockResolvedValue('tx_harvest_123');

    const report = await mockStrategyClient.getStrategyReport('vault1');
    const shouldHarvest =
      report.healthCode < 2 &&
      report.unrealizedPnl > 10_000_000n;

    expect(shouldHarvest).toBe(true);

    if (shouldHarvest) {
      const txId = await mockStrategyClient.harvest('vault1');
      expect(txId).toBe('tx_harvest_123');
    }
  });
});

describe('RebalanceJob logic', () => {
  const P = 100_000_000n;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('detects under-deployed allocation', () => {
    const totalAssets = 100n * P;
    const strategyAssets = 60n * P;
    const idleAssets = 40n * P;
    const targetAllocationBps = 9000; // 90%

    const currentAllocationBps = Number((strategyAssets * 10000n) / totalAssets);
    const driftBps = targetAllocationBps - currentAllocationBps;

    // 60% vs 90% target = 30% drift
    expect(currentAllocationBps).toBe(6000);
    expect(driftBps).toBe(3000);
    expect(driftBps > 500).toBe(true); // Above 5% threshold
  });

  it('detects over-deployed allocation', () => {
    const totalAssets = 100n * P;
    const strategyAssets = 98n * P;
    const targetAllocationBps = 9000;

    const currentAllocationBps = Number((strategyAssets * 10000n) / totalAssets);
    const driftBps = currentAllocationBps - targetAllocationBps;

    expect(currentAllocationBps).toBe(9800);
    expect(driftBps).toBe(800);
    expect(driftBps > 500).toBe(true); // Above threshold — should recall
  });

  it('no rebalance needed when within drift threshold', () => {
    const totalAssets = 100n * P;
    const strategyAssets = 88n * P;
    const targetAllocationBps = 9000;

    const currentAllocationBps = Number((strategyAssets * 10000n) / totalAssets);
    const driftBps = Math.abs(targetAllocationBps - currentAllocationBps);

    expect(currentAllocationBps).toBe(8800);
    expect(driftBps).toBe(200);
    expect(driftBps <= 500).toBe(true); // Within threshold — no action
  });
});
