// ═══════════════════════════════════════════════════════════════
// Component — Vault Card
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import type { VaultDisplayInfo } from '@dcc-agg/sdk';
import { formatTvl, formatApy, formatBps } from '@/utils/format';

interface VaultCardProps {
  vault: VaultDisplayInfo;
  onClick?: (vaultId: string) => void;
}

const RISK_COLORS = {
  safe: 'badge-success',
  balanced: 'badge-warning',
  aggressive: 'badge-danger',
};

const VAULT_TYPE_LABELS: Record<string, string> = {
  single_asset: 'Single Asset',
  lp: 'LP',
  lending: 'Lending',
  stable: 'Stablecoin',
};

export function VaultCard({ vault, onClick }: VaultCardProps) {
  const riskColor = RISK_COLORS[vault.riskLevel];

  return (
    <button
      onClick={() => onClick?.(vault.vaultId)}
      className="glass-card text-left w-full group"
    >
      {/* Accent bar */}
      <div className="accent-bar" />

      {/* Header */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h3 className="text-lg font-semibold text-white group-hover:text-white/90 transition-colors">
            {vault.name}
          </h3>
          <span className="text-sm text-white/40">
            {VAULT_TYPE_LABELS[vault.vaultType] ?? vault.vaultType}
          </span>
        </div>
        <span className={riskColor}>
          {vault.riskLevel.charAt(0).toUpperCase() + vault.riskLevel.slice(1)}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="icon-box text-xs">🏦</span>
            <span className="text-xs text-white/40 uppercase tracking-wide">TVL</span>
          </div>
          <div className="text-lg font-mono font-medium">{formatTvl(vault.tvl)}</div>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="icon-box text-xs">📊</span>
            <span className="text-xs text-white/40 uppercase tracking-wide">Total APY</span>
          </div>
          <div className="text-lg font-mono font-medium text-dcc-emerald">
            {formatApy(vault.totalApyBps)}
          </div>
        </div>
        <div>
          <div className="text-xs text-white/40 uppercase tracking-wide">Base APY</div>
          <div className="text-sm font-mono text-white/70">{formatApy(vault.baseApyBps)}</div>
        </div>
        <div>
          <div className="text-xs text-white/40 uppercase tracking-wide">Reward APY</div>
          <div className="text-sm font-mono text-white/70">{formatApy(vault.rewardApyBps)}</div>
        </div>
      </div>

      {/* Deposit Cap Bar */}
      {vault.state.depositCap > 0n && (
        <div className="mt-5">
          <div className="flex justify-between text-xs text-white/40 mb-1.5">
            <span>Deposit Cap</span>
            <span>{formatBps(vault.depositCapUsageBps)} filled</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full progress-gradient rounded-full transition-all duration-500"
              style={{ width: `${Math.min(vault.depositCapUsageBps / 100, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Fees */}
      <div className="mt-4 flex space-x-4 text-xs text-white/30">
        <span>Mgmt: {formatBps(vault.state.managementFeeBps)}</span>
        <span>Perf: {formatBps(vault.state.performanceFeeBps)}</span>
        <span>Withdraw: {formatBps(vault.state.withdrawFeeBps)}</span>
      </div>
    </button>
  );
}
