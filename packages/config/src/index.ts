// ═══════════════════════════════════════════════════════════════
// @dcc-agg/config — Shared protocol constants & network configs
// ═══════════════════════════════════════════════════════════════

// ── Precision ────────────────────────────────────────────────
export const PRECISION_8 = 100_000_000n;
export const BPS_BASE = 10_000n;

// ── Fee Defaults (basis points) ──────────────────────────────
export const DEFAULT_MANAGEMENT_FEE_BPS = 200;    // 2%
export const DEFAULT_PERFORMANCE_FEE_BPS = 1000;  // 10%
export const DEFAULT_WITHDRAW_FEE_BPS = 10;       // 0.1%
export const MAX_MANAGEMENT_FEE_BPS = 500;        // 5% cap
export const MAX_PERFORMANCE_FEE_BPS = 3000;      // 30% cap
export const MAX_WITHDRAW_FEE_BPS = 100;          // 1% cap

// ── Health Status Codes ──────────────────────────────────────
export const HEALTH_GREEN = 0;
export const HEALTH_YELLOW = 1;
export const HEALTH_RED = 2;

// ── Vault Types ──────────────────────────────────────────────
export const VAULT_TYPES = [
  'stablecoin',
  'blue_chip',
  'lp_farm',
  'liquid_staking',
  'aggressive',
] as const;

export type VaultType = (typeof VAULT_TYPES)[number];

// ── Risk Classification ──────────────────────────────────────
export const RISK_LEVELS = ['low', 'medium', 'high'] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const VAULT_TYPE_RISK: Record<VaultType, RiskLevel> = {
  stablecoin: 'low',
  blue_chip: 'low',
  lp_farm: 'medium',
  liquid_staking: 'medium',
  aggressive: 'high',
};

// ── Bootstrap / Dead Shares ──────────────────────────────────
export const DEAD_SHARES = 1000n;

// ── Network Configs ──────────────────────────────────────────
export interface NetworkConfig {
  chainId: string;
  nodeUrl: string;
  explorerUrl: string;
  registryAddress: string;
}

export const NETWORKS: Record<string, NetworkConfig> = {
  mainnet: {
    chainId: 'D',
    nodeUrl: 'https://nodes.decentralchain.io',
    explorerUrl: 'https://explorer.decentralchain.io',
    registryAddress: '', // set after deploy
  },
  testnet: {
    chainId: 'T',
    nodeUrl: 'https://testnet.decentralchain.io',
    explorerUrl: 'https://testnet-explorer.decentralchain.io',
    registryAddress: '', // set after deploy
  },
  local: {
    chainId: 'L',
    nodeUrl: 'http://localhost:6869',
    explorerUrl: '',
    registryAddress: '',
  },
};

export function getNetwork(env?: string): NetworkConfig {
  const name = env || process.env.DCC_NETWORK || 'testnet';
  const net = NETWORKS[name];
  if (!net) throw new Error(`Unknown network: ${name}`);
  return net;
}

// ── Keeper Timing Defaults ───────────────────────────────────
export const KEEPER_DEFAULTS = {
  harvestIntervalMs: 60_000,
  rebalanceIntervalMs: 300_000,
  apySnapshotIntervalMs: 3_600_000,
  healthCheckIntervalMs: 30_000,
  retryAttempts: 3,
  retryBaseDelayMs: 2_000,
  driftThresholdBps: 500,
  minProfitThreshold: 10_000_000n, // 0.1 DCC
};
