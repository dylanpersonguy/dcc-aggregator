// ═══════════════════════════════════════════════════════════════
// Component — WalletConnect Button (shared)
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import type { WalletInfo } from '../../types';

export interface WalletConnectProps {
  wallet: WalletInfo;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function WalletConnect({ wallet, onConnect, onDisconnect }: WalletConnectProps) {
  if (wallet.connected) {
    return (
      <button
        onClick={onDisconnect}
        className="flex items-center space-x-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-mono hover:bg-white/15 transition"
      >
        <span className="w-2 h-2 rounded-full bg-green-400" />
        <span>{wallet.address.slice(0, 6)}…{wallet.address.slice(-4)}</span>
      </button>
    );
  }

  return (
    <button
      onClick={onConnect}
      className="rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2 text-sm font-medium transition"
    >
      Connect Wallet
    </button>
  );
}
