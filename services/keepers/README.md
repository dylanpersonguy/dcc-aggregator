# @dcc-agg/keepers

Off-chain keeper automation for the DCC Yield Aggregator.

## Responsibilities

- **Harvest** — Monitor pending rewards and trigger harvest when profit exceeds threshold
- **Rebalance** — Push/recall funds to maintain target strategy allocation
- **Health Monitor** — Watch strategy health, auto-trigger emergency exit on RED
- **APY Snapshots** — Periodic share price snapshots for APY computation
- **Alerts** — Webhook notifications for anomalies and failures

## Running

```bash
# Development (with auto-reload)
pnpm dev

# Production
pnpm build && pnpm start
```

## Configuration

Set via environment variables (see `.env.example`):

| Variable | Description |
|----------|-------------|
| `DCC_NODE_URL` | Node API endpoint |
| `DCC_CHAIN_ID` | W (mainnet) or T (testnet) |
| `KEEPER_SEED` | Keeper wallet seed phrase |
| `KEEPER_DRY_RUN` | true = log only, no transactions |
| `KEEPER_POLL_INTERVAL_MS` | Main loop interval |
| `KEEPER_LOG_LEVEL` | debug/info/warn/error |
| `KEEPER_ALERT_WEBHOOK_URL` | Slack/Discord webhook URL |

## Safety Features

- Dry-run mode (default on)
- Idempotent execution guards (prevents double-runs)
- Retry with exponential backoff
- Structured JSON logging
- Health-gated operations (won't harvest unhealthy strategies)
- Per-vault enable/disable
