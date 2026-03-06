// ═══════════════════════════════════════════════════════════════
// Component — Withdraw Modal (shared, headless-ish)
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';

export interface WithdrawModalProps {
  open: boolean;
  vaultName: string;
  maxShares: bigint;
  withdrawFeeBps: number;
  paused: boolean;
  emergency: boolean;
  previewAssets: (shares: bigint) => bigint | null;
  onWithdraw: (shares: bigint) => void;
  onClose: () => void;
  isPending?: boolean;
}

const PRECISION = 100_000_000n;

function fmt(val: bigint): string {
  const whole = val / PRECISION;
  const frac = val % PRECISION;
  return `${whole}.${frac.toString().padStart(8, '0')}`;
}

function parse(s: string): bigint {
  const [w, f = ''] = s.split('.');
  const whole = BigInt(w || '0') * PRECISION;
  const frac = BigInt(f.padEnd(8, '0').slice(0, 8));
  return whole + frac;
}

export function WithdrawModal({
  open,
  vaultName,
  maxShares,
  withdrawFeeBps,
  paused,
  emergency,
  previewAssets,
  onWithdraw,
  onClose,
  isPending,
}: WithdrawModalProps) {
  const [input, setInput] = useState('');

  if (!open) return null;

  let shares = 0n;
  try { shares = parse(input); } catch { /* invalid */ }
  const preview = shares > 0n ? previewAssets(shares) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="rounded-xl bg-gray-900 border border-white/10 p-6 w-full max-w-md mx-4 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Withdraw from {vaultName}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white text-2xl">&times;</button>
        </div>

        <div className="flex justify-between text-sm text-white/60">
          <span>Your shares</span>
          <span className="font-mono">{fmt(maxShares)}</span>
        </div>

        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="0.00000000 shares"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 font-mono focus:border-blue-500 focus:outline-none"
          />
          <button
            onClick={() => setInput(fmt(maxShares))}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-400 font-medium"
          >
            MAX
          </button>
        </div>

        {preview !== null && (
          <div className="bg-black/30 rounded-lg p-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-white/50">Assets to receive</span>
              <span className="font-mono">{fmt(preview)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Withdrawal fee</span>
              <span className="font-mono">{(withdrawFeeBps / 100).toFixed(2)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Net after fee</span>
              <span className="font-mono">
                {fmt(preview - (preview * BigInt(withdrawFeeBps)) / 10000n)}
              </span>
            </div>
          </div>
        )}

        {shares > maxShares && <p className="text-red-400 text-sm">Exceeds share balance</p>}

        {paused && (
          <div className="bg-yellow-500/10 text-yellow-400 text-sm rounded-lg p-3">
            Vault paused — withdrawals still allowed.
          </div>
        )}
        {emergency && (
          <div className="bg-red-500/10 text-red-400 text-sm rounded-lg p-3">
            Emergency mode — strategy assets recalled.
          </div>
        )}

        <button
          disabled={shares <= 0n || shares > maxShares || isPending}
          onClick={() => onWithdraw(shares)}
          className="w-full rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed py-3 font-medium transition"
        >
          {isPending ? 'Withdrawing…' : 'Withdraw'}
        </button>
      </div>
    </div>
  );
}
