// ═══════════════════════════════════════════════════════════════
// Component — Deposit Modal (shared, headless-ish)
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';

export interface DepositModalProps {
  open: boolean;
  vaultName: string;
  balance: bigint;
  sharePrice: bigint;
  withdrawFeeBps: number;
  previewShares: (amount: bigint) => bigint | null;
  onDeposit: (amount: bigint) => void;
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

export function DepositModal({
  open,
  vaultName,
  balance,
  sharePrice,
  withdrawFeeBps,
  previewShares,
  onDeposit,
  onClose,
  isPending,
}: DepositModalProps) {
  const [input, setInput] = useState('');

  if (!open) return null;

  let amount = 0n;
  try { amount = parse(input); } catch { /* invalid input */ }
  const preview = amount > 0n ? previewShares(amount) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="rounded-xl bg-gray-900 border border-white/10 p-6 w-full max-w-md mx-4 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Deposit to {vaultName}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white text-2xl">&times;</button>
        </div>

        <div className="flex justify-between text-sm text-white/60">
          <span>Available</span>
          <span className="font-mono">{fmt(balance)}</span>
        </div>

        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="0.00000000"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 font-mono focus:border-blue-500 focus:outline-none"
          />
          <button
            onClick={() => setInput(fmt(balance))}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-400 font-medium"
          >
            MAX
          </button>
        </div>

        {preview !== null && (
          <div className="bg-black/30 rounded-lg p-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-white/50">Shares</span>
              <span className="font-mono">{fmt(preview)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Share price</span>
              <span className="font-mono">{fmt(sharePrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Withdraw fee</span>
              <span className="font-mono">{(withdrawFeeBps / 100).toFixed(2)}%</span>
            </div>
          </div>
        )}

        {amount > balance && <p className="text-red-400 text-sm">Insufficient balance</p>}

        <button
          disabled={amount <= 0n || amount > balance || isPending}
          onClick={() => onDeposit(amount)}
          className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed py-3 font-medium transition"
        >
          {isPending ? 'Depositing…' : 'Deposit'}
        </button>
      </div>
    </div>
  );
}
