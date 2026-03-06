// ═══════════════════════════════════════════════════════════════
// Component — APY Breakdown Tooltip / Card
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import type { ApyBreakdownData } from '../../types';

function bpsToPercent(bps: number): string {
  return (bps / 100).toFixed(2) + '%';
}

export interface ApyBreakdownProps {
  data: ApyBreakdownData;
  className?: string;
}

export function ApyBreakdown({ data, className = '' }: ApyBreakdownProps) {
  return (
    <div className={`rounded-lg bg-white/5 p-4 space-y-2 text-sm ${className}`}>
      <div className="text-xs uppercase tracking-wide text-white/50 mb-2">
        APY Breakdown ({data.period})
      </div>
      <div className="flex justify-between">
        <span className="text-white/70">Base Yield</span>
        <span className="font-mono">{bpsToPercent(data.baseApyBps)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-white/70">Reward APY</span>
        <span className="font-mono">{bpsToPercent(data.rewardApyBps)}</span>
      </div>
      <div className="h-px bg-white/10 my-1" />
      <div className="flex justify-between font-medium">
        <span>Total APY</span>
        <span className="font-mono text-green-400">{bpsToPercent(data.totalApyBps)}</span>
      </div>
    </div>
  );
}
