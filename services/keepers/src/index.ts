// ═══════════════════════════════════════════════════════════════
// Keeper — Main Entry Point & Scheduler
// ═══════════════════════════════════════════════════════════════

import { SeedSigner, type NetworkConfig } from '@dcc-agg/sdk';
import { loadConfig } from './config/keeper-config';
import { HarvestJob } from './jobs/harvest';
import { RebalanceJob } from './jobs/rebalance';
import { ApySnapshotJob } from './jobs/apy-snapshot';
import { HealthMonitor } from './monitors/health';
import { AlertDispatcher } from './alerts/dispatcher';
import { Logger } from './utils/logger';
import { cleanupExecutionLog } from './utils/execution';

const logger = new Logger('keeper-main');

async function main(): Promise<void> {
  logger.info('Starting DCC Yield Aggregator Keeper');

  // Load configuration
  const config = loadConfig();
  logger.info('Config loaded', {
    nodeUrl: config.nodeUrl,
    chainId: config.chainId,
    dryRun: config.dryRun,
    vaultCount: config.vaults.length,
  });

  if (!config.keeperSeed) {
    logger.error('KEEPER_SEED not set');
    process.exit(1);
  }

  // Initialize services
  const networkConfig: NetworkConfig = {
    nodeUrl: config.nodeUrl,
    chainId: config.chainId as 'W' | 'T',
    explorerUrl: '',
    registryAddress: config.registryAddress,
  };

  const signer = new SeedSigner(config.keeperSeed, config.nodeUrl, config.chainId);
  const alerts = new AlertDispatcher(config.alertWebhookUrl);

  const harvestJob = new HarvestJob(networkConfig, signer, alerts, config.dryRun);
  const rebalanceJob = new RebalanceJob(networkConfig, signer, alerts, config.dryRun);
  const apySnapshot = new ApySnapshotJob(networkConfig);
  const healthMonitor = new HealthMonitor(networkConfig, signer, alerts, config.dryRun);

  const keeperAddress = await signer.getAddress();
  logger.info('Keeper address', { address: keeperAddress });

  // ─── Main Loop ───────────────────────────────────────────────

  async function runCycle(): Promise<void> {
    for (const vault of config.vaults) {
      if (!vault.enabled) continue;

      try {
        // Health check (always runs)
        await healthMonitor.check(vault);

        // Harvest check
        await harvestJob.execute(vault);

        // Rebalance check
        await rebalanceJob.execute(vault);

        // APY snapshot
        await apySnapshot.execute(vault);

      } catch (err) {
        logger.error('Vault cycle error', {
          vaultId: vault.vaultId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    // Cleanup old execution entries
    cleanupExecutionLog();
  }

  // Initial run
  await runCycle();

  // Schedule recurring runs
  const intervalMs = config.pollIntervalMs;
  logger.info('Scheduling recurring cycle', { intervalMs });

  setInterval(() => {
    runCycle().catch((err) => {
      logger.error('Cycle error', {
        error: err instanceof Error ? err.message : String(err),
      });
    });
  }, intervalMs);

  // Graceful shutdown
  process.on('SIGINT', () => {
    logger.info('Received SIGINT, shutting down');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    logger.info('Received SIGTERM, shutting down');
    process.exit(0);
  });

  logger.info('Keeper running');
}

main().catch((err) => {
  logger.error('Fatal error', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
