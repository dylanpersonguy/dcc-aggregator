// ═══════════════════════════════════════════════════════════════
// Web App — Formatting Utilities
// ═══════════════════════════════════════════════════════════════

/**
 * Format a bigint amount (8 decimals) to a display string.
 */
export function formatAmount(amount: bigint, decimals = 8): string {
  const divisor = 10n ** BigInt(decimals);
  const whole = amount / divisor;
  const frac = amount % divisor;
  const fracStr = frac.toString().padStart(decimals, '0').replace(/0+$/, '');
  return fracStr ? `${whole}.${fracStr}` : whole.toString();
}

/**
 * Format basis points as a percentage string.
 */
export function formatBps(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

/**
 * Format APY basis points.
 */
export function formatApy(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

/**
 * Format TVL in a compact display.
 */
export function formatTvl(amount: bigint, symbol = 'DCC'): string {
  const num = Number(amount) / 1e8;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M ${symbol}`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(2)}K ${symbol}`;
  return `${num.toFixed(2)} ${symbol}`;
}

/**
 * Truncate address for display.
 */
export function truncateAddress(address: string, chars = 6): string {
  return `${address.slice(0, chars)}...${address.slice(-4)}`;
}

/**
 * Format timestamp to locale string.
 */
export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleString();
}

/**
 * Format share price (8 decimals) as a human-readable number.
 */
export function formatSharePrice(price: bigint): string {
  return formatAmount(price);
}

/**
 * Parse a user-entered amount string to bigint (8 decimals).
 */
export function parseAmount(input: string, decimals = 8): bigint {
  const parts = input.split('.');
  const whole = BigInt(parts[0] ?? '0');
  const fracStr = (parts[1] ?? '').padEnd(decimals, '0').slice(0, decimals);
  const frac = BigInt(fracStr);
  return whole * 10n ** BigInt(decimals) + frac;
}
