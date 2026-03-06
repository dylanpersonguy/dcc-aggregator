// ═══════════════════════════════════════════════════════════════
// Component — Deposit Modal
// ═══════════════════════════════════════════════════════════════

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useAppStore } from '@/store';
import { useDeposit, usePreview, useVaults } from '@/hooks';
import { formatAmount, parseAmount, formatBps, formatSharePrice } from '@/utils/format';

export function DepositModal() {
  const { modal, closeModal, walletState } = useAppStore();
  const { data: vaults } = useVaults();
  const [amount, setAmount] = useState('');
  const depositMutation = useDeposit();
  const vault = useMemo(
    () => vaults?.find((v) => v.vaultId === modal?.vaultId),
    [vaults, modal?.vaultId],
  );

  const amountBigInt = useMemo(() => {
    try {
      return parseAmount(amount);
    } catch {
      return 0n;
    }
  }, [amount]);

  const preview = usePreview(modal?.vaultId || '', amountBigInt, 'deposit');

  const balance = walletState.balances[vault?.assetId || ''] ?? 0n;
  const capLeft = vault
    ? vault.state.depositCap > 0n
      ? vault.state.depositCap - vault.state.totalAssets
      : BigInt(Number.MAX_SAFE_INTEGER) * 100_000_000n
    : 0n;

  const canDeposit =
    amountBigInt > 0n &&
    amountBigInt <= balance &&
    amountBigInt <= capLeft &&
    !depositMutation.isPending;

  const handleDeposit = useCallback(() => {
    if (!vault || !canDeposit) return;
    depositMutation.mutate(
      { vaultId: vault.vaultId, amount: amountBigInt },
      { onSuccess: () => closeModal() },
    );
  }, [vault, canDeposit, amountBigInt, depositMutation, closeModal]);

  const setMax = () => {
    const maxAmount = balance < capLeft ? balance : capLeft;
    setAmount(formatAmount(maxAmount));
  };

  if (!modal || modal.type !== 'deposit' || !vault) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
      <div className="glass-card w-full max-w-md mx-4 space-y-5 animate-fade-in-up">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Deposit to {vault.name}</h2>
          <button onClick={closeModal} className="text-white/30 hover:text-white text-2xl transition-colors">
            &times;
          </button>
        </div>

        {/* Balance */}
        <div className="flex justify-between text-sm text-white/50">
          <span>Available Balance</span>
          <span className="font-mono">{formatAmount(balance)}</span>
        </div>

        {/* Amount Input */}
        <div className="relative">
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00000000"
            className="glass-input w-full font-mono text-lg"
          />
          <button
            onClick={setMax}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-dcc-purple hover:text-dcc-blue font-semibold transition-colors"
          >
            MAX
          </button>
        </div>

        {/* Preview */}
        {preview.data && preview.data > 0n && (
          <div className="bg-white/[0.03] rounded-xl p-4 space-y-2.5 text-sm border border-white/[0.06]">
            <div className="flex justify-between">
              <span className="text-white/40">Shares to receive</span>
              <span className="font-mono">{formatAmount(preview.data)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40">Current share price</span>
              <span className="font-mono">{formatSharePrice(vault.state.sharePrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40">Withdrawal fee</span>
              <span className="font-mono">{formatBps(vault.state.withdrawFeeBps)}</span>
            </div>
          </div>
        )}

        {/* Warnings */}
        {amountBigInt > balance && (
          <p className="text-dcc-danger text-sm">Insufficient balance</p>
        )}
        {amountBigInt > capLeft && capLeft > 0n && (
          <p className="text-dcc-warning text-sm">Exceeds remaining deposit cap</p>
        )}

        {/* Action */}
        <button
          disabled={!canDeposit}
          onClick={handleDeposit}
          className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {depositMutation.isPending ? 'Depositing…' : 'Deposit'}
        </button>
      </div>
    </div>
  );
}
