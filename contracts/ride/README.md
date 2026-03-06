# RIDE Smart Contracts

## Contract Architecture

```
contracts/ride/
├── core/
│   ├── vault_registry.ride     — Central registry, roles, pause
│   └── vault_core.ride         — Deposit/withdraw, shares, fees
├── strategies/
│   ├── strategy_base.ride      — Shared strategy interface helpers
│   ├── farm_auto_compound.ride — LP farm auto-compound strategy
│   ├── lending_supply.ride     — Lending supply strategy
│   ├── lending_carry.ride      — Lending with conservative borrow
│   └── liquid_staking.ride     — Liquid staking carry strategy
├── lib/
│   ├── keys.ride               — Namespaced key schema
│   ├── math.ride               — Share math, fee math
│   ├── errors.ride             — Error code constants
│   └── constants.ride          — Protocol constants
└── test/
    └── mock_strategy.ride      — Mock strategy for deterministic testing
```

## Deployment Order

1. Deploy VaultRegistry
2. Configure roles (admin, guardian, keeper, strategist, feeRecipient)
3. Deploy VaultCore
4. Deploy strategy adapter(s)
5. Register vault in registry
6. Register strategy in registry
7. Activate strategy for vault
8. Unpause vault

## Key Conventions

- All integer amounts use 8-decimal precision (1 DCC = 100_000_000)
- Basis points: 1 bps = 1, 100% = 10_000
- Timestamps in milliseconds (DCC block timestamp format)
- Keys are colon-delimited: `namespace:field:id`
