// ═══════════════════════════════════════════════════════════════
// Keeper — Health Monitor
// ═══════════════════════════════════════════════════════════════
//
// Continuously monitors strategy health and triggers emergency
// exit when health degrades past the configured threshold.
// ═══════════════════════════════════════════════════════════════

import { StrategyClient, type DccSigner, type HealthStatus, type NetworkConfig } from '@dcc-agg/sdk';
import type { VaultKeeperConfig } from '../config/keeper-config';
import { Logger } from '../utils/logger';
import { AlertDispatcher } from '../alerts/dispatcher';

const HEALTH_PRIORITY: Record<HealthStatus, number> = {
  green: 0,
  yellow: 1,
  red: 2,
};

export class HealthMonitor {
  private readonly logger: Logger;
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
    this.logger = new Logger('health-monitor');
    this.strategyClient = new StrategyClient(config);
    this.signer = signer;
    this.alerts = alerts;
    this.dryRun = dryRun;
  }

  async check(vaultConfig: VaultKeeperConfig): Promise<void> {
    const log = this.logger.child(vaultConfig.vaultId);

    try {
      const report = await this.strategyClient.getStrategyReport(vaultConfig.strategyAddress);

      log.debug('Health check', {
        health: report.health,
        totalManaged: report.totalManagedAssets.toString(),
        lastReport: report.lastReportTs,
      });

      const thresholdPriority = HEALTH_PRIORITY[vaultConfig.healthAlertThreshold];
      const currentPriority = HEALTH_PRIORITY[report.health];

      if (currentPriority >= thresholdPriority && report.health !== 'green') {
        await this.alerts.dispatch({
          severity: report.health === 'red' ? 'critical' : 'warning',
          vaultId: vaultConfig.vaultId,
          title: `Strategy Health: ${report.health.toUpperCase()}`,
          message: `Strategy ${vaultConfig.strategyAddress} health degraded to ${report.health}`,
          data: {
            totalManaged: report.totalManagedAssets.toString(),
            lastReport: report.lastReportTs,
          },
          timestamp: Date.now(),
        });
      }

      // Auto emergency exit on RED
      if (report.health === 'red') {
        log.warn('RED health detected — initiating emergency exit', {
          dryRun: this.dryRun,
        });

        if (!this.dryRun) {
          const txId = await this.strategyClient.emergencyExit(
            this.signer,
            vaultConfig.strategyAddress,
          );
          log.info('Emergency exit executed', { txId });

          await this.alerts.dispatch({
            severity: 'critical',
            vaultId: vaultConfig.vaultId,
            title: 'Emergency Exit Triggered',
            message: `Auto emergency exit for strategy ${vaultConfig.strategyAddress}`,
            data: { txId },
            timestamp: Date.now(),
          });
        }
      }

      // Stale report check (no report in > 24 hours)
      const staleThresholdMs = 24 * 60 * 60 * 1000;
      if (Date.now() - report.lastReportTs > staleThresholdMs) {
        await this.alerts.dispatch({
          severity: 'warning',
          vaultId: vaultConfig.vaultId,
          title: 'Stale Strategy Report',
          message: `No strategy report in ${Math.floor((Date.now() - report.lastReportTs) / 3_600_000)} hours`,
          timestamp: Date.now(),
        });
      }

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      log.error('Health check failed', { error: errorMsg });
      await this.alerts.dispatch({
        severity: 'critical',
        vaultId: vaultConfig.vaultId,
        title: 'Health Check Failed',
        message: errorMsg,
        timestamp: Date.now(),
      });
    }
  }
}
