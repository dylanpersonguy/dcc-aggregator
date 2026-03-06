# @dcc-agg/sdk

TypeScript SDK for interacting with the DCC Yield Aggregator protocol.

## Clients

- **VaultClient** — Deposit, withdraw, preview, vault state queries
- **StrategyClient** — Harvest, emergency exit, strategy reporting
- **AnalyticsClient** — APY computation, TVL, share price snapshots
- **NodeClient** — Low-level DCC node data queries

## Signer Adapters

- **SeedSigner** — For keeper scripts and CLI (seed phrase signing)
- **BrowserSigner** — For web app (Cubensis Connect / DCC Signer)

## Usage

```typescript
import { VaultClient, SeedSigner } from '@dcc-agg/sdk';

const config = {
  nodeUrl: 'https://nodes.decentralchain.io',
  chainId: 'W' as const,
  explorerUrl: 'https://decentralchain.io',
  registryAddress: '3P...',
};

const vaultClient = new VaultClient(config);

// Read vault state
const state = await vaultClient.getVaultState('3P...');
console.log('TVL:', state.totalAssets);
console.log('Share price:', state.sharePrice);

// Preview deposit
const preview = await vaultClient.previewDeposit('3P...', 100_000_000n);
console.log('Shares out:', preview.shares);

// Execute deposit
const signer = new SeedSigner(seed, config.nodeUrl, config.chainId);
const txId = await vaultClient.deposit(signer, '3P...', {
  vaultId: 'stdcc-yield',
  amount: 100_000_000n,
  assetId: 'stDCC_ASSET_ID',
});
```
