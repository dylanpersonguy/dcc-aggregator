// ═══════════════════════════════════════════════════════════════
// Component — Portfolio Summary Page
// ═══════════════════════════════════════════════════════════════

'use client';

import React from 'react';
import { useAppStore } from '@/store';
import { useUserPositions, useVaults } from '@/hooks';
import { formatAmount, formatApy, formatSharePrice } from '@/utils/format';

export function PortfolioView() {
  const { walletState, openModal } = useAppStore();
  const { data: positions, isLoading: posLoading } = useUserPositions(walletState.address);
  const { data: vaults, isLoading: vaultsLoading } = useVaults();

  const isLoading = posLoading || vaultsLoading;

  const enriched = React.useMemo(() => {
    if (!positions || !vaults) return [];
    return positions
      .filter((p) => p.shares > 0n)
      .map((p) => ({
        ...p,
        vault: vaults.find((v) => v.vaultId === p.vaultId),
      }))
      .filter((p) => p.vault);
  }, [positions, vaults]);

  const totalValue = enriched.reduce((acc, p) => acc + p.assetsValue, 0n);

  if (!walletState.connected) {
    return (
      <div className="glass-card text-center py-16">
        <h2 className="text-xl font-semibold mb-2">Connect your wallet</h2>
        <p className="text-white/40">Connect your wallet to see your DCC yield positions.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="glass-card text-center py-16">
        <div className="w-8 h-8 border-2 border-dcc-purple border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-white/40 mt-4">Loading positions…</p>
      </div>
    );
  }

  if (enriched.length === 0) {
    return (
      <div className="glass-card text-center py-16">
        <h2 className="text-xl font-semibold mb-2">No Active Positions</h2>
        <p className="text-white/40">Visit the Vaults page to make your first deposit.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="glass-card">
        <div className="text-xs text-white/40 uppercase tracking-wide">Total Portfolio Value</div>
        <div className="text-3xl font-mono font-bold mt-1 gradient-text">{formatAmount(totalValue)} DCC</div>
        <div className="text-sm text-white/40 mt-1">
          Across {enriched.length} vault{enriched.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Position Table */}
      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-white/40 text-xs uppercase border-b border-white/[0.06]">
              <th className="py-3 pr-4 text-left">Vault</th>
              <th className="py-3 pr-4 text-right">Shares</th>
              <th className="py-3 pr-4 text-right">Value</th>
              <th className="py-3 pr-4 text-right">Share Price</th>
              <th className="py-3 pr-4 text-right">APY</th>
              <th className="py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {enriched.map((p) => (
              <tr key={p.vaultId} className="border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors">
                <td className="py-3 pr-4">
                  <div className="font-medium">{p.vault!.name}</div>
                  <div className="text-xs text-white/30">{p.vault!.vaultType}</div>
                </td>
                <td className="py-3 pr-4 text-right font-mono">{formatAmount(p.shares)}</td>
                <td className="py-3 pr-4 text-right font-mono">{formatAmount(p.assetsValue)}</td>
                <td className="py-3 pr-4 text-right font-mono">
                  {formatSharePrice(p.sharePrice)}
                </td>
                <td className="py-3 pr-4 text-right font-mono text-dcc-emerald">
                  {formatApy(p.vault!.totalApyBps)}
                </td>
                <td className="py-3 text-right space-x-2">
                  <button
                    onClick={() => openModal('deposit', p.vaultId)}
                    className="text-dcc-purple hover:text-dcc-blue text-xs font-medium transition-colors"
                  >
                    Deposit
                  </button>
                  <button
                    onClick={() => openModal('withdraw', p.vaultId)}
                    className="text-white/40 hover:text-white text-xs font-medium transition-colors"
                  >
                    Withdraw
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
