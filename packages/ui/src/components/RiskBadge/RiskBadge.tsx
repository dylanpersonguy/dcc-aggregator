// ═══════════════════════════════════════════════════════════════
// Component — RiskBadge  (shared, framework-agnostic)
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import type { RiskLevel } from '../../types';

const riskConfig: Record<RiskLevel, { label: string; className: string }> = {
  low: { label: 'Low Risk', className: 'bg-green-500/20 text-green-400 border-green-500/30' },
  medium: { label: 'Medium Risk', className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  high: { label: 'High Risk', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

export interface RiskBadgeProps {
  risk: RiskLevel;
  size?: 'sm' | 'md';
}

export function RiskBadge({ risk, size = 'sm' }: RiskBadgeProps) {
  const cfg = riskConfig[risk];
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span className={`inline-block border rounded-full font-medium ${cfg.className} ${sizeClass}`}>
      {cfg.label}
    </span>
  );
}
