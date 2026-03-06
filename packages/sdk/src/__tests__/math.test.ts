// ═══════════════════════════════════════════════════════════════
// Test Suite — Share Accounting Math
// Covers: first depositor, second after yield, partial/full
//         withdraw, rounding edge cases, zero-liquidity vault
// ═══════════════════════════════════════════════════════════════

import { describe, it, expect } from 'vitest';
import {
  calcSharesOnDeposit,
  calcAssetsOnWithdraw,
  applyFeeBps,
  calcManagementFee,
  calcPerformanceFee,
  calcSharePrice,
} from '../src/utils/math';

const P = 100_000_000n; // PRECISION_8

describe('calcSharesOnDeposit', () => {
  it('first depositor gets amount - dead shares', () => {
    const shares = calcSharesOnDeposit(100n * P, 0n, 0n);
    // First deposit: shares = amount, then dead shares (1000) burned
    expect(shares).toBe(100n * P - 1000n);
  });

  it('first depositor with small amount still works', () => {
    const shares = calcSharesOnDeposit(10000n, 0n, 0n);
    // 10000 - 1000 dead shares = 9000
    expect(shares).toBe(9000n);
  });

  it('second depositor after yield accrues gets fewer shares', () => {
    // Vault has 100 DCC assets and 100 DCC shares (1:1)
    // Then yield pushes totalAssets to 110
    // New deposit of 10 DCC should get 10 * 100 / 110 = ~9.09 shares
    const totalShares = 100n * P;
    const totalAssets = 110n * P;
    const deposit = 10n * P;
    const shares = calcSharesOnDeposit(deposit, totalShares, totalAssets);
    // 10 * 100 / 110 = 9.09090909... → 909090909 (floor)
    expect(shares).toBe(909090909n);
  });

  it('proportional: equal deposit to equal vault gives 1:1', () => {
    const shares = calcSharesOnDeposit(50n * P, 100n * P, 100n * P);
    expect(shares).toBe(50n * P);
  });

  it('zero deposit returns zero', () => {
    expect(calcSharesOnDeposit(0n, 100n * P, 100n * P)).toBe(0n);
  });
});

describe('calcAssetsOnWithdraw', () => {
  it('full withdraw returns all assets', () => {
    const assets = calcAssetsOnWithdraw(100n * P, 100n * P, 100n * P);
    expect(assets).toBe(100n * P);
  });

  it('partial withdraw returns proportional assets', () => {
    const assets = calcAssetsOnWithdraw(25n * P, 100n * P, 200n * P);
    // 25 * 200 / 100 = 50
    expect(assets).toBe(50n * P);
  });

  it('after yield, shares are worth more', () => {
    // 100 shares exist, 150 assets (yield accrued)
    const assets = calcAssetsOnWithdraw(10n * P, 100n * P, 150n * P);
    // 10 * 150 / 100 = 15
    expect(assets).toBe(15n * P);
  });

  it('zero shares returns zero', () => {
    expect(calcAssetsOnWithdraw(0n, 100n * P, 100n * P)).toBe(0n);
  });

  it('last share holder gets remaining assets', () => {
    // Edge case: 1 share left (besides dead shares), all assets belong to them
    const assets = calcAssetsOnWithdraw(1n * P, 1n * P, 50n * P);
    expect(assets).toBe(50n * P);
  });
});

describe('applyFeeBps', () => {
  it('10 bps on 100 DCC = 0.1 DCC', () => {
    const fee = applyFeeBps(100n * P, 10);
    expect(fee).toBe(P / 10n); // 0.1 DCC
  });

  it('200 bps (2%) on 100 DCC = 2 DCC', () => {
    const fee = applyFeeBps(100n * P, 200);
    expect(fee).toBe(2n * P);
  });

  it('zero bps returns zero', () => {
    expect(applyFeeBps(100n * P, 0)).toBe(0n);
  });

  it('rounds up (ceiling)', () => {
    // 3 bps on 1 unit: 1 * 3 / 10000 = 0.0003 → ceil to 1
    const fee = applyFeeBps(1n, 3);
    expect(fee).toBe(1n);
  });
});

describe('calcManagementFee', () => {
  it('2% annualized over 1 year on 100 DCC ≈ 2 DCC', () => {
    const oneYear = 365n * 24n * 3600n * 1000n; // ms
    const fee = calcManagementFee(100n * P, 200, oneYear);
    // Should be close to 2 DCC (may differ by rounding)
    expect(fee).toBeGreaterThan(199n * P / 100n);
    expect(fee).toBeLessThanOrEqual(2n * P + 1n);
  });

  it('zero elapsed returns zero', () => {
    expect(calcManagementFee(100n * P, 200, 0n)).toBe(0n);
  });

  it('zero fee rate returns zero', () => {
    expect(calcManagementFee(100n * P, 0, 86400000n)).toBe(0n);
  });
});

describe('calcPerformanceFee', () => {
  it('10% on 10 DCC profit', () => {
    const fee = calcPerformanceFee(10n * P, 1000);
    expect(fee).toBe(1n * P);
  });

  it('zero profit returns zero', () => {
    expect(calcPerformanceFee(0n, 1000)).toBe(0n);
  });

  it('negative profit (loss) returns zero', () => {
    expect(calcPerformanceFee(-5n * P, 1000)).toBe(0n);
  });
});

describe('calcSharePrice', () => {
  it('1:1 ratio returns 1.0', () => {
    expect(calcSharePrice(100n * P, 100n * P)).toBe(P);
  });

  it('profit increases share price', () => {
    // 150 assets / 100 shares = 1.5
    expect(calcSharePrice(150n * P, 100n * P)).toBe(150_000_000n);
  });

  it('zero shares returns 1.0 (safe default)', () => {
    expect(calcSharePrice(0n, 0n)).toBe(P);
  });
});

describe('edge cases — harvest then withdraw sequence', () => {
  it('deposit → yield → withdraw all recovers full value + yield', () => {
    const deposit = 100n * P;
    // First depositor
    const shares = calcSharesOnDeposit(deposit, 0n, 0n);
    const totalShares = shares + 1000n; // + dead shares
    const totalAssets = deposit;

    // Yield accrues: +10 DCC
    const yieldAmount = 10n * P;
    const newTotalAssets = totalAssets + yieldAmount;

    // Withdraw all user shares
    const assetsOut = calcAssetsOnWithdraw(shares, totalShares, newTotalAssets);

    // User should get slightly less than full because dead shares absorb some
    expect(assetsOut).toBeGreaterThan(109n * P);
    expect(assetsOut).toBeLessThanOrEqual(newTotalAssets);
  });
});

describe('edge cases — zero-liquidity vault', () => {
  it('first deposit after full withdrawal works correctly', () => {
    // After everyone withdraws, dead shares remain with dust assets
    const deadShares = 1000n;
    const dustAssets = 1n; // rounding dust

    const shares = calcSharesOnDeposit(50n * P, deadShares, dustAssets);
    // shares = 50 * PRECISION * 1000 / 1 = massive number
    // This is expected — the "zero liquidity" edge case where dust remains
    expect(shares).toBeGreaterThan(0n);
  });
});
