// ═══════════════════════════════════════════════════════════════
// Deploy Script — Mainnet
// Same flow as testnet with extra safety checks
// ═══════════════════════════════════════════════════════════════

import { readFileSync } from 'fs';
import { join } from 'path';
import * as readline from 'readline';

function confirm(question: string): Promise<boolean> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(`${question} [y/N] `, (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === 'y');
    });
  });
}

function loadRideScript(relativePath: string): string {
  const contractsDir = join(__dirname, '..', '..', 'contracts', 'ride');
  return readFileSync(join(contractsDir, relativePath), 'utf-8');
}

async function main() {
  console.log('═══════════════════════════════════════════');
  console.log(' DCC Yield Aggregator — MAINNET Deploy');
  console.log('═══════════════════════════════════════════');
  console.log('⚠️  This will deploy to MAINNET (chain D)\n');

  const adminSeed = process.env.DCC_ADMIN_SEED;
  if (!adminSeed) throw new Error('DCC_ADMIN_SEED env var required');

  const nodeUrl = process.env.DCC_NODE_URL || 'https://nodes.decentralchain.io';
  const chainId = 'D'; // Always mainnet

  // Safety: require explicit confirmation
  if (!(await confirm('Are you sure you want to deploy to mainnet?'))) {
    console.log('Aborted.');
    return;
  }

  // Verify environment
  console.log(`\nNode: ${nodeUrl}`);
  console.log(`Chain: ${chainId}`);

  // ── Deploy Registry ──────────────────────────────────────
  console.log('\n── Deploying Vault Registry ──');
  const registryScript = loadRideScript('core/vault_registry.ride');
  console.log(`  Script size: ${registryScript.length} bytes`);

  if (!(await confirm('Deploy registry?'))) {
    console.log('Skipping registry.');
  } else {
    // In production: compile, sign with adminSeed, broadcast, wait
    console.log('  → Would deploy registry (dry-run)');
  }

  // ── Deploy Vault Core template ───────────────────────────
  console.log('\n── Deploying Vault Core ──');
  const vaultScript = loadRideScript('core/vault_core.ride');
  console.log(`  Script size: ${vaultScript.length} bytes`);

  if (!(await confirm('Deploy vault core contract?'))) {
    console.log('Skipping vault core.');
  } else {
    console.log('  → Would deploy vault core (dry-run)');
  }

  // ── Deploy Strategies ────────────────────────────────────
  const strategies = [
    { name: 'Lending Supply', file: 'strategies/lending_supply.ride' },
    { name: 'Farm Auto-Compound', file: 'strategies/farm_auto_compound.ride' },
    { name: 'Lending Carry', file: 'strategies/lending_carry.ride' },
    { name: 'Liquid Staking', file: 'strategies/liquid_staking.ride' },
  ];

  for (const strat of strategies) {
    console.log(`\n── Strategy: ${strat.name} ──`);
    const script = loadRideScript(strat.file);
    console.log(`  Script size: ${script.length} bytes`);

    if (!(await confirm(`Deploy ${strat.name}?`))) {
      console.log(`  Skipping ${strat.name}.`);
      continue;
    }
    console.log(`  → Would deploy ${strat.name} (dry-run)`);
  }

  console.log('\n✅ Mainnet deploy script complete (dry-run mode).');
  console.log('To execute for real, replace placeholder logic with @dcc-agg/sdk calls.');
}

main().catch((err) => {
  console.error('Deploy failed:', err);
  process.exit(1);
});
