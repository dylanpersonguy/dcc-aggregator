// ═══════════════════════════════════════════════════════════════
// Layout — Header
// ═══════════════════════════════════════════════════════════════

'use client';

import React from 'react';
import { useWallet } from '@/hooks';
import { truncateAddress } from '@/utils/format';

export function Header() {
  const { wallet, connect, disconnect } = useWallet();

  return (
    <header className="border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <a href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold gradient-text">DCC</span>
            <span className="text-sm font-semibold text-white/60 hidden sm:inline">Yield Aggregator</span>
          </a>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <a href="/" className="text-sm px-3 py-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all">
              Vaults
            </a>
            <a href="/portfolio" className="text-sm px-3 py-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all">
              Portfolio
            </a>
            <a
              href="https://docs.example.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm px-3 py-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all"
            >
              Docs
            </a>
          </nav>

          {/* Wallet */}
          <div>
            {wallet.connected && wallet.address ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-white/50 font-mono">
                  {truncateAddress(wallet.address)}
                </span>
                <button onClick={disconnect} className="btn-secondary text-sm !py-2 !px-4">
                  Disconnect
                </button>
              </div>
            ) : (
              <button onClick={connect} className="btn-primary !py-2.5 !px-5 text-sm">
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
