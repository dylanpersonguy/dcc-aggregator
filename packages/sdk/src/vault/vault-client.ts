// ═══════════════════════════════════════════════════════════════
// @dcc-agg/sdk — Vault Client
// ═══════════════════════════════════════════════════════════════

import { NodeClient } from '../client/node-client';
import { Keys } from '../utils/keys';
import { calcSharePrice, previewDeposit, previewWithdraw } from '../utils/math';
import type {
  NetworkConfig,
  VaultMetadata,
  VaultState,
  VaultDisplayInfo,
  UserPosition,
  DepositParams,
  WithdrawParams,
  PreviewResult,
  DccSigner,
} from '../types';

export class VaultClient {
  private readonly node: NodeClient;
  private readonly registryAddress: string;

  constructor(config: NetworkConfig) {
    this.node = new NodeClient(config);
    this.registryAddress = config.registryAddress;
  }

  // ─── Registry Queries ──────────────────────────────────────

  async getVaultCount(): Promise<number> {
    const val = await this.node.getIntegerData(this.registryAddress, Keys.registry.vaultCount());
    return Number(val);
  }

  async getVaultMetadata(vaultId: string): Promise<VaultMetadata> {
    const [name, assetId, vaultType, status, strategy, coreAddr] = await Promise.all([
      this.node.getStringData(this.registryAddress, Keys.registry.vaultName(vaultId)),
      this.node.getStringData(this.registryAddress, Keys.registry.vaultAsset(vaultId)),
      this.node.getStringData(this.registryAddress, Keys.registry.vaultType(vaultId)),
      this.node.getStringData(this.registryAddress, Keys.registry.vaultStatus(vaultId)),
      this.node.getStringData(this.registryAddress, Keys.registry.vaultStrategy(vaultId)),
      this.node.getStringData(this.registryAddress, Keys.registry.vaultCoreAddr(vaultId)),
    ]);

    return {
      vaultId,
      name,
      assetId,
      vaultType: vaultType as VaultMetadata['vaultType'],
      status: status as VaultMetadata['status'],
      strategyAddress: strategy,
      coreAddress: coreAddr,
    };
  }

  // ─── Vault State Queries ───────────────────────────────────

  async getVaultState(coreAddress: string): Promise<VaultState> {
    const k = Keys.vault;
    const [
      totalAssets, idleAssets, strategyAssets, totalShares,
      depositCap, withdrawFeeBps, managementFeeBps, performanceFeeBps,
      lastHarvestTs, paused, emergencyMode,
    ] = await Promise.all([
      this.node.getIntegerData(coreAddress, k.totalAssets()),
      this.node.getIntegerData(coreAddress, k.idleAssets()),
      this.node.getIntegerData(coreAddress, k.strategyAssets()),
      this.node.getIntegerData(coreAddress, k.totalShares()),
      this.node.getIntegerData(coreAddress, k.depositCap()),
      this.node.getIntegerData(coreAddress, k.withdrawFeeBps()),
      this.node.getIntegerData(coreAddress, k.managementFeeBps()),
      this.node.getIntegerData(coreAddress, k.performanceFeeBps()),
      this.node.getIntegerData(coreAddress, k.lastHarvestTs()),
      this.node.getBooleanData(coreAddress, k.paused()),
      this.node.getBooleanData(coreAddress, k.emergencyMode()),
    ]);

    const sharePrice = calcSharePrice(totalAssets, totalShares);

    return {
      totalAssets,
      idleAssets,
      strategyAssets,
      totalShares,
      depositCap,
      withdrawFeeBps: Number(withdrawFeeBps),
      managementFeeBps: Number(managementFeeBps),
      performanceFeeBps: Number(performanceFeeBps),
      lastHarvestTs: Number(lastHarvestTs),
      sharePrice,
      paused,
      emergencyMode,
    };
  }

  // ─── User Position ─────────────────────────────────────────

  async getUserPosition(coreAddress: string, userAddress: string): Promise<UserPosition> {
    const k = Keys.vault;
    const [shares, totalAssets, totalShares] = await Promise.all([
      this.node.getIntegerData(coreAddress, k.userShares(userAddress)),
      this.node.getIntegerData(coreAddress, k.totalAssets()),
      this.node.getIntegerData(coreAddress, k.totalShares()),
    ]);

    const assetsValue = totalShares > 0n ? (shares * totalAssets) / totalShares : 0n;
    const sharePrice = calcSharePrice(totalAssets, totalShares);

    const vaultId = await this.node.getStringData(coreAddress, k.id());

    return { vaultId, shares, assetsValue, sharePrice };
  }

  // ─── Preview ───────────────────────────────────────────────

  async previewDeposit(coreAddress: string, amount: bigint): Promise<PreviewResult> {
    const k = Keys.vault;
    const [totalAssets, totalShares, bootstrapShares] = await Promise.all([
      this.node.getIntegerData(coreAddress, k.totalAssets()),
      this.node.getIntegerData(coreAddress, k.totalShares()),
      this.node.getIntegerData(coreAddress, k.bootstrapShares()),
    ]);

    const shares = previewDeposit(amount, totalShares, totalAssets, bootstrapShares);
    return { shares };
  }

  async previewWithdraw(coreAddress: string, shares: bigint): Promise<PreviewResult> {
    const k = Keys.vault;
    const [totalAssets, totalShares, withdrawFeeBps] = await Promise.all([
      this.node.getIntegerData(coreAddress, k.totalAssets()),
      this.node.getIntegerData(coreAddress, k.totalShares()),
      this.node.getIntegerData(coreAddress, k.withdrawFeeBps()),
    ]);

    const { netAssets, fee } = previewWithdraw(shares, totalShares, totalAssets, withdrawFeeBps);
    return { assets: netAssets, fee };
  }

  // ─── Transaction Builders ──────────────────────────────────

  buildDepositTx(params: DepositParams): unknown {
    const invokeData = {
      type: 16,
      dApp: params.vaultId, // resolved to core address by caller
      call: {
        function: 'deposit',
        args: [],
      },
      payment: [{
        amount: Number(params.amount),
        assetId: params.assetId === 'DCC' ? null : params.assetId,
      }],
      fee: 500_000,
    };
    return invokeData;
  }

  buildWithdrawTx(coreAddress: string, params: WithdrawParams): unknown {
    return {
      type: 16,
      dApp: coreAddress,
      call: {
        function: 'withdraw',
        args: [{ type: 'integer', value: Number(params.shares) }],
      },
      payment: [],
      fee: 500_000,
    };
  }

  // ─── Full deposit flow (sign + broadcast) ──────────────────

  async deposit(signer: DccSigner, coreAddress: string, params: DepositParams): Promise<string> {
    const tx = {
      type: 16,
      dApp: coreAddress,
      call: { function: 'deposit', args: [] },
      payment: [{
        amount: Number(params.amount),
        assetId: params.assetId === 'DCC' ? null : params.assetId,
      }],
      fee: 500_000,
    };

    const signed = await signer.signTransaction(tx);
    const result = await signer.broadcast(signed) as { id: string };
    return result.id;
  }

  async withdraw(signer: DccSigner, coreAddress: string, params: WithdrawParams): Promise<string> {
    const tx = this.buildWithdrawTx(coreAddress, params);
    const signed = await signer.signTransaction(tx);
    const result = await signer.broadcast(signed) as { id: string };
    return result.id;
  }

  // ─── Convenience: List all vaults with display info ────────

  async listVaults(vaultIds: string[]): Promise<VaultDisplayInfo[]> {
    const results: VaultDisplayInfo[] = [];

    for (const id of vaultIds) {
      const meta = await this.getVaultMetadata(id);
      const state = await this.getVaultState(meta.coreAddress);

      const depositCapUsageBps = state.depositCap > 0n
        ? Number((state.totalAssets * 10_000n) / state.depositCap)
        : 0;

      results.push({
        ...meta,
        state,
        tvl: state.totalAssets,
        baseApyBps: 0,    // Populated from analytics
        rewardApyBps: 0,  // Populated from analytics
        totalApyBps: 0,   // Populated from analytics
        riskLevel: this.inferRiskLevel(meta.vaultType),
        depositCapUsageBps,
      });
    }

    return results;
  }

  private inferRiskLevel(vaultType: string): VaultDisplayInfo['riskLevel'] {
    switch (vaultType) {
      case 'single_asset':
      case 'stable':
        return 'safe';
      case 'lp':
      case 'lending':
        return 'balanced';
      default:
        return 'balanced';
    }
  }
}
