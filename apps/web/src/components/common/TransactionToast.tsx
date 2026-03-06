// ═══════════════════════════════════════════════════════════════
// Component — Transaction Status Toast
// ═══════════════════════════════════════════════════════════════

'use client';

import React from 'react';
import { useAppStore } from '@/store';
import { truncateAddress } from '@/utils/format';
import type { TransactionStatus } from '@/types';

const statusLabels: Record<TransactionStatus, string> = {
  idle: '',
  pending: 'Submitting…',
  confirming: 'Awaiting confirmation…',
  confirmed: 'Confirmed!',
  failed: 'Transaction failed',
};

const statusColors: Record<TransactionStatus, string> = {
  idle: '',
  pending: 'border-l-dcc-purple',
  confirming: 'border-l-dcc-blue',
  confirmed: 'border-l-dcc-emerald',
  failed: 'border-l-dcc-danger',
};

export function TransactionToast() {
  const { txState, clearTxState } = useAppStore();

  if (txState.status === 'idle') return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-in-up">
      <div
        className={`glass-card border-l-4 ${statusColors[txState.status]} min-w-72 flex items-start space-x-3`}
      >
        {/* Spinner for pending/confirming */}
        {(txState.status === 'pending' || txState.status === 'confirming') && (
          <div className="w-5 h-5 border-2 border-dcc-purple border-t-transparent rounded-full animate-spin flex-shrink-0 mt-0.5" />
        )}

        {/* Check for confirmed */}
        {txState.status === 'confirmed' && (
          <span className="text-dcc-emerald text-lg flex-shrink-0">&#10003;</span>
        )}

        {/* X for failed */}
        {txState.status === 'failed' && (
          <span className="text-dcc-danger text-lg flex-shrink-0">&#10007;</span>
        )}

        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm">{statusLabels[txState.status]}</p>
          {txState.txId && (
            <p className="text-xs text-white/30 font-mono mt-0.5 truncate">
              tx: {truncateAddress(txState.txId)}
            </p>
          )}
          {txState.error && (
            <p className="text-xs text-dcc-danger mt-0.5">{txState.error}</p>
          )}
        </div>

        <button
          onClick={clearTxState}
          className="text-white/20 hover:text-white text-sm flex-shrink-0 transition-colors"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
