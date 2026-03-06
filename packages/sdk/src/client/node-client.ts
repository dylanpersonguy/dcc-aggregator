// ═══════════════════════════════════════════════════════════════
// @dcc-agg/sdk — DCC Node Client
// ═══════════════════════════════════════════════════════════════

import type { NetworkConfig } from '../types';

interface DataEntry {
  key: string;
  type: 'integer' | 'boolean' | 'string' | 'binary';
  value: number | boolean | string;
}

interface InvokeScriptTx {
  type: 16;
  dApp: string;
  call: {
    function: string;
    args: Array<{ type: string; value: unknown }>;
  };
  payment: Array<{ amount: number; assetId: string | null }>;
  fee: number;
  chainId: string;
}

export class NodeClient {
  private readonly nodeUrl: string;
  private readonly chainId: string;

  constructor(config: NetworkConfig) {
    this.nodeUrl = config.nodeUrl.replace(/\/$/, '');
    this.chainId = config.chainId;
  }

  // ─── Data Queries ────────────────────────────────────────────

  async getDataByKey(address: string, key: string): Promise<DataEntry | null> {
    const url = `${this.nodeUrl}/addresses/data/${address}/${encodeURIComponent(key)}`;
    const res = await fetch(url);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Node error: ${res.status} ${await res.text()}`);
    return res.json() as Promise<DataEntry>;
  }

  async getIntegerData(address: string, key: string): Promise<bigint> {
    const entry = await this.getDataByKey(address, key);
    if (!entry || entry.type !== 'integer') return 0n;
    return BigInt(entry.value as number);
  }

  async getBooleanData(address: string, key: string): Promise<boolean> {
    const entry = await this.getDataByKey(address, key);
    if (!entry || entry.type !== 'boolean') return false;
    return entry.value as boolean;
  }

  async getStringData(address: string, key: string): Promise<string> {
    const entry = await this.getDataByKey(address, key);
    if (!entry || entry.type !== 'string') return '';
    return entry.value as string;
  }

  async getAllData(address: string): Promise<DataEntry[]> {
    const url = `${this.nodeUrl}/addresses/data/${address}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Node error: ${res.status}`);
    return res.json() as Promise<DataEntry[]>;
  }

  async getDataByRegex(address: string, regex: string): Promise<DataEntry[]> {
    const url = `${this.nodeUrl}/addresses/data/${address}?matches=${encodeURIComponent(regex)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Node error: ${res.status}`);
    return res.json() as Promise<DataEntry[]>;
  }

  // ─── Balance Queries ─────────────────────────────────────────

  async getBalance(address: string): Promise<bigint> {
    const url = `${this.nodeUrl}/addresses/balance/${address}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Node error: ${res.status}`);
    const data = (await res.json()) as { balance: number };
    return BigInt(data.balance);
  }

  async getAssetBalance(address: string, assetId: string): Promise<bigint> {
    if (assetId === 'DCC') return this.getBalance(address);
    const url = `${this.nodeUrl}/assets/balance/${address}/${assetId}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Node error: ${res.status}`);
    const data = (await res.json()) as { balance: number };
    return BigInt(data.balance);
  }

  // ─── Transaction ─────────────────────────────────────────────

  async broadcast(signedTx: unknown): Promise<{ id: string }> {
    const url = `${this.nodeUrl}/transactions/broadcast`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signedTx),
    });
    if (!res.ok) throw new Error(`Broadcast error: ${res.status} ${await res.text()}`);
    return res.json() as Promise<{ id: string }>;
  }

  async waitForTx(txId: string, timeoutMs = 30_000): Promise<unknown> {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const url = `${this.nodeUrl}/transactions/info/${txId}`;
      const res = await fetch(url);
      if (res.ok) return res.json();
      await new Promise((r) => setTimeout(r, 1000));
    }
    throw new Error(`Transaction ${txId} not confirmed within ${timeoutMs}ms`);
  }

  async getHeight(): Promise<number> {
    const url = `${this.nodeUrl}/blocks/height`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Node error: ${res.status}`);
    const data = (await res.json()) as { height: number };
    return data.height;
  }

  // ─── InvokeScript Builder ────────────────────────────────────

  buildInvokeScript(
    dApp: string,
    functionName: string,
    args: Array<{ type: string; value: unknown }>,
    payments: Array<{ amount: number; assetId: string | null }> = [],
    fee = 500_000,
  ): InvokeScriptTx {
    return {
      type: 16,
      dApp,
      call: { function: functionName, args },
      payment: payments,
      fee,
      chainId: this.chainId,
    };
  }
}
