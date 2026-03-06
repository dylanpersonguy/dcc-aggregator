// ═══════════════════════════════════════════════════════════════
// Web App — Global Store (Zustand)
// ═══════════════════════════════════════════════════════════════

import { create } from 'zustand';
import type { VaultDisplayInfo, UserPosition } from '@dcc-agg/sdk';
import type { WalletState, TransactionState } from '@/types';

interface AppStore {
  // Wallet
  walletState: WalletState;
  setWallet: (wallet: Partial<WalletState>) => void;
  disconnectWallet: () => void;

  // Vaults
  vaults: VaultDisplayInfo[];
  setVaults: (vaults: VaultDisplayInfo[]) => void;

  // User positions
  positions: UserPosition[];
  setPositions: (positions: UserPosition[]) => void;

  // Transaction state
  txState: TransactionState;
  setTxState: (tx: Partial<TransactionState>) => void;
  clearTxState: () => void;

  // Modal state
  modal: { type: 'deposit' | 'withdraw'; vaultId: string } | null;
  openModal: (type: 'deposit' | 'withdraw', vaultId: string) => void;
  closeModal: () => void;
}

const initialTxState: TransactionState = {
  status: 'idle',
  txId: null,
  error: null,
};

const initialWalletState: WalletState = {
  connected: false,
  address: null,
  publicKey: null,
  balances: {},
};

export const useAppStore = create<AppStore>((set) => ({
  // Wallet
  walletState: initialWalletState,
  setWallet: (wallet) => set((s) => ({ walletState: { ...s.walletState, ...wallet } })),
  disconnectWallet: () =>
    set({ walletState: initialWalletState, positions: [] }),

  // Vaults
  vaults: [],
  setVaults: (vaults) => set({ vaults }),

  // Positions
  positions: [],
  setPositions: (positions) => set({ positions }),

  // Transaction
  txState: initialTxState,
  setTxState: (tx) => set((s) => ({ txState: { ...s.txState, ...tx } })),
  clearTxState: () => set({ txState: initialTxState }),

  // Modal
  modal: null,
  openModal: (type, vaultId) => set({ modal: { type, vaultId } }),
  closeModal: () => set({ modal: null }),
}));
