// ═══════════════════════════════════════════════════════════════
// Component — Vault Detail Page Content
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import type { VaultDisplayInfo, UserPosition } from '@dcc-agg/sdk';
import { formatAmount, formatTvl, formatApy, formatBps, formatSharePrice, formatTimestamp } from '@/utils/format';
import { useAppStore } from '@/store';

interface VaultDetailProps {
  vault: VaultDisplayInfo;
  userPosition: UserPosition | null;
}

export function VaultDetail({ vault, userPosition }: VaultDetailProps) {
  const { openModal } = useAppStore();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text">{vault.name}</h1>
          <p className="text-white/40 mt-1 text-sm">
            Asset: {vault.assetId} | Strategy: {vault.strategyAddress || 'None'}
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => openModal('deposit', vault.vaultId)}
            className="btn-primary"
          >
            Deposit
          </button>
          <button
            onClick={() => openModal('withdraw', vault.vaultId)}
            className="btn-withdraw"
          >
            Withdraw
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-2">
            <span className="icon-box text-xs">🏦</span>
            <span className="text-xs text-white/40 uppercase tracking-wide">Total Value Locked</span>
          </div>
          <div className="text-xl font-mono font-medium">{formatTvl(vault.tvl)}</div>
        </div>
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-2">
            <span className="icon-box text-xs">💹</span>
            <span className="text-xs text-white/40 uppercase tracking-wide">Share Price</span>
          </div>
          <div className="text-xl font-mono font-medium">
            {formatSharePrice(vault.state.sharePrice)}
          </div>
        </div>
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-2">
            <span className="icon-box text-xs">📊</span>
            <span className="text-xs text-white/40 uppercase tracking-wide">Total APY</span>
          </div>
          <div className="text-xl font-mono font-medium text-dcc-emerald">
            {formatApy(vault.totalApyBps)}
          </div>
        </div>
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-2">
            <span className="icon-box text-xs">🕐</span>
            <span className="text-xs text-white/40 uppercase tracking-wide">Last Harvest</span>
          </div>
          <div className="text-xl font-mono font-medium">
            {vault.state.lastHarvestTs > 0
              ? formatTimestamp(vault.state.lastHarvestTs)
              : 'Never'}
          </div>
        </div>
      </div>

      {/* User Position */}
      {userPosition && userPosition.shares > 0n && (
        <div className="glass-card">
          <h2 className="text-lg font-semibold mb-4">Your Position</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-white/40 uppercase">Shares</div>
              <div className="font-mono mt-1">{formatAmount(userPosition.shares)}</div>
            </div>
            <div>
              <div className="text-xs text-white/40 uppercase">Value</div>
              <div className="font-mono mt-1">{formatAmount(userPosition.assetsValue)}</div>
            </div>
            <div>
              <div className="text-xs text-white/40 uppercase">Share Price</div>
              <div className="font-mono mt-1">{formatSharePrice(userPosition.sharePrice)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Strategy Composition */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold mb-4">Strategy Composition</h2>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-white/50">Idle Assets</span>
            <span className="font-mono">{formatAmount(vault.state.idleAssets)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/50">Strategy Assets</span>
            <span className="font-mono">{formatAmount(vault.state.strategyAssets)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/50">Total Assets</span>
            <span className="font-mono font-medium">{formatAmount(vault.state.totalAssets)}</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden mt-2">
            {vault.state.totalAssets > 0n && (
              <div
                className="h-full progress-gradient rounded-full transition-all duration-500"
                style={{
                  width: `${Number((vault.state.strategyAssets * 100n) / vault.state.totalAssets)}%`,
                }}
              />
            )}
          </div>
          <div className="flex justify-between text-xs text-white/30">
            <span>Idle</span>
            <span>In Strategy</span>
          </div>
        </div>
      </div>

      {/* Fee Display */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold mb-4">Fees</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-white/40 uppercase">Management Fee</div>
            <div className="font-mono mt-1">{formatBps(vault.state.managementFeeBps)}</div>
          </div>
          <div>
            <div className="text-xs text-white/40 uppercase">Performance Fee</div>
            <div className="font-mono mt-1">{formatBps(vault.state.performanceFeeBps)}</div>
          </div>
          <div>
            <div className="text-xs text-white/40 uppercase">Withdrawal Fee</div>
            <div className="font-mono mt-1">{formatBps(vault.state.withdrawFeeBps)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
