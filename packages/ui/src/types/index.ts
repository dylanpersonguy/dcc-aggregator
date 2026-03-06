// ═══════════════════════════════════════════════════════════════
// Shared types for @dcc-agg/ui
// ═══════════════════════════════════════════════════════════════

export type RiskLevel = 'low' | 'medium' | 'high';

export interface ApyBreakdownData {
  baseApyBps: number;
  rewardApyBps: number;
  totalApyBps: number;
  period: '7d' | '30d' | 'live';
}

export interface VaultSummary {
  vaultId: string;
  name: string;
  assetId: string;
  tvl: bigint;
  totalApyBps: number;
  risk: RiskLevel;
  paused: boolean;
  emergency: boolean;
  depositCapTotal: bigint;
  totalAssets: bigint;
}

export interface WalletInfo {
  address: string;
  connected: boolean;
}

export interface TxStatus {
  status: 'idle' | 'pending' | 'confirming' | 'confirmed' | 'failed';
  txId?: string;
  error?: string;
}
