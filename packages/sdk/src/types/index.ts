// ═══════════════════════════════════════════════════════════════
// @dcc-agg/sdk — Type Definitions
// ═══════════════════════════════════════════════════════════════

// ─── Network ─────────────────────────────────────────────────

export type ChainId = 'W' | 'T'; // W = mainnet, T = testnet

export interface NetworkConfig {
  nodeUrl: string;
  chainId: ChainId;
  explorerUrl: string;
  registryAddress: string;
}

// ─── Vault ───────────────────────────────────────────────────

export type VaultType = 'single_asset' | 'lp' | 'lending' | 'stable';
export type VaultStatus = 'active' | 'paused' | 'deprecated';
export type RiskLevel = 'safe' | 'balanced' | 'aggressive';
export type HealthStatus = 'green' | 'yellow' | 'red';

export interface VaultMetadata {
  vaultId: string;
  name: string;
  assetId: string;
  vaultType: VaultType;
  status: VaultStatus;
  strategyAddress: string;
  coreAddress: string;
}

export interface VaultState {
  totalAssets: bigint;
  idleAssets: bigint;
  strategyAssets: bigint;
  totalShares: bigint;
  depositCap: bigint;
  withdrawFeeBps: number;
  managementFeeBps: number;
  performanceFeeBps: number;
  lastHarvestTs: number;
  sharePrice: bigint;
  paused: boolean;
  emergencyMode: boolean;
}

export interface VaultDisplayInfo extends VaultMetadata {
  state: VaultState;
  tvl: bigint;
  baseApyBps: number;
  rewardApyBps: number;
  totalApyBps: number;
  riskLevel: RiskLevel;
  depositCapUsageBps: number;
}

// ─── User Position ───────────────────────────────────────────

export interface UserPosition {
  vaultId: string;
  shares: bigint;
  assetsValue: bigint;
  sharePrice: bigint;
}

// ─── Strategy ────────────────────────────────────────────────

export interface StrategyReport {
  totalManagedAssets: bigint;
  pendingRewards: bigint;
  health: HealthStatus;
  lastReportTs: number;
}

// ─── Transaction ─────────────────────────────────────────────

export interface DepositParams {
  vaultId: string;
  amount: bigint;
  assetId: string;
}

export interface WithdrawParams {
  vaultId: string;
  shares: bigint;
}

export interface HarvestParams {
  vaultId: string;
}

export interface PreviewResult {
  shares?: bigint;
  assets?: bigint;
  fee?: bigint;
}

// ─── APY Snapshot ────────────────────────────────────────────

export interface ApySnapshot {
  vaultId: string;
  timestamp: number;
  sharePrice: bigint;
  totalAssets: bigint;
  totalShares: bigint;
  apyBps: number;
}

// ─── Fee Config ──────────────────────────────────────────────

export interface FeeConfig {
  withdrawFeeBps: number;
  managementFeeBps: number;
  performanceFeeBps: number;
}

// ─── Events ──────────────────────────────────────────────────

export interface VaultEvent {
  type: 'deposit' | 'withdraw' | 'harvest' | 'emergency_exit' | 'pause' | 'unpause';
  vaultId: string;
  timestamp: number;
  txId: string;
  data: Record<string, unknown>;
}

// ─── Signer ──────────────────────────────────────────────────

export interface DccSigner {
  getAddress(): Promise<string>;
  getPublicKey(): Promise<string>;
  signTransaction(tx: unknown): Promise<unknown>;
  broadcast(tx: unknown): Promise<unknown>;
}
