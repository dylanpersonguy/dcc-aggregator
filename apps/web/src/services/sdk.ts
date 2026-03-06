// ═══════════════════════════════════════════════════════════════
// Web App — SDK Service Layer
// ═══════════════════════════════════════════════════════════════

import {
  VaultClient,
  StrategyClient,
  AnalyticsClient,
  BrowserSigner,
  type NetworkConfig,
  type DccSigner,
} from '@dcc-agg/sdk';

let vaultClient: VaultClient | null = null;
let strategyClient: StrategyClient | null = null;
let analyticsClient: AnalyticsClient | null = null;
let browserSigner: BrowserSigner | null = null;

export function getNetworkConfig(): NetworkConfig {
  return {
    nodeUrl: process.env['NEXT_PUBLIC_DCC_NODE_URL'] ?? 'https://nodes-testnet.decentralchain.io',
    chainId: (process.env['NEXT_PUBLIC_CHAIN_ID'] ?? 'T') as 'W' | 'T',
    explorerUrl: process.env['NEXT_PUBLIC_EXPLORER_URL'] ?? 'https://testnet.decentralchain.io',
    registryAddress: process.env['NEXT_PUBLIC_VAULT_REGISTRY_ADDRESS'] ?? '',
  };
}

export function getVaultClient(): VaultClient {
  if (!vaultClient) {
    vaultClient = new VaultClient(getNetworkConfig());
  }
  return vaultClient;
}

export function getStrategyClient(): StrategyClient {
  if (!strategyClient) {
    strategyClient = new StrategyClient(getNetworkConfig());
  }
  return strategyClient;
}

export function getAnalyticsClient(): AnalyticsClient {
  if (!analyticsClient) {
    analyticsClient = new AnalyticsClient(getNetworkConfig());
  }
  return analyticsClient;
}

export function getSigner(): DccSigner {
  if (!browserSigner) {
    browserSigner = new BrowserSigner(getNetworkConfig().nodeUrl);
  }
  return browserSigner;
}

export function getExplorerTxUrl(txId: string): string {
  const config = getNetworkConfig();
  return `${config.explorerUrl}/tx/${txId}`;
}

export function getExplorerAddressUrl(address: string): string {
  const config = getNetworkConfig();
  return `${config.explorerUrl}/address/${address}`;
}
