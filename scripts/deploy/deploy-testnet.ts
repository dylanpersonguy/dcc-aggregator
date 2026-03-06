// ═══════════════════════════════════════════════════════════════
// Deploy Script — Testnet
// Deploys registry, vault core, and strategy contracts
// ═══════════════════════════════════════════════════════════════

import { readFileSync } from 'fs';
import { join } from 'path';

// This script shows the deployment flow. In production you would use the
// DCC node client from @dcc-agg/sdk, but for clarity the high-level steps
// are written as plain functions.

interface DeployConfig {
  nodeUrl: string;
  chainId: string;
  adminSeed: string;
  vaultSeeds: Record<string, string>;
  strategySeeds: Record<string, string>;
}

function loadConfig(): DeployConfig {
  const adminSeed = process.env.DCC_ADMIN_SEED;
  if (!adminSeed) throw new Error('DCC_ADMIN_SEED env var required');

  return {
    nodeUrl: process.env.DCC_NODE_URL || 'https://testnet.decentralchain.io',
    chainId: process.env.DCC_CHAIN_ID || 'T',
    adminSeed,
    vaultSeeds: {
      stablecoin: process.env.VAULT_STABLECOIN_SEED || '',
      blue_chip: process.env.VAULT_BLUECHIP_SEED || '',
      lp_farm: process.env.VAULT_LPFARM_SEED || '',
      liquid_staking: process.env.VAULT_LIQSTAKING_SEED || '',
    },
    strategySeeds: {
      lending_supply: process.env.STRAT_LENDING_SUPPLY_SEED || '',
      farm_auto_compound: process.env.STRAT_FARM_COMPOUND_SEED || '',
      lending_carry: process.env.STRAT_LENDING_CARRY_SEED || '',
      liquid_staking: process.env.STRAT_LIQUID_STAKING_SEED || '',
    },
  };
}

function loadRideScript(relativePath: string): string {
  const contractsDir = join(__dirname, '..', '..', 'contracts', 'ride');
  return readFileSync(join(contractsDir, relativePath), 'utf-8');
}

async function deployScript(
  _nodeUrl: string,
  _chainId: string,
  _seed: string,
  _script: string,
  label: string,
): Promise<string> {
  // Placeholder: In production, compile RIDE → base64, create SetScript tx, sign, broadcast
  console.log(`[deploy] Deploying ${label}...`);
  console.log(`[deploy]   Script size: ${_script.length} bytes`);
  const mockTxId = `deploy_${label}_${Date.now()}`;
  console.log(`[deploy]   TX: ${mockTxId}`);
  return mockTxId;
}

async function invokeScript(
  _nodeUrl: string,
  _chainId: string,
  _seed: string,
  dApp: string,
  func: string,
  args: unknown[],
  label: string,
): Promise<string> {
  console.log(`[invoke] ${label}: ${dApp}.${func}(${JSON.stringify(args)})`);
  const mockTxId = `invoke_${func}_${Date.now()}`;
  console.log(`[invoke]   TX: ${mockTxId}`);
  return mockTxId;
}

async function main() {
  console.log('═══════════════════════════════════════════');
  console.log(' DCC Yield Aggregator — Testnet Deploy');
  console.log('═══════════════════════════════════════════\n');

  const cfg = loadConfig();

  // ── Step 1: Deploy Registry ──────────────────────────────
  console.log('\n── Step 1: Deploy Vault Registry ──');
  const registryScript = loadRideScript('core/vault_registry.ride');
  await deployScript(cfg.nodeUrl, cfg.chainId, cfg.adminSeed, registryScript, 'vault_registry');

  // Initialize registry
  await invokeScript(
    cfg.nodeUrl, cfg.chainId, cfg.adminSeed,
    'registry', 'initialize', [],
    'Initialize registry',
  );

  // ── Step 2: Deploy Vault Cores ───────────────────────────
  console.log('\n── Step 2: Deploy Vault Cores ──');
  const vaultScript = loadRideScript('core/vault_core.ride');

  for (const [vaultType, seed] of Object.entries(cfg.vaultSeeds)) {
    if (!seed) {
      console.log(`[skip] No seed for vault: ${vaultType}`);
      continue;
    }
    await deployScript(cfg.nodeUrl, cfg.chainId, seed, vaultScript, `vault_core:${vaultType}`);
  }

  // ── Step 3: Deploy Strategies ────────────────────────────
  console.log('\n── Step 3: Deploy Strategies ──');
  const strategyFiles: Record<string, string> = {
    lending_supply: 'strategies/lending_supply.ride',
    farm_auto_compound: 'strategies/farm_auto_compound.ride',
    lending_carry: 'strategies/lending_carry.ride',
    liquid_staking: 'strategies/liquid_staking.ride',
  };

  for (const [stratType, file] of Object.entries(strategyFiles)) {
    const seed = cfg.strategySeeds[stratType];
    if (!seed) {
      console.log(`[skip] No seed for strategy: ${stratType}`);
      continue;
    }
    const script = loadRideScript(file);
    await deployScript(cfg.nodeUrl, cfg.chainId, seed, script, `strategy:${stratType}`);
  }

  // ── Step 4: Register Vaults & Wire Strategies ────────────
  console.log('\n── Step 4: Register Vaults in Registry ──');
  // In production: invoke registerVault, setVaultStrategy, approveStrategy, grantRole

  console.log('\n✅ Testnet deploy script complete.');
  console.log('NOTE: This is a template. Replace placeholder functions with actual');
  console.log('DCC node API calls using @dcc-agg/sdk SeedSigner + NodeClient.');
}

main().catch((err) => {
  console.error('Deploy failed:', err);
  process.exit(1);
});
