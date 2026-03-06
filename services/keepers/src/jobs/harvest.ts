// ═══════════════════════════════════════════════════════════════
// Keeper Job — Harvest
// ═══════════════════════════════════════════════════════════════
//
// Monitors pending rewards and triggers harvest when
// profit exceeds the configured threshold.
// ═══════════════════════════════════════════════════════════════

import { StrategyClient, VaultClient, type DccSigner, type NetworkConfig } from '@dcc-agg/sdk';
import type { VaultKeeperConfig } from '../config/keeper-config';
import { Logger } from '../utils/logger';
import { withIdempotency, withRetry } from '../utils/execution';
import { AlertDispatcher } from '../alerts/dispatcher';

export class HarvestJob {
  private readonly logger: Logger;
  private readonly vaultClient: VaultClient;
  private readonly strategyClient: StrategyClient;
  private readonly signer: DccSigner;
  private readonly alerts: AlertDispatcher;
  private readonly dryRun: boolean;

  constructor(
    config: NetworkConfig,
    signer: DccSigner,
    alerts: AlertDispatcher,
    dryRun: boolean,
  ) {
    this.logger = new Logger('harvest-job');
    this.vaultClient = new VaultClient(config);
    this.strategyClient = new StrategyClient(config);
    this.signer = signer;
    this.alerts = alerts;
    this.dryRun = dryRun;
  }

  async execute(vaultConfig: VaultKeeperConfig): Promise<void> {
    const jobId = `harvest:${vaultConfig.vaultId}`;
    const { canRun, release } = withIdempotency(jobId);
    if (!canRun) return;

    const log = this.logger.child(vaultConfig.vaultId);

    try {
      // Step 1: Check strategy state
      const report = await this.strategyClient.getStrategyReport(vaultConfig.strategyAddress);
      log.info('Strategy report', {
        totalManaged: report.totalManagedAssets.toString(),
        pendingRewards: report.pendingRewards.toString(),
        health: report.health,
      });

      // Step 2: Check health
      if (report.health === 'red') {
        log.warn('Strategy unhealthy, skipping harvest');
        await this.alerts.dispatch({
          severity: 'warning',
          vaultId: vaultConfig.vaultId,
          title: 'Strategy Unhealthy',
          message: `Strategy ${vaultConfig.strategyAddress} health is RED`,
          timestamp: Date.now(),
        });
        return;
      }

      // Step 3: Check vault state
      const vaultState = await this.vaultClient.getVaultState(vaultConfig.coreAddress);
      if (vaultState.paused) {
        log.info('Vault paused, skipping harvest');
        return;
      }

      // Step 4: Check harvest cooldown
      const now = Date.now();
      const cooldownMs = 3_600_000; // 1 hour (from contract)
      if (now - vaultState.lastHarvestTs < cooldownMs) {
        log.debug('Harvest cooldown active', {
          lastHarvest: vaultState.lastHarvestTs,
          cooldownRemaining: cooldownMs - (now - vaultState.lastHarvestTs),
        });
        return;
      }

      // Step 5: Check if profit exceeds threshold
      if (report.pendingRewards < vaultConfig.harvestMinProfitThreshold) {
        log.debug('Below harvest threshold', {
          pending: report.pendingRewards.toString(),
          threshold: vaultConfig.harvestMinProfitThreshold.toString(),
        });
        return;
      }

      // Step 6: Execute harvest
      log.info('Executing harvest', {
        pendingRewards: report.pendingRewards.toString(),
        dryRun: this.dryRun,
      });

      if (this.dryRun) {
        log.info('DRY RUN: Would harvest', { strategy: vaultConfig.strategyAddress });
        return;
      }

      const txId = await withRetry(
        () => this.strategyClient.harvest(this.signer, vaultConfig.strategyAddress),
        { maxRetries: 2, jobId },
      );

      log.info('Harvest executed', { txId });

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      log.error('Harvest failed', { error: errorMsg });
      await this.alerts.dispatch({
        severity: 'critical',
        vaultId: vaultConfig.vaultId,
        title: 'Harvest Failed',
        message: errorMsg,
        timestamp: Date.now(),
      });
    } finally {
      release();
    }
  }
}
