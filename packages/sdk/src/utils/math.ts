// ═══════════════════════════════════════════════════════════════
// @dcc-agg/sdk — Share accounting math (mirrors contracts/ride/lib/math.ride)
// ═══════════════════════════════════════════════════════════════

export const PRECISION_8 = 100_000_000n;
export const BPS_BASE = 10_000n;
export const MS_PER_YEAR = 31_557_600_000n;

/**
 * Calculate shares to mint on deposit.
 * First depositor: 1:1 minus bootstrap dead shares.
 * Subsequent: pro-rata based on totalAssets. Rounds DOWN.
 */
export function calcSharesOnDeposit(
  depositAmount: bigint,
  totalShares: bigint,
  totalAssets: bigint,
  bootstrapShares: bigint = 1000n,
): bigint {
  if (totalShares === 0n) {
    const shares = depositAmount - bootstrapShares;
    if (shares <= 0n) throw new Error('Deposit too small for bootstrap');
    return shares;
  }
  // Pro-rata, rounds DOWN
  return (depositAmount * totalShares) / totalAssets;
}

/**
 * Calculate assets to return on withdrawal. Rounds DOWN.
 */
export function calcAssetsOnWithdraw(
  sharesIn: bigint,
  totalShares: bigint,
  totalAssets: bigint,
): bigint {
  if (totalShares === 0n) throw new Error('Zero total shares');
  return (sharesIn * totalAssets) / totalShares;
}

/**
 * Preview deposit: returns estimated shares out.
 */
export function previewDeposit(
  depositAmount: bigint,
  totalShares: bigint,
  totalAssets: bigint,
  bootstrapShares: bigint = 1000n,
): bigint {
  return calcSharesOnDeposit(depositAmount, totalShares, totalAssets, bootstrapShares);
}

/**
 * Preview withdraw: returns { netAssets, fee }.
 */
export function previewWithdraw(
  sharesIn: bigint,
  totalShares: bigint,
  totalAssets: bigint,
  withdrawFeeBps: bigint = 10n,
): { netAssets: bigint; fee: bigint } {
  const grossAssets = calcAssetsOnWithdraw(sharesIn, totalShares, totalAssets);
  const { net, fee } = applyFeeBps(grossAssets, withdrawFeeBps);
  return { netAssets: net, fee };
}

/**
 * Apply basis-point fee. Fee rounds UP (ceiling).
 */
export function applyFeeBps(
  amount: bigint,
  feeBps: bigint,
): { net: bigint; fee: bigint } {
  // Ceiling division: (a * b + d - 1) / d
  const fee = (amount * feeBps + BPS_BASE - 1n) / BPS_BASE;
  return { net: amount - fee, fee };
}

/**
 * Calculate management fee pro-rated by time elapsed.
 */
export function calcManagementFee(
  totalAssets: bigint,
  feeBps: bigint,
  lastHarvestTs: bigint,
  currentTs: bigint,
): bigint {
  const elapsed = currentTs - lastHarvestTs;
  if (elapsed <= 0n) return 0n;
  const annualFee = (totalAssets * feeBps) / BPS_BASE;
  return (annualFee * elapsed) / MS_PER_YEAR;
}

/**
 * Calculate performance fee on realized profit.
 */
export function calcPerformanceFee(profit: bigint, feeBps: bigint): bigint {
  if (profit <= 0n) return 0n;
  return (profit * feeBps + BPS_BASE - 1n) / BPS_BASE;
}

/**
 * Calculate share price: totalAssets * 1e8 / totalShares.
 */
export function calcSharePrice(totalAssets: bigint, totalShares: bigint): bigint {
  if (totalShares === 0n) return PRECISION_8;
  return (totalAssets * PRECISION_8) / totalShares;
}

/**
 * Calculate APY from two share price snapshots.
 * Returns APY in basis points.
 */
export function calcApyFromSnapshots(
  priceOld: bigint,
  priceNew: bigint,
  elapsedMs: bigint,
): number {
  if (priceOld === 0n || elapsedMs === 0n) return 0;
  // rate = (priceNew - priceOld) / priceOld
  // apy = rate * (MS_PER_YEAR / elapsed) * BPS_BASE
  const rateBps = ((priceNew - priceOld) * BPS_BASE) / priceOld;
  const annualized = (rateBps * MS_PER_YEAR) / elapsedMs;
  return Number(annualized);
}
