// ═══════════════════════════════════════════════════════════════
// Component — VaultCard (shared version)
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import type { VaultSummary } from '../../types';
import { RiskBadge } from '../RiskBadge/RiskBadge';

const PRECISION = 100_000_000n;

function formatTvl(raw: bigint): string {
  const whole = raw / PRECISION;
  if (whole >= 1_000_000n) return `${(Number(whole) / 1_000_000).toFixed(2)}M`;
  if (whole >= 1_000n) return `${(Number(whole) / 1_000).toFixed(1)}K`;
  return whole.toString();
}

function formatApy(bps: number): string {
  return (bps / 100).toFixed(2) + '%';
}

export interface VaultCardProps {
  vault: VaultSummary;
  onClick?: (vaultId: string) => void;
}

export function VaultCard({ vault, onClick }: VaultCardProps) {
  return (
    <div
      className="rounded-xl bg-white/5 border border-white/10 p-5 hover:border-white/20 transition cursor-pointer"
      onClick={() => onClick?.(vault.vaultId)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.(vault.vaultId)}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold">{vault.name}</h3>
        <RiskBadge risk={vault.risk} />
      </div>

      {(vault.paused || vault.emergency) && (
        <div className="flex space-x-2 mb-3">
          {vault.paused && (
            <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">
              Paused
            </span>
          )}
          {vault.emergency && (
            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">
              Emergency
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <div className="text-white/50 text-xs uppercase">TVL</div>
          <div className="font-mono">{formatTvl(vault.tvl)} DCC</div>
        </div>
        <div>
          <div className="text-white/50 text-xs uppercase">APY</div>
          <div className="font-mono text-green-400">{formatApy(vault.totalApyBps)}</div>
        </div>
      </div>

      {/* Deposit cap bar */}
      {vault.depositCapTotal > 0n && (
        <div className="mt-3">
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full"
              style={{
                width: `${Math.min(100, Number((vault.totalAssets * 100n) / vault.depositCapTotal))}%`,
              }}
            />
          </div>
          <div className="text-xs text-white/40 mt-1">
            {formatTvl(vault.totalAssets)} / {formatTvl(vault.depositCapTotal)} cap
          </div>
        </div>
      )}
    </div>
  );
}
