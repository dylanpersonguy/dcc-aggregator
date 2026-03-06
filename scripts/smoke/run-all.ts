// ═══════════════════════════════════════════════════════════════
// Smoke Tests — End-to-end validation after deploy
// Verifies contract state, role assignments, basic operations
// ═══════════════════════════════════════════════════════════════

import { PRECISION_8, getNetwork } from '@dcc-agg/config';

interface SmokeResult {
  test: string;
  passed: boolean;
  detail?: string;
}

const results: SmokeResult[] = [];

function pass(test: string, detail?: string) {
  results.push({ test, passed: true, detail });
  console.log(`  ✅ ${test}${detail ? ` — ${detail}` : ''}`);
}

function fail(test: string, detail?: string) {
  results.push({ test, passed: false, detail });
  console.log(`  ❌ ${test}${detail ? ` — ${detail}` : ''}`);
}

// Placeholder node query — replace with real @dcc-agg/sdk NodeClient
async function queryData(
  _nodeUrl: string,
  _address: string,
  key: string,
): Promise<string | number | boolean | null> {
  console.log(`    [query] ${_address} key="${key}"`);
  // In production: GET /addresses/data/{address}/{key}
  return null;
}

async function main() {
  console.log('═══════════════════════════════════════════');
  console.log(' DCC Yield Aggregator — Smoke Tests');
  console.log('═══════════════════════════════════════════\n');

  const network = getNetwork();
  const registryAddr = network.registryAddress || process.env.DCC_REGISTRY_ADDRESS || '';

  if (!registryAddr) {
    console.log('⚠️  No registry address provided. Set DCC_REGISTRY_ADDRESS or update config.');
    console.log('Running in mock mode for demonstration.\n');
  }

  // ── 1. Registry Initialized ────────────────────────────────
  console.log('── Registry Checks ──');
  const initFlag = await queryData(network.nodeUrl, registryAddr, 'initialized');
  if (initFlag === true) pass('Registry initialized');
  else fail('Registry initialized', `got: ${initFlag}`);

  // ── 2. Admin Role ──────────────────────────────────────────
  const adminAddr = process.env.DCC_ADMIN_ADDRESS || '';
  const adminRole = await queryData(network.nodeUrl, registryAddr, `role:admin:${adminAddr}`);
  if (adminRole === true) pass('Admin role set');
  else fail('Admin role set', `got: ${adminRole}`);

  // ── 3. Vault Registration ─────────────────────────────────
  console.log('\n── Vault Checks ──');
  const vaultAddr = process.env.SMOKE_VAULT_ADDRESS || '';
  if (vaultAddr) {
    const vaultActive = await queryData(network.nodeUrl, registryAddr, `vault:active:${vaultAddr}`);
    if (vaultActive === true) pass('Vault registered & active');
    else fail('Vault registered & active', `got: ${vaultActive}`);

    // Check total assets key exists
    const totalAssets = await queryData(network.nodeUrl, vaultAddr, `vault:totalAssets:${vaultAddr}`);
    if (totalAssets !== null) pass('Vault totalAssets key exists', `value: ${totalAssets}`);
    else fail('Vault totalAssets key exists');

    // Check share price sanity (should be >= 1.0 = 100_000_000)
    const sharePrice = await queryData(network.nodeUrl, vaultAddr, `vault:sharePrice:${vaultAddr}`);
    if (typeof sharePrice === 'number' && sharePrice >= Number(PRECISION_8)) {
      pass('Share price >= 1.0', `value: ${sharePrice}`);
    } else {
      fail('Share price >= 1.0', `value: ${sharePrice}`);
    }
  } else {
    console.log('  ⚠️  No SMOKE_VAULT_ADDRESS — skipping vault checks');
  }

  // ── 4. Strategy Wiring ─────────────────────────────────────
  console.log('\n── Strategy Checks ──');
  const stratAddr = process.env.SMOKE_STRATEGY_ADDRESS || '';
  if (stratAddr && vaultAddr) {
    const stratForVault = await queryData(
      network.nodeUrl,
      registryAddr,
      `vault:strategy:${vaultAddr}`,
    );
    if (stratForVault === stratAddr) pass('Strategy wired to vault');
    else fail('Strategy wired to vault', `expected ${stratAddr}, got ${stratForVault}`);
  } else {
    console.log('  ⚠️  No SMOKE_STRATEGY_ADDRESS — skipping strategy checks');
  }

  // ── 5. Deposit Smoke Test ──────────────────────────────────
  console.log('\n── Deposit Smoke Test ──');
  if (vaultAddr && process.env.SMOKE_USER_SEED) {
    console.log('  Would perform: deposit 1.0 DCC → check shares received');
    // In production: build invoke, sign with SMOKE_USER_SEED, broadcast, wait, verify shares
    pass('Deposit smoke (mock)');
  } else {
    console.log('  ⚠️  No SMOKE_USER_SEED — skipping deposit smoke');
  }

  // ── Summary ────────────────────────────────────────────────
  console.log('\n═══════════════════════════════════════════');
  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  console.log(` Results: ${passed} passed, ${failed} failed, ${results.length} total`);
  console.log('═══════════════════════════════════════════');

  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error('Smoke tests failed:', err);
  process.exit(1);
});
