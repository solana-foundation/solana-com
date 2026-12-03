/** Source audit: docs/research/eco-859-rpc-directory.md. Unknown offerings are deliberately omitted. */
import {
  RPC_PROVIDER_FEATURES,
  type RpcFeatureEvidence,
  type RpcFeatureId,
} from "./provider-features";

export type RpcProvider = {
  id: string;
  name: string;
  url: string;
  /** The provider's name on the /data RPC tab, when it's one of the benchmarked endpoints. */
  dataProvider?: string;
  features: Partial<Record<RpcFeatureId, RpcFeatureEvidence>>;
};

/**
 * Directory ids mapped to the provider names the /data RPC tab accepts in
 * `?providers=`. Keep in step with `rpcLatencyProviders` in lib/rpc/server.ts
 * and the display aliases in data/data-config.ts.
 */
const RPC_DATA_PROVIDERS: Partial<Record<string, string>> = {
  alchemy: "Alchemy",
  carbium: "Carbium",
  chainstack: "Chainstack",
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

export const RPC_PROVIDERS: readonly RpcProvider[] = [
  { id: "alchemy", name: "Alchemy", url: "https://www.alchemy.com/solana" },
  { id: "ankr", name: "Ankr", url: "https://www.ankr.com/rpc/solana/" },
  {
    id: "blockdaemon",
    name: "Blockdaemon",
    url: "https://www.blockdaemon.com/networks",
  },
  { id: "carbium", name: "Carbium", url: "https://carbium.sh/" },
  { id: "chainflow", name: "Chainflow", url: "https://chainflow.io/contact/" },
  {
    id: "chainstack",
    name: "Chainstack",
    url: "https://chainstack.com/build-better-with-solana/",
  },
  {
    id: "digital-energy",
    name: "Digital Energy",
    url: "https://rpc-landing.digital-energy.io/",
  },
  { id: "fluxrpc", name: "FluxRPC", url: "https://fluxrpc.com/" },
  { id: "getblock", name: "GetBlock", url: "https://getblock.io/nodes/sol/" },
  {
    id: "helius",
    name: "Helius",
    url: "https://www.helius.dev/solana-rpc-nodes",
  },
  {
    id: "nownodes",
    name: "NOWNodes",
    url: "https://nownodes.io/nodes/solana-sol",
  },
  { id: "orbitflare", name: "OrbitFlare", url: "https://orbitflare.com/" },
  {
    id: "quicknode",
    name: "Quicknode",
    url: "https://www.quicknode.com/chains/solana",
  },
  {
    id: "solana-vibe-station",
    name: "Solana Vibe Station",
    url: "https://solanavibestation.com/",
  },
  {
    id: "triton-rpc-pool",
    name: "Triton / RPC Pool",
    url: "https://triton.one/",
  },
]
  .map((provider) => ({
    dataProvider: RPC_DATA_PROVIDERS[provider.id],
    ...provider,
    features: RPC_PROVIDER_FEATURES[provider.id] ?? {},
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
