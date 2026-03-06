// ═══════════════════════════════════════════════════════════════
// Component — TVL Display with formatting
// ═══════════════════════════════════════════════════════════════

import React from 'react';

const PRECISION = 100_000_000n;

function formatTvlValue(raw: bigint): string {
  const whole = raw / PRECISION;
  if (whole >= 1_000_000n) return `${(Number(whole) / 1_000_000).toFixed(2)}M`;
  if (whole >= 1_000n) return `${(Number(whole) / 1_000).toFixed(1)}K`;
  return whole.toString();
}

export interface TvlDisplayProps {
  tvl: bigint;
  label?: string;
  className?: string;
}

export function TvlDisplay({ tvl, label = 'TVL', className = '' }: TvlDisplayProps) {
  return (
    <div className={className}>
      <div className="text-xs text-white/50 uppercase tracking-wide">{label}</div>
      <div className="text-xl font-mono font-medium mt-0.5">{formatTvlValue(tvl)} DCC</div>
    </div>
  );
}
