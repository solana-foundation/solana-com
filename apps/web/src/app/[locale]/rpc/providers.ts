import {
  RPC_PROVIDERS as rpcProviders,
  type RpcProvider as RpcProviderRecord,
} from "@workspace/ecosystem-data/rpc";

/** Web directory entry with its optional /data benchmark identity. */
export type RpcProvider = RpcProviderRecord & { dataProvider?: string };

/**
 * Directory ids mapped to the provider names the /data RPC tab accepts in
 * `?providers=`. Keep in step with `rpcLatencyProviders` in lib/rpc/server.ts
 * and the display aliases in data/data-config.ts.
 */
const RPC_DATA_PROVIDERS: Partial<Record<string, string>> = {
  alchemy: "Alchemy",
  carbium: "Carbium",
  chainstack: "Chainstack",
  "digital-energy": "Digital Energy",
  fluxrpc: "FluxRPC",
  helius: "Helius",
  quicknode: "Quicknode",
  "solana-vibe-station": "solanavibestation",
  "triton-rpc-pool": "Triton",
};

export function rpcDataHref(dataProvider: string) {
  const params = new URLSearchParams({ tab: "rpc", providers: dataProvider });
  return `/data?${params.toString()}`;
}

/** Default /data RPC view: getLatestBlockhash from Frankfurt. */
export const RPC_LATENCY_URL = "/api/rpc/data?timeframe=30m";
const RPC_LATENCY_METRIC = "RPC P50 Latency";

const latencyKey = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]/g, "");

type RpcLatencyRow = {
  date: string;
  metricName: string;
  providerName: string;
  value: number;
};

/** Most recent p50 latency in ms for each benchmarked provider. */
export function latestRpcLatency(rows: readonly RpcLatencyRow[]) {
  const latest = new Map<string, RpcLatencyRow>();
  for (const row of rows) {
    if (row.metricName !== RPC_LATENCY_METRIC) continue;
    if (!Number.isFinite(row.value) || row.value <= 0) continue;
    const key = latencyKey(row.providerName);
    const current = latest.get(key);
    if (!current || row.date > current.date) latest.set(key, row);
  }
  return (dataProvider: string | undefined) =>
    dataProvider ? latest.get(latencyKey(dataProvider))?.value : undefined;
}

/** App-owned composition; provider identity and evidence come from the shared registry. */
export const RPC_PROVIDERS: readonly RpcProvider[] = rpcProviders
  .map((provider) => ({
    ...provider,
    dataProvider: RPC_DATA_PROVIDERS[provider.id],
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
