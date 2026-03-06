// ═══════════════════════════════════════════════════════════════
// Keeper Config — Per-vault and global configuration
// ═══════════════════════════════════════════════════════════════

import type { HealthStatus } from '@dcc-agg/sdk';

export interface VaultKeeperConfig {
  vaultId: string;
  coreAddress: string;
  strategyAddress: string;
  enabled: boolean;

  // Harvest settings
  harvestMinProfitThreshold: bigint;  // Minimum profit to trigger harvest
  harvestCronSchedule: string;        // Cron expression

  // Rebalance settings
  rebalanceDriftThresholdBps: number; // Max drift from target allocation
  rebalanceCronSchedule: string;

  // Health monitoring
  healthCheckIntervalMs: number;
  healthAlertThreshold: HealthStatus;

  // APY snapshots
  apySnapshotIntervalMs: number;
}

export interface KeeperGlobalConfig {
  nodeUrl: string;
  chainId: string;
  registryAddress: string;
  keeperSeed: string;
  dryRun: boolean;
  logLevel: string;
  alertWebhookUrl: string;
  pollIntervalMs: number;
  vaults: VaultKeeperConfig[];
}

export function loadConfig(): KeeperGlobalConfig {
  return {
    nodeUrl: process.env['DCC_NODE_URL'] ?? 'https://nodes-testnet.decentralchain.io',
    chainId: process.env['DCC_CHAIN_ID'] ?? 'T',
    registryAddress: process.env['VAULT_REGISTRY_ADDRESS'] ?? '',
    keeperSeed: process.env['KEEPER_SEED'] ?? '',
    dryRun: process.env['KEEPER_DRY_RUN'] === 'true',
    logLevel: process.env['KEEPER_LOG_LEVEL'] ?? 'info',
    alertWebhookUrl: process.env['KEEPER_ALERT_WEBHOOK_URL'] ?? '',
    pollIntervalMs: parseInt(process.env['KEEPER_POLL_INTERVAL_MS'] ?? '60000', 10),
    vaults: loadVaultConfigs(),
  };
}

function loadVaultConfigs(): VaultKeeperConfig[] {
  // In production: load from JSON config file or environment
  // For now, return sample configs
  return [
    {
      vaultId: 'stdcc-yield-v1',
      coreAddress: process.env['VAULT_CORE_ADDRESS'] ?? '',
      strategyAddress: process.env['STRATEGY_LENDING_SUPPLY_ADDRESS'] ?? '',
      enabled: true,
      harvestMinProfitThreshold: 1_000_000n, // 0.01 DCC
      harvestCronSchedule: '0 */6 * * *',    // Every 6 hours
      rebalanceDriftThresholdBps: 500,        // 5%
      rebalanceCronSchedule: '0 0 * * *',     // Daily
      healthCheckIntervalMs: 300_000,         // 5 minutes
      healthAlertThreshold: 'yellow',
      apySnapshotIntervalMs: 3_600_000,       // Hourly
    },
  ];
}

// Sample vault configs for all vault types
export const SAMPLE_VAULT_CONFIGS: Omit<VaultKeeperConfig, 'coreAddress' | 'strategyAddress'>[] = [
  {
    vaultId: 'stdcc-yield-v1',
    enabled: true,
    harvestMinProfitThreshold: 1_000_000n,
    harvestCronSchedule: '0 */6 * * *',
    rebalanceDriftThresholdBps: 500,
    rebalanceCronSchedule: '0 0 * * *',
    healthCheckIntervalMs: 300_000,
    healthAlertThreshold: 'yellow',
    apySnapshotIntervalMs: 3_600_000,
  },
  {
    vaultId: 'dcc-crstable-lp-v1',
    enabled: true,
    harvestMinProfitThreshold: 5_000_000n,
    harvestCronSchedule: '0 */4 * * *',
    rebalanceDriftThresholdBps: 300,
    rebalanceCronSchedule: '0 */12 * * *',
    healthCheckIntervalMs: 180_000,
    healthAlertThreshold: 'yellow',
    apySnapshotIntervalMs: 3_600_000,
  },
  {
    vaultId: 'stdcc-dcc-lp-v1',
    enabled: true,
    harvestMinProfitThreshold: 5_000_000n,
    harvestCronSchedule: '0 */4 * * *',
    rebalanceDriftThresholdBps: 300,
    rebalanceCronSchedule: '0 */12 * * *',
    healthCheckIntervalMs: 180_000,
    healthAlertThreshold: 'yellow',
    apySnapshotIntervalMs: 3_600_000,
  },
  {
    vaultId: 'lending-carry-v1',
    enabled: true,
    harvestMinProfitThreshold: 2_000_000n,
    harvestCronSchedule: '0 */8 * * *',
    rebalanceDriftThresholdBps: 200,
    rebalanceCronSchedule: '0 */6 * * *',
    healthCheckIntervalMs: 120_000,
    healthAlertThreshold: 'green',  // Stricter for leverage
    apySnapshotIntervalMs: 1_800_000,
  },
  {
    vaultId: 'crstable-yield-v1',
    enabled: true,
    harvestMinProfitThreshold: 500_000n,
    harvestCronSchedule: '0 */12 * * *',
    rebalanceDriftThresholdBps: 500,
    rebalanceCronSchedule: '0 0 * * *',
    healthCheckIntervalMs: 600_000,
    healthAlertThreshold: 'yellow',
    apySnapshotIntervalMs: 3_600_000,
  },
];
