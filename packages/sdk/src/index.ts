// ═══════════════════════════════════════════════════════════════
// @dcc-agg/sdk — Public API
// ═══════════════════════════════════════════════════════════════

// Clients
export { NodeClient } from './client/node-client';
export { VaultClient } from './vault/vault-client';
export { StrategyClient } from './strategy/strategy-client';
export { AnalyticsClient } from './analytics/analytics-client';

// Signer adapters
export { SeedSigner, BrowserSigner } from './signer/signer-adapter';

// Utils
export { Keys } from './utils/keys';
export {
  calcSharesOnDeposit,
  calcAssetsOnWithdraw,
  previewDeposit,
  previewWithdraw,
  applyFeeBps,
  calcManagementFee,
  calcPerformanceFee,
  calcSharePrice,
  calcApyFromSnapshots,
  PRECISION_8,
  BPS_BASE,
  MS_PER_YEAR,
} from './utils/math';

// Types
export type {
  ChainId,
  NetworkConfig,
  VaultType,
  VaultStatus,
  RiskLevel,
  HealthStatus,
  VaultMetadata,
  VaultState,
  VaultDisplayInfo,
  UserPosition,
  StrategyReport,
  DepositParams,
  WithdrawParams,
  HarvestParams,
  PreviewResult,
  ApySnapshot,
  FeeConfig,
  VaultEvent,
  DccSigner,
} from './types';
