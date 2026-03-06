// ═══════════════════════════════════════════════════════════════
// Keeper Job — Rebalance
// ═══════════════════════════════════════════════════════════════
//
// Monitors allocation drift between idle and strategy assets.
// Pushes or recalls funds to maintain target allocation.
// ═══════════════════════════════════════════════════════════════

import { VaultClient, StrategyClient, type DccSigner, type NetworkConfig } from '@dcc-agg/sdk';
import type { VaultKeeperConfig } from '../config/keeper-config';
import { Logger } from '../utils/logger';
import { withIdempotency, withRetry } from '../utils/execution';
import { AlertDispatcher } from '../alerts/dispatcher';

export class RebalanceJob {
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
    this.logger = new Logger('rebalance-job');
    this.vaultClient = new VaultClient(config);
    this.strategyClient = new StrategyClient(config);
    this.signer = signer;
    this.alerts = alerts;
    this.dryRun = dryRun;
  }

  async execute(vaultConfig: VaultKeeperConfig): Promise<void> {
    const jobId = `rebalance:${vaultConfig.vaultId}`;
    const { canRun, release } = withIdempotency(jobId);
    if (!canRun) return;

    const log = this.logger.child(vaultConfig.vaultId);

    try {
      const state = await this.vaultClient.getVaultState(vaultConfig.coreAddress);

      if (state.paused || state.emergencyMode) {
        log.info('Vault paused/emergency, skipping rebalance');
        return;
      }

      if (state.totalAssets === 0n) {
        log.debug('Empty vault, skipping');
        return;
      }

      // Calculate current allocation
      const allocBps = Number((state.strategyAssets * 10_000n) / state.totalAssets);
      const targetAllocBps = 9500; // From contract: maxStrategyAllocBps
      const drift = Math.abs(allocBps - targetAllocBps);

      log.info('Allocation check', {
        idle: state.idleAssets.toString(),
        strategy: state.strategyAssets.toString(),
        total: state.totalAssets.toString(),
        allocBps,
        targetBps: targetAllocBps,
        driftBps: drift,
        thresholdBps: vaultConfig.rebalanceDriftThresholdBps,
      });

      if (drift < vaultConfig.rebalanceDriftThresholdBps) {
        log.debug('Within drift threshold');
        return;
      }

      // Check strategy health before pushing
      const report = await this.strategyClient.getStrategyReport(vaultConfig.strategyAddress);
      if (report.health === 'red') {
        log.warn('Strategy unhealthy, skipping rebalance');
        return;
      }

      if (allocBps < targetAllocBps) {
        // Under-allocated to strategy: push more funds
        const targetStrategyAssets = (state.totalAssets * BigInt(targetAllocBps)) / 10_000n;
        const pushAmount = targetStrategyAssets - state.strategyAssets;
        const safePush = pushAmount < state.idleAssets ? pushAmount : state.idleAssets / 2n;

        if (safePush <= 0n) return;

        log.info('Pushing to strategy', { amount: safePush.toString(), dryRun: this.dryRun });

        if (!this.dryRun) {
          const tx = this.strategyClient.buildPushToStrategyTx(vaultConfig.coreAddress, safePush);
          const signed = await this.signer.signTransaction(tx);
          const result = await this.signer.broadcast(signed) as { id: string };
          log.info('Push executed', { txId: result.id });
        }

      } else {
        // Over-allocated: recall from strategy
        const targetStrategyAssets = (state.totalAssets * BigInt(targetAllocBps)) / 10_000n;
        const recallAmount = state.strategyAssets - targetStrategyAssets;

        if (recallAmount <= 0n) return;

        log.info('Recalling from strategy', { amount: recallAmount.toString(), dryRun: this.dryRun });

        if (!this.dryRun) {
          const tx = this.strategyClient.buildRecallFromStrategyTx(vaultConfig.coreAddress, recallAmount);
          const signed = await this.signer.signTransaction(tx);
          const result = await this.signer.broadcast(signed) as { id: string };
          log.info('Recall executed', { txId: result.id });
        }
      }

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      log.error('Rebalance failed', { error: errorMsg });
      await this.alerts.dispatch({
        severity: 'warning',
        vaultId: vaultConfig.vaultId,
        title: 'Rebalance Failed',
        message: errorMsg,
        timestamp: Date.now(),
      });
    } finally {
      release();
    }
  }
}
