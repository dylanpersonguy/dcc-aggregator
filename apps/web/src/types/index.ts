// ═══════════════════════════════════════════════════════════════
// Web App — Type Definitions
// ═══════════════════════════════════════════════════════════════

import type { VaultDisplayInfo, UserPosition, NetworkConfig } from '@dcc-agg/sdk';

export interface AppConfig {
  network: NetworkConfig;
  vaultIds: string[];
}

export interface WalletState {
  connected: boolean;
  address: string | null;
  publicKey: string | null;
  balances: Record<string, bigint>;
}

export interface VaultPageData extends VaultDisplayInfo {
  userPosition: UserPosition | null;
  harvestHistory: HarvestEvent[];
}

export interface HarvestEvent {
  txId: string;
  timestamp: number;
  profit: string;
  sharePrice: string;
}

export type TransactionStatus = 'idle' | 'pending' | 'confirming' | 'confirmed' | 'failed';

export interface TransactionState {
  status: TransactionStatus;
  txId: string | null;
  error: string | null;
}
