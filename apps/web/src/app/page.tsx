// ═══════════════════════════════════════════════════════════════
// Page — Home / Vault Listing
// ═══════════════════════════════════════════════════════════════

'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useVaults } from '@/hooks';
import { VaultCard } from '@/components/vault/VaultCard';

export default function HomePage() {
  const { data: vaults, isLoading, error } = useVaults();
  const router = useRouter();

  return (
    <div className="space-y-10">
      {/* Hero */}
      <div className="text-center py-16">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          DCC <span className="gradient-text">Yield Aggregator</span>
        </h1>
        <p className="text-white/40 mt-4 max-w-lg mx-auto text-lg leading-relaxed">
          Deposit once, earn optimized DeFi yield across DecentralChain. Auto-compounding
          strategies managed by battle-tested keeper bots.
        </p>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-dcc-purple border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="glass-card text-center py-10">
          <p className="text-dcc-danger">Failed to load vaults. Please try again.</p>
        </div>
      )}

      {/* Vault Grid */}
      {vaults && vaults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {vaults.map((vault) => (
            <VaultCard key={vault.vaultId} vault={vault} onClick={(id) => router.push(`/vault/${id}`)} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {vaults && vaults.length === 0 && (
        <div className="glass-card text-center py-16">
          <h2 className="text-xl font-semibold mb-2">No Vaults Available</h2>
          <p className="text-white/40">Check back soon — new vaults are being deployed.</p>
        </div>
      )}
    </div>
  );
}
