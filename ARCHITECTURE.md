# DCC Yield Aggregator — Architecture Overview

## System Layers

### Layer 1: Smart Contracts (RIDE)

The on-chain layer provides deterministic, auditable state management.

```
VaultRegistry (singleton)
    │
    ├── VaultCore (one per vault)
    │       │
    │       └── StrategyAdapter (one active per vault)
    │               │
    │               └── Underlying Protocol (DEX, Farm, Lending, etc.)
    │
    └── AccessControl / Config (shared state)
```

**VaultRegistry** — Central registry for all vaults, strategies, roles, and pause states. Single source of truth for vault metadata.

**VaultCore** — Handles deposit/withdraw, share minting/burning, fee accounting. Routes funds to the active strategy via the strategy adapter interface.

**StrategyAdapter** — Standardized interface for interacting with underlying DeFi protocols. Each adapter encapsulates protocol-specific logic behind a uniform API.

### Layer 2: SDK (@dcc-agg/sdk)

TypeScript SDK for all contract interactions. Abstracts transaction building, signing, and state queries.

```
SDK
├── VaultClient       — deposit, withdraw, previewDeposit, previewWithdraw
├── StrategyClient    — harvest, report, emergencyExit
├── RegistryClient    — vault listing, metadata queries
├── AnalyticsClient   — APY computation, TVL history
├── SignerAdapter      — Wraps DCC signer / signature adapters
└── Types             — Shared type definitions
```

### Layer 3: Keeper Service

Off-chain automation that monitors and acts on vault state.

```
Keeper Service
├── HarvestJob        — Trigger harvest when profit > threshold
├── RebalanceJob      — Rebalance if drift > threshold
├── HealthMonitor     — Watch strategy health, trigger emergency exit
├── ApySnapshotJob    — Periodic APY snapshots for analytics
├── AlertDispatcher   — Webhook/log alerts on anomalies
└── Scheduler         — Cron-based job orchestration
```

### Layer 4: Web Application

Next.js frontend providing the user interface.

```
Pages
├── /                 — Vault list (filterable by type, risk, APY)
├── /vault/[id]       — Vault detail (deposit/withdraw, strategy info)
├── /portfolio        — User positions, PnL, history
└── /docs             — Link to docs site

Key Components
├── VaultCard         — Summary card for vault list
├── DepositModal      — Deposit flow with preview
├── WithdrawModal     — Withdraw flow with preview
├── ApyBreakdown      — Base + reward + total APY
├── RiskBadge         — Safe / Balanced / Aggressive
├── TvlDisplay        — Total value locked
└── WalletConnect     — DCC wallet connection
```

## Data Flow

### Deposit Flow

```
User → Web App → SDK.previewDeposit() → Read contract state
                 SDK.deposit()         → Build InvokeScript tx
                                       → Sign with DCC Signer
                                       → Broadcast to node
                                       → VaultCore.deposit()
                                         ├── Validate: not paused, cap not exceeded
                                         ├── Calculate sharesOut
                                         ├── Mint shares
                                         ├── Update totalAssets, idleAssets
                                         └── Optionally route to strategy
```

### Harvest Flow

```
Keeper → SDK.shouldHarvest()  → Read pending rewards, last harvest ts
         SDK.harvest()        → Build InvokeScript tx
                              → Sign with keeper key
                              → Broadcast
                              → StrategyAdapter.harvest()
                                ├── Claim rewards from protocol
                                ├── Swap/compound rewards
                                ├── Report new totalManagedAssets
                                └── VaultCore updates strategyAssets
```

### Withdraw Flow

```
User → SDK.previewWithdraw() → Read state, compute assetsOut
       SDK.withdraw()        → InvokeScript → VaultCore.withdraw()
                               ├── Burn shares
                               ├── If idleAssets >= assetsOut → transfer
                               ├── Else → recall from strategy
                               ├── Apply withdrawal fee if configured
                               └── Transfer assets to user
```

## State Schema

All state is stored in contract data entries with namespaced keys:

```
registry:vault:*          — Vault metadata
vault:*                   — Vault financial state
strategy:*                — Strategy reporting state
role:*                    — RBAC mappings
pause:*                   — Pause flags
```

See contracts/ride/lib/keys.ride for the complete key schema.

## Fee Model

| Fee Type | Default | Range | Charged |
|----------|---------|-------|---------|
| Management Fee | 200 bps (2%) | 0–500 bps | Annually, pro-rated at harvest |
| Performance Fee | 1000 bps (10%) | 0–3000 bps | On realized profit at harvest |
| Withdrawal Fee | 10 bps (0.1%) | 0–100 bps | At withdrawal |

## Risk Classification

- **Safe** — Single-asset, no leverage, blue-chip protocols only
- **Balanced** — LP positions, auto-compounding, established protocols
- **Aggressive** — Leverage, newer protocols, higher complexity

## Upgrade Path

Contracts are immutable once deployed. Upgrades follow a migration pattern:
1. Deploy new contract version
2. Pause old vault
3. Emergency exit from old strategy
4. Users withdraw from old vault
5. Users deposit into new vault
6. Alternative: guardian-assisted migration script
