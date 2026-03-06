// ═══════════════════════════════════════════════════════════════
// Component — Transaction Status Indicator
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import type { TxStatus } from '../../types';

const statusConfig: Record<
  TxStatus['status'],
  { icon: string; color: string; label: string }
> = {
  idle: { icon: '', color: '', label: '' },
  pending: { icon: '⏳', color: 'text-blue-400', label: 'Submitting transaction…' },
  confirming: { icon: '🔄', color: 'text-yellow-400', label: 'Awaiting confirmation…' },
  confirmed: { icon: '✓', color: 'text-green-400', label: 'Transaction confirmed' },
  failed: { icon: '✗', color: 'text-red-400', label: 'Transaction failed' },
};

export interface TransactionStatusProps {
  tx: TxStatus;
  onDismiss?: () => void;
  explorerBaseUrl?: string;
}

export function TransactionStatus({ tx, onDismiss, explorerBaseUrl }: TransactionStatusProps) {
  if (tx.status === 'idle') return null;

  const cfg = statusConfig[tx.status];

  return (
    <div className="flex items-center space-x-3 rounded-lg bg-white/5 p-3 text-sm">
      <span className={`text-lg ${cfg.color}`}>{cfg.icon}</span>
      <div className="flex-1 min-w-0">
        <p className={`font-medium ${cfg.color}`}>{cfg.label}</p>
        {tx.txId && (
          <p className="text-xs text-white/40 font-mono truncate">
            {explorerBaseUrl ? (
              <a
                href={`${explorerBaseUrl}/tx/${tx.txId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white/60 underline"
              >
                {tx.txId.slice(0, 8)}…{tx.txId.slice(-6)}
              </a>
            ) : (
              <>{tx.txId.slice(0, 8)}…{tx.txId.slice(-6)}</>
            )}
          </p>
        )}
        {tx.error && <p className="text-xs text-red-400 mt-0.5">{tx.error}</p>}
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="text-white/30 hover:text-white">&times;</button>
      )}
    </div>
  );
}
