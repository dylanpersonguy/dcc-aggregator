# Roadmap

## V1.0 — Foundation (Current)

### Smart Contracts
- [x] VaultRegistry with role-based access control
- [x] VaultCore with share-based accounting (ERC-4626 style)
- [x] 4 strategy adapters: lending supply, LP farm, lending carry, liquid staking
- [x] Fee model: management (2%), performance (10%), withdrawal (0.1%)
- [x] Emergency mode and guardian pause
- [x] Dead shares bootstrap protection

### SDK
- [x] TypeScript SDK with BigInt math
- [x] Node client for DCC API
- [x] Vault client (deposit, withdraw, preview, list)
- [x] Strategy client (harvest, emergency exit)
- [x] Analytics client (APY snapshots, TVL)
- [x] Signer adapters (seed, browser)

### Keeper Service
- [x] Automated harvest with cooldown + profit threshold
- [x] Allocation rebalancer with drift detection
- [x] APY snapshot collection
- [x] Health monitor with auto-emergency exit
- [x] Idempotency guards and retry logic
- [x] Structured logging and webhook alerts

### Frontend
- [x] Next.js 14 web app with vault listing
- [x] Vault detail page with strategy composition
- [x] Deposit and withdraw modals with previews
- [x] Portfolio page with position tracking
- [x] Zustand state management + React Query

### Infrastructure
- [x] Monorepo with pnpm + Turborepo
- [x] Docker images for keeper and web
- [x] K8s deployment manifests
- [x] Prometheus alert rules
- [x] Deploy scripts (testnet + mainnet)
- [x] Smoke tests

---

## V1.1 — Hardening

- [ ] External smart contract audit
- [ ] Bug bounty program
- [ ] Multi-sig admin (on-chain or via Gnosis-style)
- [ ] Rate limiting on deposits (per-block cap)
- [ ] Enhanced APY calculation with compounding frequency
- [ ] Historical TVL and APY charts in web app
- [ ] Mobile-responsive UI improvements

---

## V1.2 — Multi-Strategy Vaults

- [ ] Support multiple strategies per vault
- [ ] Allocation weights with rebalancing
- [ ] Strategy rotation (dequeue old, enqueue new)
- [ ] Strategy performance comparison dashboard
- [ ] Whitelist/blacklist strategies by risk level

---

## V2.0 — Advanced Features

### Cross-Protocol Yield
- [ ] Bridge integration for cross-chain yield
- [ ] Aggregation of yields from multiple DCC DeFi protocols
- [ ] Auto-routing to highest-yield strategy

### Governance
- [ ] Governance token (veTokenomics)
- [ ] On-chain voting for vault parameters
- [ ] Fee distribution to token holders
- [ ] Strategy proposal and approval flow

### Advanced Strategies
- [ ] Delta-neutral strategies
- [ ] Options-based yield enhancement
- [ ] Automated leverage management
- [ ] MEV-protected harvest execution

### Analytics & Reporting
- [ ] Portfolio performance tracking over time
- [ ] Tax reporting exports (CSV, PDF)
- [ ] Risk scoring per vault with historical data
- [ ] Real-time PnL notifications

### Developer Experience
- [ ] Contract SDK auto-generation from RIDE source
- [ ] Testnet faucet integration
- [ ] Strategy development framework + template
- [ ] Local development environment with mock chain

---

## V3.0 — Protocol Ecosystem

- [ ] Third-party strategy marketplace
- [ ] Vault-as-a-Service for other DCC projects
- [ ] Insurance fund integration
- [ ] Institutional API with SLA guarantees
- [ ] Compliance module for regulated entities

---

## Migration Notes

### V1.0 → V1.1
- No contract migration needed; V1.1 is additive
- Keeper config update for new parameters
- Frontend redeploy with new features

### V1.x → V2.0
- New VaultCore contract with multi-strategy support
- Migration script to move user shares from V1 → V2 vaults
- Grace period: V1 vaults remain active in withdraw-only mode
- Old strategies continue to work with new vault interface
