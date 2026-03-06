// ═══════════════════════════════════════════════════════════════
// @dcc-agg/sdk — Analytics Client (APY computation, TVL history)
// ═══════════════════════════════════════════════════════════════

import { NodeClient } from '../client/node-client';
import { Keys } from '../utils/keys';
import { calcSharePrice, calcApyFromSnapshots } from '../utils/math';
import type { NetworkConfig, ApySnapshot } from '../types';

export class AnalyticsClient {
  private readonly node: NodeClient;

  // In-memory snapshot store (production would use a database)
  private snapshots: Map<string, ApySnapshot[]> = new Map();

  constructor(config: NetworkConfig) {
    this.node = new NodeClient(config);
  }

  // ─── Snapshot Collection ───────────────────────────────────

  async takeSnapshot(vaultId: string, coreAddress: string): Promise<ApySnapshot> {
    const k = Keys.vault;
    const [totalAssets, totalShares] = await Promise.all([
      this.node.getIntegerData(coreAddress, k.totalAssets()),
      this.node.getIntegerData(coreAddress, k.totalShares()),
    ]);

    const sharePrice = calcSharePrice(totalAssets, totalShares);
    const now = Date.now();

    const snapshot: ApySnapshot = {
      vaultId,
      timestamp: now,
      sharePrice,
      totalAssets,
      totalShares,
      apyBps: 0, // Computed below
    };

    // Compute APY from previous snapshot
    const history = this.snapshots.get(vaultId) ?? [];
    if (history.length > 0) {
      const prev = history[history.length - 1]!;
      snapshot.apyBps = calcApyFromSnapshots(
        prev.sharePrice,
        snapshot.sharePrice,
        BigInt(snapshot.timestamp - prev.timestamp),
      );
    }

    history.push(snapshot);
    this.snapshots.set(vaultId, history);

    return snapshot;
  }

  // ─── APY Queries ───────────────────────────────────────────

  getLatestApy(vaultId: string): number {
    const history = this.snapshots.get(vaultId);
    if (!history || history.length === 0) return 0;
    return history[history.length - 1]!.apyBps;
  }

  getApyHistory(vaultId: string, limit = 100): ApySnapshot[] {
    const history = this.snapshots.get(vaultId) ?? [];
    return history.slice(-limit);
  }

  /**
   * Compute 7-day rolling APY from snapshots.
   */
  get7dApy(vaultId: string): number {
    const history = this.snapshots.get(vaultId) ?? [];
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = history.filter((s) => s.timestamp >= sevenDaysAgo);

    if (recent.length < 2) return this.getLatestApy(vaultId);

    const first = recent[0]!;
    const last = recent[recent.length - 1]!;
    return calcApyFromSnapshots(
      first.sharePrice,
      last.sharePrice,
      BigInt(last.timestamp - first.timestamp),
    );
  }

  // ─── TVL ───────────────────────────────────────────────────

  async getTvl(coreAddress: string): Promise<bigint> {
    return this.node.getIntegerData(coreAddress, Keys.vault.totalAssets());
  }

  async getAggregatedTvl(coreAddresses: string[]): Promise<bigint> {
    let total = 0n;
    for (const addr of coreAddresses) {
      total += await this.getTvl(addr);
    }
    return total;
  }

  // ─── Share Price ───────────────────────────────────────────

  async getCurrentSharePrice(coreAddress: string): Promise<bigint> {
    const k = Keys.vault;
    const [totalAssets, totalShares] = await Promise.all([
      this.node.getIntegerData(coreAddress, k.totalAssets()),
      this.node.getIntegerData(coreAddress, k.totalShares()),
    ]);
    return calcSharePrice(totalAssets, totalShares);
  }
}
