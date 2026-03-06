// ═══════════════════════════════════════════════════════════════
// @dcc-agg/sdk — Strategy Client
// ═══════════════════════════════════════════════════════════════

import { NodeClient } from '../client/node-client';
import { Keys } from '../utils/keys';
import type { NetworkConfig, StrategyReport, HealthStatus, DccSigner } from '../types';

export class StrategyClient {
  private readonly node: NodeClient;

  constructor(config: NetworkConfig) {
    this.node = new NodeClient(config);
  }

  // ─── Read Strategy State ───────────────────────────────────

  async getStrategyReport(strategyAddress: string): Promise<StrategyReport> {
    const k = Keys.strategy;
    const [totalManaged, pendingRewards, health, lastReportTs] = await Promise.all([
      this.node.getIntegerData(strategyAddress, k.totalManaged()),
      this.node.getIntegerData(strategyAddress, k.pendingRewards()),
      this.node.getStringData(strategyAddress, k.health()),
      this.node.getIntegerData(strategyAddress, k.lastReportTs()),
    ]);

    return {
      totalManagedAssets: totalManaged,
      pendingRewards,
      health: (health || 'green') as HealthStatus,
      lastReportTs: Number(lastReportTs),
    };
  }

  // ─── Keeper Actions ────────────────────────────────────────

  async harvest(signer: DccSigner, strategyAddress: string): Promise<string> {
    const tx = {
      type: 16,
      dApp: strategyAddress,
      call: { function: 'harvest', args: [] },
      payment: [],
      fee: 900_000, // Higher fee for complex txs
    };

    const signed = await signer.signTransaction(tx);
    const result = await signer.broadcast(signed) as { id: string };
    return result.id;
  }

  async emergencyExit(signer: DccSigner, strategyAddress: string): Promise<string> {
    const tx = {
      type: 16,
      dApp: strategyAddress,
      call: { function: 'emergencyExit', args: [] },
      payment: [],
      fee: 900_000,
    };

    const signed = await signer.signTransaction(tx);
    const result = await signer.broadcast(signed) as { id: string };
    return result.id;
  }

  async updateHealth(
    signer: DccSigner,
    strategyAddress: string,
    status: HealthStatus,
  ): Promise<string> {
    const tx = {
      type: 16,
      dApp: strategyAddress,
      call: {
        function: 'updateHealth',
        args: [{ type: 'string', value: status }],
      },
      payment: [],
      fee: 500_000,
    };

    const signed = await signer.signTransaction(tx);
    const result = await signer.broadcast(signed) as { id: string };
    return result.id;
  }

  // ─── Push / Recall (called through VaultCore) ──────────────

  buildPushToStrategyTx(
    vaultCoreAddress: string,
    amount: bigint,
  ): unknown {
    return {
      type: 16,
      dApp: vaultCoreAddress,
      call: {
        function: 'pushToStrategy',
        args: [{ type: 'integer', value: Number(amount) }],
      },
      payment: [],
      fee: 900_000,
    };
  }

  buildRecallFromStrategyTx(
    vaultCoreAddress: string,
    amount: bigint,
  ): unknown {
    return {
      type: 16,
      dApp: vaultCoreAddress,
      call: {
        function: 'recallFromStrategy',
        args: [{ type: 'integer', value: Number(amount) }],
      },
      payment: [],
      fee: 900_000,
    };
  }
}
