// ═══════════════════════════════════════════════════════════════
// Component — Withdraw Modal
// ═══════════════════════════════════════════════════════════════

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useAppStore } from '@/store';
import { useWithdraw, usePreview, useVaults, useUserPositions } from '@/hooks';
import { formatAmount, parseAmount, formatBps } from '@/utils/format';

export function WithdrawModal() {
  const { modal, closeModal, walletState } = useAppStore();
  const { data: vaults } = useVaults();
  const { data: positions } = useUserPositions(walletState.address);
  const [amount, setAmount] = useState('');
  const withdrawMutation = useWithdraw();

  const vault = useMemo(
    () => vaults?.find((v) => v.vaultId === modal?.vaultId),
    [vaults, modal?.vaultId],
  );

  const position = useMemo(
    () => positions?.find((p) => p.vaultId === modal?.vaultId),
    [positions, modal?.vaultId],
  );

  const sharesBigInt = useMemo(() => {
    try {
      return parseAmount(amount);
    } catch {
      return 0n;
    }
  }, [amount]);

  const preview = usePreview(modal?.vaultId || '', sharesBigInt, 'withdraw');

  const maxShares = position?.shares ?? 0n;

  const canWithdraw =
    sharesBigInt > 0n &&
    sharesBigInt <= maxShares &&
    !withdrawMutation.isPending;

  const handleWithdraw = useCallback(() => {
    if (!vault || !canWithdraw) return;
    withdrawMutation.mutate(
      { vaultId: vault.vaultId, shares: sharesBigInt },
      { onSuccess: () => closeModal() },
    );
  }, [vault, canWithdraw, sharesBigInt, withdrawMutation, closeModal]);

  const setMax = () => setAmount(formatAmount(maxShares));

  if (!modal || modal.type !== 'withdraw' || !vault) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
      <div className="glass-card w-full max-w-md mx-4 space-y-5 animate-fade-in-up">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Withdraw from {vault.name}</h2>
          <button onClick={closeModal} className="text-white/30 hover:text-white text-2xl transition-colors">
            &times;
          </button>
        </div>

        {/* Shares Balance */}
        <div className="flex justify-between text-sm text-white/50">
          <span>Your Shares</span>
          <span className="font-mono">{formatAmount(maxShares)}</span>
        </div>
        {position && (
          <div className="flex justify-between text-sm text-white/50">
            <span>Position Value</span>
            <span className="font-mono">{formatAmount(position.assetsValue)}</span>
          </div>
        )}

        {/* Share Amount Input */}
        <div className="relative">
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00000000 shares"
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
              <span className="text-white/40">Assets to receive</span>
              <span className="font-mono">{formatAmount(preview.data)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40">Withdrawal fee</span>
              <span className="font-mono">{formatBps(vault.state.withdrawFeeBps)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/40">Net after fee</span>
              <span className="font-mono">
                {formatAmount(
                  preview.data - (preview.data * BigInt(vault.state.withdrawFeeBps)) / 10000n,
                )}
              </span>
            </div>
          </div>
        )}

        {/* Warnings */}
        {sharesBigInt > maxShares && (
          <p className="text-dcc-danger text-sm">Exceeds your share balance</p>
        )}
        {vault.state.paused && (
          <div className="badge-warning text-sm rounded-lg p-3">
            This vault is paused. Withdrawals are still allowed for user safety.
          </div>
        )}
        {vault.state.emergencyMode && (
          <div className="badge-danger text-sm rounded-lg p-3">
            Emergency mode active. Strategy assets have been recalled.
          </div>
        )}

        {/* Action */}
        <button
          disabled={!canWithdraw}
          onClick={handleWithdraw}
          className="btn-withdraw w-full disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {withdrawMutation.isPending ? 'Withdrawing…' : 'Withdraw'}
        </button>
      </div>
    </div>
  );
}
