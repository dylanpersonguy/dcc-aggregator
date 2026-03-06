// ═══════════════════════════════════════════════════════════════
// Page — Vault Detail /vault/[id]
// ═══════════════════════════════════════════════════════════════

'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useVaults, useUserPositions } from '@/hooks';
import { useAppStore } from '@/store';
import { VaultDetail } from '@/components/vault/VaultDetail';

export default function VaultDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { walletState } = useAppStore();
  const { data: vaults, isLoading } = useVaults();
  const { data: positions } = useUserPositions(walletState.address);

  const vault = vaults?.find((v) => v.vaultId === id);
  const position = positions?.find((p) => p.vaultId === id) ?? null;

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-8 h-8 border-2 border-dcc-purple border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!vault) {
    return (
      <div className="glass-card text-center py-16">
        <h2 className="text-xl font-semibold mb-2">Vault Not Found</h2>
        <p className="text-white/40">The vault &quot;{id}&quot; does not exist or has been removed.</p>
      </div>
    );
  }

  return <VaultDetail vault={vault} userPosition={position} />;
}
