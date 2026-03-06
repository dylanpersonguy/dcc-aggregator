// ═══════════════════════════════════════════════════════════════
// @dcc-agg/sdk — Key schema mirroring contracts/ride/lib/keys.ride
// ═══════════════════════════════════════════════════════════════

export const Keys = {
  // ─── Registry Keys ───────────────────────────────────────────
  registry: {
    vaultExists: (id: string) => `registry:vault:exists:${id}`,
    vaultName: (id: string) => `registry:vault:name:${id}`,
    vaultAsset: (id: string) => `registry:vault:asset:${id}`,
    vaultType: (id: string) => `registry:vault:type:${id}`,
    vaultStatus: (id: string) => `registry:vault:status:${id}`,
    vaultStrategy: (id: string) => `registry:vault:strategy:${id}`,
    vaultCoreAddr: (id: string) => `registry:vault:coreAddr:${id}`,
    strategyApproved: (addr: string) => `registry:strategy:approved:${addr}`,
    strategyName: (addr: string) => `registry:strategy:name:${addr}`,
    vaultCount: () => 'registry:vault:count',
    initialized: () => 'registry:initialized',
  },

  // ─── Vault State Keys ───────────────────────────────────────
  vault: {
    id: () => 'vault:id',
    registryAddr: () => 'vault:registryAddr',
    assetId: () => 'vault:assetId',
    totalAssets: () => 'vault:totalAssets',
    idleAssets: () => 'vault:idleAssets',
    strategyAssets: () => 'vault:strategyAssets',
    totalShares: () => 'vault:totalShares',
    userShares: (addr: string) => `vault:userShares:${addr}`,
    lastHarvestTs: () => 'vault:lastHarvestTs',
    depositCap: () => 'vault:depositCap',
    withdrawFeeBps: () => 'vault:withdrawFeeBps',
    managementFeeBps: () => 'vault:managementFeeBps',
    performanceFeeBps: () => 'vault:performanceFeeBps',
    strategyAddr: () => 'vault:strategyAddr',
    paused: () => 'vault:paused',
    emergencyMode: () => 'vault:emergencyMode',
    initialized: () => 'vault:initialized',
    bootstrapShares: () => 'vault:bootstrapShares',
    minSharesIssuance: () => 'vault:minSharesIssuance',
    maxSlippageBps: () => 'vault:maxSlippageBps',
    maxStrategyAllocBps: () => 'vault:maxStrategyAllocBps',
    harvestCooldownMs: () => 'vault:harvestCooldownMs',
    feeRecipient: () => 'vault:feeRecipient',
  },

  // ─── Strategy Keys ──────────────────────────────────────────
  strategy: {
    totalManaged: () => 'strategy:totalManaged',
    pendingRewards: () => 'strategy:pendingRewards',
    health: () => 'strategy:health',
    lastReportTs: () => 'strategy:lastReportTs',
  },

  // ─── Role Keys ──────────────────────────────────────────────
  role: {
    admin: (addr: string) => `role:admin:${addr}`,
    guardian: (addr: string) => `role:guardian:${addr}`,
    keeper: (addr: string) => `role:keeper:${addr}`,
    strategist: (addr: string) => `role:strategist:${addr}`,
    feeRecipient: () => 'role:feeRecipient',
  },

  // ─── Pause Keys ─────────────────────────────────────────────
  pause: {
    global: () => 'pause:global',
    vault: (id: string) => `pause:vault:${id}`,
  },
} as const;
