// ═══════════════════════════════════════════════════════════════
// Web App — Custom Hooks (React Query)
// ═══════════════════════════════════════════════════════════════

import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppStore } from '@/store';
import { getVaultClient, getSigner } from '@/services/sdk';
import type { VaultDisplayInfo, UserPosition } from '@dcc-agg/sdk';

// ─── Vault Data ──────────────────────────────────────────────

export function useVaults() {
  return useQuery<VaultDisplayInfo[]>({
    queryKey: ['vaults'],
    queryFn: async () => {
      const client = getVaultClient();
      const count = await client.getVaultCount();
      const ids = Array.from({ length: count }, (_, i) => `vault_${i}`);
      return client.listVaults(ids);
    },
  });
}

// ─── User Positions ──────────────────────────────────────────

export function useUserPositions(address?: string | null) {
  return useQuery<UserPosition[]>({
    queryKey: ['positions', address],
    queryFn: async () => {
      if (!address) return [];
      return [];
    },
    enabled: !!address,
  });
}

// ─── Wallet Connect ──────────────────────────────────────────

export function useWallet() {
  const { walletState, setWallet, disconnectWallet } = useAppStore();

  const connect = useCallback(async () => {
    try {
      const signer = getSigner();
      const address = await signer.getAddress();
      const publicKey = await signer.getPublicKey();
      setWallet({ connected: true, address, publicKey });
    } catch (err) {
      console.error('Wallet connect failed:', err);
    }
  }, [setWallet]);

  return { wallet: walletState, connect, disconnect: disconnectWallet };
}

// ─── Deposit ─────────────────────────────────────────────────

export function useDeposit() {
  const queryClient = useQueryClient();
  const { setTxState } = useAppStore();

  return useMutation({
    mutationFn: async (params: { vaultId: string; amount: bigint }) => {
      setTxState({ status: 'pending' });
      const client = getVaultClient();
      const signer = getSigner();
      const txId = await client.deposit(signer, params.vaultId, {
        vaultId: params.vaultId,
        amount: params.amount,
        assetId: 'DCC',
      });
      setTxState({ status: 'confirming', txId });
      await new Promise((r) => setTimeout(r, 5000));
      setTxState({ status: 'confirmed', txId });
      return txId;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['vaults'] });
      void queryClient.invalidateQueries({ queryKey: ['positions'] });
    },
    onError: (err) => {
      setTxState({
        status: 'failed',
        error: err instanceof Error ? err.message : 'Transaction failed',
      });
    },
  });
}

// ─── Withdraw ────────────────────────────────────────────────

export function useWithdraw() {
  const queryClient = useQueryClient();
  const { setTxState } = useAppStore();

  return useMutation({
    mutationFn: async (params: { vaultId: string; shares: bigint }) => {
      setTxState({ status: 'pending' });
      const client = getVaultClient();
      const signer = getSigner();
      const txId = await client.withdraw(signer, params.vaultId, {
        vaultId: params.vaultId,
        shares: params.shares,
      });
      setTxState({ status: 'confirming', txId });
      await new Promise((r) => setTimeout(r, 5000));
      setTxState({ status: 'confirmed', txId });
      return txId;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['vaults'] });
      void queryClient.invalidateQueries({ queryKey: ['positions'] });
    },
    onError: (err) => {
      setTxState({
        status: 'failed',
        error: err instanceof Error ? err.message : 'Transaction failed',
      });
    },
  });
}

// ─── Preview ─────────────────────────────────────────────────

export function usePreview(vaultId: string, amount: bigint, type: 'deposit' | 'withdraw') {
  return useQuery<bigint>({
    queryKey: ['preview', vaultId, amount.toString(), type],
    queryFn: async () => {
      const client = getVaultClient();
      if (type === 'deposit') {
        const result = await client.previewDeposit(vaultId, amount);
        return result.shares ?? 0n;
      } else {
        const result = await client.previewWithdraw(vaultId, amount);
        return result.assets ?? 0n;
      }
    },
    enabled: !!vaultId && amount > 0n,
  });
}
