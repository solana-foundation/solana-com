import {
  RPC_PROVIDERS as rpcProviders,
  type RpcProvider as RpcProviderRecord,
} from "@workspace/ecosystem-data/rpc";
import type { RpcLatencyRegion } from "@/app/[locale]/data/data-config";

/** Web directory entry with its optional /data benchmark identity. */
export type RpcProvider = RpcProviderRecord & {
  dataProvider?: string;
  /** Region the directory shows latency from; set with `dataProvider`. */
  dataRegion?: RpcLatencyRegion;
};

type RpcBenchmark = {
  /** Provider name the /data RPC tab accepts in `?providers=`. */
  readonly name: string;
  /** Benchmark region for this provider; omitted means the /data default. */
  readonly region?: RpcLatencyRegion;
};

/**
 * Directory ids mapped to their /data benchmark identity. Keep names in step
 * with `rpcLatencyProviders` in lib/rpc/server.ts and the display aliases in
 * data/data-config.ts. A region must be one the default infra reports, or the
 * API silently answers with the default region instead.
 */
const RPC_DATA_PROVIDERS: Partial<Record<string, RpcBenchmark>> = {
  alchemy: { name: "Alchemy" },
  carbium: { name: "Carbium" },
  chainstack: { name: "Chainstack" },
  fluxrpc: { name: "FluxRPC", region: "ams" },
  helius: { name: "Helius" },
  quicknode: { name: "Quicknode" },
  "solana-vibe-station": { name: "solanavibestation" },
  "triton-rpc-pool": { name: "Triton" },
};

/** Mirrors `defaultRpcRegion` in data-config.ts without bundling it here. */
export const RPC_LATENCY_DEFAULT_REGION = "fra" satisfies RpcLatencyRegion;
const RPC_LATENCY_TIMEFRAME = "30m";
const RPC_LATENCY_METRIC = "RPC P50 Latency";

/** Matches the region labels of the /data RPC filter. */
export const rpcRegionLabel = (region: RpcLatencyRegion) =>
  region.toUpperCase();

/** Label shown beside a value; the default region is stated once in the note instead. */
export const rpcRegionBadge = (region: RpcLatencyRegion) =>
  region === RPC_LATENCY_DEFAULT_REGION ? undefined : rpcRegionLabel(region);

export function rpcDataHref(dataProvider: string, region?: RpcLatencyRegion) {
  const params = new URLSearchParams({ tab: "rpc", providers: dataProvider });
  if (region && region !== RPC_LATENCY_DEFAULT_REGION) {
    params.set("region", region);
  }
  return `/data?${params.toString()}`;
}

/** /data RPC view for getLatestBlockhash from one region. */
export function rpcLatencyUrl(region: RpcLatencyRegion) {
  const params = new URLSearchParams({ timeframe: RPC_LATENCY_TIMEFRAME });
  if (region !== RPC_LATENCY_DEFAULT_REGION) params.set("region", region);
  return `/api/rpc/data?${params.toString()}`;
}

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

export type RpcLatencyByRegion = ReadonlyMap<
  RpcLatencyRegion,
  ReturnType<typeof latestRpcLatency>
>;

/** A provider's latency from its own region only, never another region's. */
export function rpcProviderLatency(
  byRegion: RpcLatencyByRegion | undefined,
  provider: RpcProvider,
) {
  if (!provider.dataRegion) return undefined;
  return byRegion?.get(provider.dataRegion)?.(provider.dataProvider);
}

/** App-owned composition; provider identity and evidence come from the shared registry. */
export const RPC_PROVIDERS: readonly RpcProvider[] = rpcProviders
  .map((provider) => {
    const benchmark = RPC_DATA_PROVIDERS[provider.id];
    return {
      ...provider,
      dataProvider: benchmark?.name,
      dataRegion: benchmark
        ? (benchmark.region ?? RPC_LATENCY_DEFAULT_REGION)
        : undefined,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

/** Each benchmark region the directory needs, fetched once. */
export const RPC_LATENCY_REGIONS: readonly RpcLatencyRegion[] = [
  ...new Set(
    RPC_PROVIDERS.flatMap((provider) =>
      provider.dataRegion ? [provider.dataRegion] : [],
    ),
  ),
].sort();
