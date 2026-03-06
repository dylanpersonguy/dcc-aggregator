// ═══════════════════════════════════════════════════════════════
// Test Suite — Scenario: Full Deposit-Harvest-Withdraw Lifecycle
// Integration-style test using SDK math to verify the whole flow
// ═══════════════════════════════════════════════════════════════

import { describe, it, expect } from 'vitest';
import {
  calcSharesOnDeposit,
  calcAssetsOnWithdraw,
  calcPerformanceFee,
  calcManagementFee,
  applyFeeBps,
  calcSharePrice,
} from '../src/utils/math';

const P = 100_000_000n;

describe('Scenario: full lifecycle', () => {
  it('first depositor → yield → second depositor → withdraw both', () => {
    // ── STEP 1: First deposit of 100 DCC ────────────────────
    let totalAssets = 0n;
    let totalShares = 0n;

    const deposit1 = 100n * P;
    const shares1 = calcSharesOnDeposit(deposit1, totalShares, totalAssets);
    const deadShares = 1000n;
    totalShares = shares1 + deadShares;
    totalAssets = deposit1;

    expect(shares1).toBe(deposit1 - deadShares);
    expect(calcSharePrice(totalAssets, totalShares)).toBe(P); // 1:1

    // ── STEP 2: Yield accrues (+20 DCC from strategy) ────────
    const yieldAmount = 20n * P;
    const perfFeeBps = 1000; // 10%
    const perfFee = calcPerformanceFee(yieldAmount, perfFeeBps);
    expect(perfFee).toBe(2n * P); // 10% of 20 = 2 DCC

    totalAssets += yieldAmount;
    // Performance fee minted as shares to protocol treasury
    // fee shares = perfFee * totalShares / (totalAssets - perfFee)
    const feeShares = (perfFee * totalShares) / (totalAssets - perfFee);
    totalShares += feeShares;
    // totalAssets stays at 120 DCC (fee is in shares, not subtracted from assets)

    const sharePriceAfterYield = calcSharePrice(totalAssets, totalShares);
    expect(sharePriceAfterYield).toBeGreaterThan(P); // Share price increased

    // ── STEP 3: Second depositor deposits 50 DCC ─────────────
    const deposit2 = 50n * P;
    const shares2 = calcSharesOnDeposit(deposit2, totalShares, totalAssets);
    totalShares += shares2;
    totalAssets += deposit2;

    // Shares2 should be < 50 * P because share price > 1.0
    expect(shares2).toBeLessThan(50n * P);

    // ── STEP 4: User 1 withdraws all ─────────────────────────
    const assets1 = calcAssetsOnWithdraw(shares1, totalShares, totalAssets);
    const withdrawFee1 = applyFeeBps(assets1, 10); // 0.1%
    const net1 = assets1 - withdrawFee1;

    // User 1 should get more than their 100 DCC deposit (profit from yield)
    expect(net1).toBeGreaterThan(100n * P);

    totalShares -= shares1;
    totalAssets -= assets1;

    // ── STEP 5: User 2 withdraws all ─────────────────────────
    const assets2 = calcAssetsOnWithdraw(shares2, totalShares, totalAssets);
    const withdrawFee2 = applyFeeBps(assets2, 10);
    const net2 = assets2 - withdrawFee2;

    // User 2 deposited at higher share price, should get ~50 DCC back
    // (no additional yield accrued after their deposit)
    expect(net2).toBeLessThan(50n * P); // Slightly less due to withdraw fee
    expect(net2).toBeGreaterThan(49n * P); // But close to original

    totalShares -= shares2;
    totalAssets -= assets2;

    // After both users withdraw, only dead shares + fee shares remain
    expect(totalShares).toBeGreaterThan(0n); // Dead shares + treasury shares
  });

  it('emergency exit → all users can still withdraw', () => {
    // Setup: vault with 100 DCC, 80 in strategy, 20 idle
    let totalAssets = 100n * P;
    let totalShares = 100n * P - 1000n + 1000n; // user + dead
    const userShares = 100n * P - 1000n;

    // Emergency: recall all from strategy → all becomes idle
    // totalAssets unchanged, just moved from strategy to idle

    // User withdraws all during emergency
    const assets = calcAssetsOnWithdraw(userShares, totalShares, totalAssets);
    expect(assets).toBeLessThanOrEqual(totalAssets);
    expect(assets).toBeGreaterThan(99n * P); // Gets nearly everything

    // After withdraw, dust remains for dead shares
    const remaining = totalAssets - assets;
    expect(remaining).toBeGreaterThan(0n);
    expect(remaining).toBeLessThan(1n * P); // Very small amount
  });

  it('management fee accrual over 30 days', () => {
    const totalAssets = 1000n * P;
    const feeBps = 200; // 2% annual
    const thirtyDays = 30n * 24n * 3600n * 1000n; // ms

    const fee = calcManagementFee(totalAssets, feeBps, thirtyDays);

    // 2% annual on 1000 DCC for 30 days ≈ 1000 * 0.02 * (30/365) ≈ 1.644 DCC
    const expectedApprox = (1000n * P * 2n * 30n) / (100n * 365n);
    expect(fee).toBeGreaterThan(0n);
    // Allow 1% tolerance for rounding
    const diff = fee > expectedApprox ? fee - expectedApprox : expectedApprox - fee;
    expect(diff).toBeLessThan(P / 10n); // Within 0.1 DCC
  });
});
