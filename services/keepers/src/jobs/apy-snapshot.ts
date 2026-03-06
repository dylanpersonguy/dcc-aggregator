// ═══════════════════════════════════════════════════════════════
// Keeper Job — APY Snapshots
// ═══════════════════════════════════════════════════════════════

import { AnalyticsClient, type NetworkConfig } from '@dcc-agg/sdk';
import type { VaultKeeperConfig } from '../config/keeper-config';
import { Logger } from '../utils/logger';

export class ApySnapshotJob {
  private readonly logger: Logger;
  private readonly analytics: AnalyticsClient;

  constructor(config: NetworkConfig) {
    this.logger = new Logger('apy-snapshot');
    this.analytics = new AnalyticsClient(config);
  }

  async execute(vaultConfig: VaultKeeperConfig): Promise<void> {
    const log = this.logger.child(vaultConfig.vaultId);

    try {
      const snapshot = await this.analytics.takeSnapshot(
        vaultConfig.vaultId,
        vaultConfig.coreAddress,
      );

      log.info('APY snapshot taken', {
        sharePrice: snapshot.sharePrice.toString(),
        totalAssets: snapshot.totalAssets.toString(),
        apyBps: snapshot.apyBps,
      });

    } catch (err) {
      log.error('APY snapshot failed', {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  getAnalytics(): AnalyticsClient {
    return this.analytics;
  }
}
