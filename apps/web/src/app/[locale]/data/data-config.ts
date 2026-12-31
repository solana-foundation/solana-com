export const rangeOptions = [
  { label: "30D", value: 30 },
  { label: "90D", value: 90 },
  { label: "180D", value: 180 },
  { label: "1Y", value: 365 },
] as const;

export const rpcTimeframeOptions = [
  { durationSeconds: 30 * 60, label: "30m", stepSeconds: 60, value: "30m" },
  { durationSeconds: 60 * 60, label: "1h", stepSeconds: 60, value: "1h" },
  {
    durationSeconds: 6 * 60 * 60,
    label: "6h",
    stepSeconds: 5 * 60,
    value: "6h",
  },
  {
    durationSeconds: 24 * 60 * 60,
    label: "24h",
    stepSeconds: 15 * 60,
    value: "24h",
  },
  {
    durationSeconds: 7 * 24 * 60 * 60,
    label: "7d",
    stepSeconds: 60 * 60,
    value: "7d",
  },
  {
    durationSeconds: 30 * 24 * 60 * 60,
    label: "30d",
    stepSeconds: 4 * 60 * 60,
    value: "30d",
  },
  {
    durationSeconds: 90 * 24 * 60 * 60,
    label: "90d",
    stepSeconds: 12 * 60 * 60,
    value: "90d",
  },
  {
    durationSeconds: 365 * 24 * 60 * 60,
    label: "1y",
    stepSeconds: 2 * 24 * 60 * 60,
    value: "1y",
  },
] as const;

export const rpcRegionOptions = [
  { label: "IAD", value: "iad" },
  { label: "NYC", value: "nyc" },
  { label: "EWR", value: "ewr" },
  { label: "PIT", value: "pit" },
  { label: "LAX", value: "lax" },
  { label: "SFO", value: "sfo" },
  { label: "LON", value: "lon" },
  { label: "FRA", value: "fra" },
  { label: "AMS", value: "ams" },
  { label: "DUB", value: "dub" },
  { label: "TYO", value: "tyo" },
  { label: "SGP", value: "sgp" },
] as const;

export const rpcInfraOptions = [
  { label: "TSW", sourceValue: "tsw", value: "tsw" },
  { label: "AWS", sourceValue: "aws", value: "aws" },
  { label: "GCP", sourceValue: "gcp", value: "gcp" },
] as const;

export const rpcMethodOptions = [
  { label: "getHealth", value: "getHealth" },
  { label: "getSlot", value: "getSlot" },
  { label: "getLatestBlockhash", value: "getLatestBlockhash" },
  { label: "getAccountInfo", value: "getAccountInfo" },
  { label: "getMultipleAccounts", value: "getMultipleAccounts" },
  { label: "getProgramAccounts", value: "getProgramAccounts" },
  {
    label: "getTokenAccountsByOwner",
    value: "getTokenAccountsByOwner",
  },
  { label: "getBlock_recent", value: "getBlock_recent" },
  { label: "getBlock_archival", value: "getBlock_archival" },
  { label: "getTransaction_recent", value: "getTransaction_recent" },
  { label: "getTransaction_archival", value: "getTransaction_archival" },
  { label: "getTransactionRecent", value: "getTransactionRecent" },
  { label: "getSignaturesForAddress", value: "getSignaturesForAddress" },
] as const;

export type RpcLatencyInfra = (typeof rpcInfraOptions)[number]["value"];
export type RpcLatencyRegion = (typeof rpcRegionOptions)[number]["value"];
export type RpcLatencyMethod = (typeof rpcMethodOptions)[number]["value"];
export type RpcTimeframe = (typeof rpcTimeframeOptions)[number]["value"];
export type ProviderName = string;

export const defaultRpcInfra = "tsw" satisfies RpcLatencyInfra;
export type RpcRegionSelection = RpcLatencyRegion | "all";
export const defaultRpcRegion = "all" satisfies RpcRegionSelection;
export const defaultRpcMethod = "getLatestBlockhash" satisfies RpcLatencyMethod;
export const defaultRpcTimeframe = "6h" satisfies RpcTimeframe;

export function isRpcLatencyInfra(
  value: string | null | undefined,
): value is RpcLatencyInfra {
  return rpcInfraOptions.some((option) => option.value === value);
}

export function isRpcLatencyRegion(
  value: string | null | undefined,
): value is RpcLatencyRegion {
  return rpcRegionOptions.some((option) => option.value === value);
}

export function getRpcTimeframeOption(value?: RpcTimeframe) {
  return (
    rpcTimeframeOptions.find((option) => option.value === value) ??
    rpcTimeframeOptions.find((option) => option.value === defaultRpcTimeframe)!
  );
}

export type RpcLatencyFiltersResponse = {
  regionsByInfra: Record<RpcLatencyInfra, RpcLatencyRegion[]>;
};

type RpcRegionSourceValues = Partial<
  Record<RpcLatencyRegion, readonly string[]>
>;

// Canonical UI colos mapped to the region labels emitted by each infra.
const rpcRegionSourceValuesByInfra: Record<
  RpcLatencyInfra,
  RpcRegionSourceValues
> = {
  tsw: {
    ewr: ["ewr2"],
    pit: ["pit1", "pitt1"],
    lax: ["lax1"],
    lon: ["lon1"],
    fra: ["fra2"],
    ams: ["ams3"],
    tyo: ["tyo2"],
    sgp: ["sgp2"],
  },
  aws: {
    iad: ["us-east-1"],
    sfo: ["us-west-1"],
    lon: ["eu-west-2"],
    fra: ["eu-central-1"],
    dub: ["eu-west-1"],
    tyo: ["ap-northeast-1"],
    sgp: ["ap-southeast-1"],
  },
  gcp: {
    iad: ["us-east4"],
    lax: ["us-west2"],
    lon: ["europe-west2"],
    fra: ["europe-west3"],
    ams: ["europe-west4"],
    tyo: ["asia-northeast1"],
    sgp: ["asia-southeast1"],
  },
};

function getConfiguredRpcRegions(infra: RpcLatencyInfra) {
  const sourceValues = rpcRegionSourceValuesByInfra[infra];

  return rpcRegionOptions
    .filter(({ value }) => sourceValues[value])
    .map(({ value }) => value);
}

export const fallbackRpcRegionsByInfra: RpcLatencyFiltersResponse["regionsByInfra"] =
  {
    tsw: getConfiguredRpcRegions("tsw"),
    aws: getConfiguredRpcRegions("aws"),
    gcp: getConfiguredRpcRegions("gcp"),
  };

export function isRpcLatencyFiltersResponse(
  value: unknown,
): value is RpcLatencyFiltersResponse {
  if (!value || typeof value !== "object" || !("regionsByInfra" in value)) {
    return false;
  }

  const regionsByInfra = value.regionsByInfra;

  if (!regionsByInfra || typeof regionsByInfra !== "object") {
    return false;
  }

  return rpcInfraOptions.every(({ value: infra }) => {
    const regions = (regionsByInfra as Record<string, unknown>)[infra];

    return (
      Array.isArray(regions) &&
      regions.every(
        (region) => typeof region === "string" && isRpcLatencyRegion(region),
      )
    );
  });
}

export function getRpcRegionsByInfra(
  filters?: RpcLatencyFiltersResponse,
): RpcLatencyFiltersResponse["regionsByInfra"] {
  function getRegions(infra: RpcLatencyInfra) {
    const regions = filters?.regionsByInfra[infra];

    return regions?.length ? regions : fallbackRpcRegionsByInfra[infra];
  }

  return {
    tsw: getRegions("tsw"),
    aws: getRegions("aws"),
    gcp: getRegions("gcp"),
  };
}

function buildRpcRegionParamAliases() {
  const aliases: Partial<Record<string, RpcLatencyRegion>> = {
    pitt: "pit",
  };

  for (const { value: infra } of rpcInfraOptions) {
    for (const { value: region } of rpcRegionOptions) {
      const sourceValues = rpcRegionSourceValuesByInfra[infra][region] ?? [];

      for (const sourceValue of sourceValues) {
        aliases[sourceValue] = region;
      }
    }
  }

  return aliases;
}

const rpcRegionParamAliases = buildRpcRegionParamAliases();
const rpcInfraParamAliases: Partial<Record<string, RpcLatencyInfra>> = {
  terraswitch: "tsw",
};

// Lookup tables are plain objects; ignore inherited keys like "__proto__".
function getOwnValue<T>(record: Partial<Record<string, T>>, key: string) {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

export function normalizeRpcRegionParam(value: string | null | undefined) {
  return value ? (getOwnValue(rpcRegionParamAliases, value) ?? value) : value;
}

export function normalizeRpcInfraParam(value: string | null | undefined) {
  return value ? (getOwnValue(rpcInfraParamAliases, value) ?? value) : value;
}

/** Every raw region label any infra emits for a canonical colo, plus the colo itself. */
export function getRegionSourceValues(value: string) {
  const values = new Set([value]);
  for (const sourceValues of Object.values(rpcRegionSourceValuesByInfra)) {
    for (const sourceValue of getOwnValue<readonly string[]>(
      sourceValues,
      value,
    ) ?? [])
      values.add(sourceValue);
  }
  for (const [alias, region] of Object.entries(rpcRegionParamAliases))
    if (region === value) values.add(alias);
  return [...values].sort();
}

export function getRpcRegionSourceValue(
  infra: RpcLatencyInfra,
  value: RpcLatencyRegion,
) {
  return rpcRegionSourceValuesByInfra[infra][value]?.join("|") ?? value;
}

export function getRpcInfraSourceValue(value: RpcLatencyInfra) {
  return (
    rpcInfraOptions.find((option) => option.value === value)?.sourceValue ??
    value
  );
}

export function getRpcRegionOptions(
  infra: RpcLatencyInfra,
  regionsByInfra = fallbackRpcRegionsByInfra,
) {
  const availableRegions = new Set(regionsByInfra[infra]);

  return rpcRegionOptions.filter((option) =>
    availableRegions.has(option.value),
  );
}

export function parseRpcInfra(value: string | null | undefined) {
  const normalizedValue = normalizeRpcInfraParam(value);

  return isRpcLatencyInfra(normalizedValue) ? normalizedValue : defaultRpcInfra;
}

export function parseRpcMethod(value: string | null | undefined) {
  return (
    rpcMethodOptions.find((option) => option.value === value)?.value ??
    defaultRpcMethod
  );
}

export function parseRpcRegion(
  value: string | null | undefined,
  infra: RpcLatencyInfra,
): RpcRegionSelection {
  const normalizedValue = normalizeRpcRegionParam(value);
  const matchingRegion = getRpcRegionOptions(infra).find(
    (option) => option.value === normalizedValue,
  );

  return matchingRegion?.value ?? defaultRpcRegion;
}

export function parseRpcTimeframe(value: string | null | undefined) {
  return (
    rpcTimeframeOptions.find((option) => option.value === value)?.value ??
    defaultRpcTimeframe
  );
}

export type DashboardTab =
  | "stablecoins"
  | "overview"
  | "network"
  | "defi"
  | "lending"
  | "perps"
  | "rwa"
  | "rpc"
  | "grpc"
  | "senders";
export type Aggregation = "avg" | "sum";
export type SeriesField = "provider" | "metric";
export type TimeGranularity = "day" | "hour";
export type ChartVisualization = "line" | "bar";
export type ChartScale = "linear" | "log";
export type ChartPeriodView = "daily" | "weekly" | "monthly" | "cumulative";

/**
 * How daily values combine into a weekly or monthly point:
 * - sum: flows (fees, transactions, volume) -> period total
 * - avg: prices, ratios, and unique counts (which can't be summed) -> daily average
 * - last: balances and levels (supply, stake) -> value on the period's last day
 */
export type PeriodRollup = "sum" | "avg" | "last";

export type ChartPeriodViews = {
  rollup: PeriodRollup;
  /**
   * Options offered in the chart's dropdown besides Daily. `cumulative` is a
   * running total over the selected range, so it only makes sense with `sum`.
   */
  views: readonly Exclude<ChartPeriodView, "daily">[];
};

// Presets for the common cases. To offer a different set of options on one
// chart, give it its own object, e.g. { rollup: "avg", views: ["weekly"] }.
/** Daily flows (fees, transactions, volume): period totals plus a running total. */
export const flowPeriodViews = {
  rollup: "sum",
  views: ["weekly", "monthly", "cumulative"],
} as const satisfies ChartPeriodViews;

/** Balances and levels (supply, stake, deposits): value at the end of the period. */
export const levelPeriodViews = {
  rollup: "last",
  views: ["weekly", "monthly"],
} as const satisfies ChartPeriodViews;

/**
 * Prices, ratios, and unique-user counts: average of the daily values. Unique
 * counts can't be summed (the same address shows up on several days), and true
 * weekly or monthly uniques aren't available from the pipeline.
 */
export const averagePeriodViews = {
  rollup: "avg",
  views: ["weekly", "monthly"],
} as const satisfies ChartPeriodViews;

export type MethodologyComment = {
  provider: ProviderName;
  description: string;
};

export type ChartDefinition = {
  id: string;
  tab: DashboardTab;
  title: string;
  valueLabel: string;
  metrics: readonly string[];
  aggregation: Aggregation;
  seriesField: SeriesField;
  fullWidth?: boolean;
  /** Position in the KPI counter bar (1-based). When set, this chart appears in the KPI row at that position regardless of its grid order. */
  kpiOrder?: number;
  lowerIsBetter?: boolean;
  methodology?: readonly MethodologyComment[];
  /** Enables the per-chart Daily/Weekly/Monthly(/Cumulative) dropdown. */
  periodViews?: ChartPeriodViews;
  scale?: ChartScale;
  timeGranularity?: TimeGranularity;
  visualization?: ChartVisualization;
};

export type MetricRow = {
  /** ISO date for daily data, or ISO timestamp for intraday data. */
  date: string;
  details?: MetricRowDetail[];
  metricName: string;
  unit: string;
  providerName: string;
  value: number;
};

export type MetricRowDetail = {
  description: string;
  id: string;
  label: string;
  value: number;
};

export const rpcErrorKindOptions = [
  {
    value: "timeout",
    label: "Timeout",
    description: "No response within the 10-second deadline.",
  },
  {
    value: "transport",
    label: "Connection failed",
    description: "DNS, TLS, or connection-level failure.",
  },
  {
    value: "http_5xx",
    label: "Server error",
    description: "The provider returned HTTP 500–599.",
  },
  {
    value: "http_429",
    label: "Rate limited",
    description:
      "The provider returned HTTP 429. This is normally treated as a neutral skipped outcome.",
  },
  {
    value: "http_4xx",
    label: "Client error",
    description:
      "The provider returned another HTTP 4xx. This is normally treated as a neutral skipped outcome.",
  },
  {
    value: "rpc_block_unavailable",
    label: "Block unavailable",
    description: "The node does not have the requested block (-32004).",
  },
  {
    value: "rpc_node_unhealthy",
    label: "Node behind",
    description: "The node is unhealthy or behind the cluster (-32005).",
  },
  {
    value: "rpc_slot_skipped",
    label: "Slot skipped",
    description:
      "A skipped slot was returned for a method that should not hit one (-32007/-32009).",
  },
  {
    value: "rpc_tx_history_unavailable",
    label: "History unavailable",
    description: "Transaction history is not available (-32011).",
  },
  {
    value: "rpc_method_not_found",
    label: "Method not supported",
    description: "The provider does not support this method (-32601).",
  },
  {
    value: "rpc_invalid_params",
    label: "Invalid params",
    description: "The provider rejected the request parameters (-32602).",
  },
  {
    value: "rpc_error",
    label: "RPC error",
    description: "Another JSON-RPC error was returned.",
  },
  {
    value: "decode",
    label: "Malformed response",
    description: "The HTTP 200 response was not valid JSON-RPC.",
  },
  {
    value: "empty",
    label: "Empty result",
    description: "The HTTP 200 response did not contain usable data.",
  },
  {
    value: "stale",
    label: "Stale data",
    description: "The response slot trailed the chain tip beyond its budget.",
  },
] as const;

export function getRpcErrorKindOption(value: string) {
  return rpcErrorKindOptions.find((option) => option.value === value);
}

export type DefaultOffProviders = Partial<Record<DashboardTab, ProviderName[]>>;

export type DataApiResponse = {
  defaultOff?: DefaultOffProviders;
  generatedAt: string;
  rangeDays: number;
  truncated: boolean;
  rows: MetricRow[];
};

export const providerColors: Record<string, string> = {
  "0Slot": "#22C55E",
  Allium: "#DFA3DA",
  Alchemy: "#2196F3",
  Astralane: "#EAB308",
  BlockRazor: "#FACC15",
  Blockworks: "#E32EE9",
  bloXroute: "#86EFAC",
  Carbium: "#ffbd00",
  Chainstack: "#7B61FF",
  DeFiLlama: "#3B8CFF",
  Dune: "#F75F47",
  ERPC: "#E5E7EB",
  FluxRPC: "#ff3ed2ff",
  Helius: "#E84125",
  Jito: "#A78BFA",
  Quicknode: "#6CFF75",
  RWA: "#A1B9E3",
  Stakewiz: "#f6b486",
  Stellium: "#FB7185",
  Temporal: "#FB923C",
  "Token Terminal": "#45A88E",
  "Top Ledger": "#06B6D4",
  Triton: "#A12CFF",
  "Validators App": "#38BDF8",
  Birdeye: "#FFD166",
};

export const providerAliases: Record<string, ProviderName> = {
  "0slot": "0Slot",
  alchemy: "Alchemy",
  astralane: "Astralane",
  blockrazor: "BlockRazor",
  bloxroute: "bloXroute",
  carbium: "Carbium",
  chainstack: "Chainstack",
  DefiLama: "DeFiLlama",
  DefiLlama: "DeFiLlama",
  erpc: "ERPC",
  // Former label, kept so shared ?providers=eRPC links still select it.
  eRPC: "ERPC",
  fluxrpc: "FluxRPC",
  helius: "Helius",
  jito: "Jito",
  Quicknode: "Quicknode",
  QuickNode: "Quicknode",
  quicknode: "Quicknode",
  stellium: "Stellium",
  temporal: "Temporal",
  triton: "Triton",
};

export function normalizeProviderName(value: string) {
  return getOwnValue(providerAliases, value) ?? value;
}

export const metricColors: Record<string, string> = {
  "Base Fees": "#9945FF",
  Fees: "#9945FF",
  "Priority Fees": "#14F195",
  "Non Vote Transaction Count (Success)": "#14F195",
  "Non Vote Transaction Count (Failed)": "#DC1FFF",
  "Successful Transactions": "#14F195",
  "Failed Transactions": "#DC1FFF",
};

export const chartDefinitions = [
  {
    id: "stablecoin-total-supply",
    tab: "stablecoins",
    title: "Total Supply",
    valueLabel: "USD",
    metrics: ["Total Supply"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
    methodology: [
      {
        provider: "Allium",
        description:
          "Sum of total stablecoin supply, including non-circulating treasury and pre-minted balances.",
      },
      {
        provider: "Blockworks",
        description: "Total stablecoin supply outstanding on Solana.",
      },
      {
        provider: "Dune",
        description:
          "Sum of positive stablecoin balances across all Solana token accounts.",
      },
      {
        provider: "RWA",
        description: "Total stablecoin supply issued on Solana.",
      },
      {
        provider: "Token Terminal",
        description:
          "Native issuance plus bridged-in supply, including issuer treasury and pre-minted balances.",
      },
    ],
  },
  {
    id: "stablecoin-circulating-supply",
    tab: "stablecoins",
    title: "Circulating Supply",
    valueLabel: "USD",
    metrics: ["Circulating Supply"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
    methodology: [
      {
        provider: "Allium",
        description:
          "Net mints minus burns, excluding treasury and locked balances.",
      },
      {
        provider: "Birdeye",
        description:
          "Total circulating supply, priced and aggregated across stablecoins.",
      },
      {
        provider: "DeFiLlama",
        description:
          "Bridge-aware circulating supply, priced and aggregated across stablecoins and peg types.",
      },
      {
        provider: "Dune",
        description:
          "Circulating supply excluding issuer treasury and locked balances.",
      },
      {
        provider: "Top Ledger",
        description: "Total circulating supply of stablecoins in USD.",
      },
    ],
  },
  {
    id: "stablecoin-transfer-count",
    tab: "stablecoins",
    title: "Transfer Count",
    valueLabel: "Count",
    metrics: ["Transfer Count"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "stablecoin-active-addresses",
    tab: "stablecoins",
    title: "Active Addresses",
    valueLabel: "Count",
    metrics: ["Active Addresses"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: averagePeriodViews,
    methodology: [
      {
        provider: "Allium",
        description:
          "Unique stablecoin transfer senders and receivers, excluding inorganic activity.",
      },
      {
        provider: "Blockworks",
        description:
          "Unique signer addresses that execute a transaction involving a stablecoin.",
      },
      {
        provider: "RWA",
        description:
          "Count of token accounts sending a stablecoin transfer, unique per token.",
      },
    ],
  },
  {
    id: "stablecoin-transfer-volume",
    tab: "stablecoins",
    title: "Transfer Volume",
    valueLabel: "USD",
    metrics: ["Transfer Volume"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
    methodology: [
      {
        provider: "Allium",
        description:
          "USD transfer volume, deduplicated and filtered per Visa methodology.",
      },
      {
        provider: "DeFiLlama",
        description:
          "USD value of stablecoin transfers using adjusted single-direction transfer methodologies.",
      },
      {
        provider: "RWA",
        description: "No filtering applied to volume.",
      },
    ],
  },
  {
    id: "stablecoin-count",
    tab: "stablecoins",
    title: "Stablecoin Count",
    valueLabel: "Count",
    metrics: ["Stablecoin Count"],
    aggregation: "avg",
    seriesField: "provider",
  },
  {
    id: "transaction-count",
    tab: "overview",
    kpiOrder: 1,
    title: "Transaction Count (Total)",
    valueLabel: "Count",
    metrics: ["Transaction Count (Total)"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "average-tps",
    tab: "overview",
    kpiOrder: 4,
    title: "Average TPS",
    valueLabel: "TPS",
    metrics: ["Average TPS"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: averagePeriodViews,
  },
  {
    id: "daily-fees",
    tab: "overview",
    kpiOrder: 3,
    title: "Fees",
    valueLabel: "SOL",
    metrics: ["Fees"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "median-transaction-fee",
    tab: "overview",
    title: "Median Transaction Fee",
    valueLabel: "USD",
    metrics: ["Median Transaction Fee"],
    aggregation: "avg",
    seriesField: "provider",
    lowerIsBetter: true,
    // Weekly and monthly views average the daily medians.
    periodViews: averagePeriodViews,
    methodology: [
      {
        provider: "Token Terminal",
        description:
          "Successful non-vote transactions only. Other providers include failed transactions.",
      },
    ],
  },
  {
    id: "fee-payers",
    tab: "overview",
    title: "Fee Payers",
    valueLabel: "Count",
    metrics: ["Fee Payers"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: averagePeriodViews,
  },
  {
    id: "sol-price",
    tab: "overview",
    kpiOrder: 2,
    title: "SOL Price",
    valueLabel: "USD",
    metrics: ["SOL Price"],
    aggregation: "avg",
    seriesField: "provider",
  },
  {
    id: "application-revenue",
    tab: "overview",
    title: "Application Revenue",
    valueLabel: "USD",
    metrics: ["Application Revenue"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
    methodology: [
      {
        provider: "Blockworks",
        description:
          "Daily total application revenue generated on Solana, excludes L1 transaction fees.",
      },
      {
        provider: "DeFiLlama",
        description:
          "Daily app revenue aggregated across tracked Solana protocols.",
      },
    ],
  },
  {
    id: "avg-cost-units",
    tab: "overview",
    title: "Compute Units",
    valueLabel: "Compute Units",
    metrics: ["Compute Units"],
    aggregation: "avg",
    seriesField: "provider",
  },
  {
    id: "successful-transactions",
    tab: "overview",
    title: "Non Vote Transaction Count (Success)",
    valueLabel: "Count",
    metrics: ["Non Vote Transaction Count (Success)"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "failed-transactions",
    tab: "overview",
    title: "Non Vote Transaction Count (Failed)",
    valueLabel: "Count",
    metrics: ["Non Vote Transaction Count (Failed)"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "slots",
    tab: "overview",
    title: "Slots",
    valueLabel: "Count",
    metrics: ["Slots"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "vote-transactions",
    tab: "overview",
    title: "Transaction Count (Vote)",
    valueLabel: "Count",
    metrics: ["Transaction Count (Vote)"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "total-stake",
    tab: "network",
    title: "Total Stake",
    valueLabel: "SOL",
    metrics: ["Total Stake"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
  },
  {
    id: "validator-count",
    tab: "network",
    title: "Validator Count",
    valueLabel: "Count",
    metrics: ["Validator Count"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
  },
  {
    id: "top-asn-share",
    tab: "network",
    title: "Top 3 ASN Share",
    valueLabel: "Percent",
    metrics: ["Top 3 ASN Share"],
    aggregation: "avg",
    seriesField: "provider",
  },
  {
    id: "sol-price-network",
    tab: "network",
    title: "SOL Price (Network)",
    valueLabel: "USD",
    metrics: ["SOL Price (Network)"],
    aggregation: "avg",
    seriesField: "provider",
  },
  {
    id: "dex-volume",
    tab: "defi",
    title: "Filtered DEX Volume",
    valueLabel: "USD",
    metrics: ["DEX Volume"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
    methodology: [
      {
        provider: "Allium",
        description:
          "USD notional value of Solana spot DEX trades after Allium's wash-trading filter.",
      },
      {
        provider: "DeFiLlama",
        description:
          "Daily USD DEX trade value, sourced from adapters after bad-volume filtering.",
      },
      {
        provider: "Token Terminal",
        description:
          "DEX trade volume varies by indexed venues, pricing, and filtering methodology.",
      },
    ],
  },
  {
    id: "unfiltered-dex-volume",
    tab: "defi",
    title: "Unfiltered DEX Volume",
    valueLabel: "USD",
    metrics: ["Unfiltered DEX Volume"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
    methodology: [
      {
        provider: "Allium",
        description:
          "USD notional value of all Solana spot DEX trades, with no wash-trading filter.",
      },
      {
        provider: "Token Terminal",
        description:
          "All indexed swap hops without wash-trading exclusions, priced at the daily input-token price.",
      },
    ],
  },
  {
    id: "dex-transactions",
    tab: "defi",
    title: "DEX Transactions",
    valueLabel: "Count",
    metrics: ["DEX Transactions"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
    methodology: [
      {
        provider: "Allium",
        description:
          "Unique Solana DEX swap transactions; multi-hop swaps count once.",
      },
    ],
  },
  {
    id: "dex-traders",
    tab: "defi",
    title: "DEX Traders",
    valueLabel: "Count",
    metrics: ["DEX Traders"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: averagePeriodViews,
    methodology: [
      {
        provider: "Allium",
        description:
          "Unique Solana DEX swap initiators; no bot filter applied.",
      },
    ],
  },
  {
    id: "dex-count",
    tab: "defi",
    title: "DEX Count",
    valueLabel: "Count",
    metrics: ["DEX Count"],
    aggregation: "avg",
    seriesField: "provider",
    methodology: [
      {
        provider: "Allium",
        description:
          "Unique Solana DEX protocols by project and protocol version.",
      },
      {
        provider: "Blockworks",
        description: "Top spot DEXs that aggregators route to.",
      },
      {
        provider: "DeFiLlama",
        description:
          "Spot DEX protocols with volume adapters and non-zero Solana trading activity.",
      },
    ],
  },
  {
    id: "lending-total-deposits",
    tab: "lending",
    title: "Total Deposits",
    valueLabel: "USD",
    metrics: ["Total Deposits"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
  },
  {
    id: "lending-total-borrowed",
    tab: "lending",
    title: "Total Borrowed",
    valueLabel: "USD",
    metrics: ["Total Borrowed"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
  },
  {
    id: "lending-utilization-rate",
    tab: "lending",
    title: "Utilization Rate",
    valueLabel: "Percent",
    metrics: ["Utilization Rate"],
    aggregation: "avg",
    seriesField: "provider",
  },
  {
    id: "lending-protocol-count",
    tab: "lending",
    title: "Protocol Count",
    valueLabel: "Count",
    metrics: ["Protocol Count"],
    aggregation: "avg",
    seriesField: "provider",
  },
  {
    id: "perps-trading-volume",
    tab: "perps",
    title: "Trading Volume",
    valueLabel: "USD",
    metrics: ["Trading Volume"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "perps-transactions",
    tab: "perps",
    title: "Transactions",
    valueLabel: "Count",
    metrics: ["Transactions"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "perps-open-interest-double-sided",
    tab: "perps",
    title: "Total OI (Double-Sided)",
    valueLabel: "USD",
    metrics: ["Total OI (Double-Sided)"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
  },
  {
    id: "perps-open-interest-single-sided",
    tab: "perps",
    title: "Total OI (Single-Sided)",
    valueLabel: "USD",
    metrics: ["Total OI (Single-Sided)"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
  },
  {
    id: "perps-traders",
    tab: "perps",
    title: "Traders",
    valueLabel: "Count",
    metrics: ["Traders"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: averagePeriodViews,
  },
  {
    id: "perps-venue-count",
    tab: "perps",
    title: "Venue Count",
    valueLabel: "Count",
    metrics: ["Venue Count"],
    aggregation: "avg",
    seriesField: "provider",
  },
  {
    id: "rwa-total-value",
    tab: "rwa",
    title: "Total RWA Value",
    valueLabel: "USD",
    metrics: ["Total RWA Value"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
  },
  {
    id: "rwa-holders",
    tab: "rwa",
    title: "RWA Holders",
    valueLabel: "Count",
    metrics: ["RWA Holders"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: levelPeriodViews,
  },
  {
    id: "rwa-transfer-volume",
    tab: "rwa",
    title: "RWA Transfer Volume",
    valueLabel: "USD",
    metrics: ["RWA Transfer Volume"],
    aggregation: "avg",
    seriesField: "provider",
    periodViews: flowPeriodViews,
  },
  {
    id: "rpc-error-rate",
    tab: "rpc",
    title: "Error Rate",
    valueLabel: "Percent",
    metrics: ["RPC Error Rate"],
    aggregation: "avg",
    seriesField: "provider",
    lowerIsBetter: true,
    timeGranularity: "hour",
    methodology: [
      {
        provider: "Alchemy",
        description:
          "Errored rpc_requests_total divided by successful and errored requests for the selected filters. Skipped outcomes are neutral. Hover the chart for error types.",
      },
      {
        provider: "Carbium",
        description:
          "Errored rpc_requests_total divided by successful and errored requests for the selected filters. Skipped outcomes are neutral. Hover the chart for error types.",
      },
      {
        provider: "Helius",
        description:
          "Errored rpc_requests_total divided by successful and errored requests for the selected filters. Skipped outcomes are neutral. Hover the chart for error types.",
      },
      {
        provider: "Quicknode",
        description:
          "Errored rpc_requests_total divided by successful and errored requests for the selected filters. Skipped outcomes are neutral. Hover the chart for error types.",
      },
      {
        provider: "Triton",
        description:
          "Errored rpc_requests_total divided by successful and errored requests for the selected filters. Skipped outcomes are neutral. Hover the chart for error types.",
      },
    ],
  },
  {
    id: "rpc-avg-latency",
    tab: "rpc",
    title: "Avg Latency",
    valueLabel: "Milliseconds",
    metrics: ["RPC Avg Latency"],
    aggregation: "avg",
    seriesField: "provider",
    lowerIsBetter: true,
    timeGranularity: "hour",
    visualization: "bar",
    methodology: [
      {
        provider: "Alchemy",
        description:
          "Prometheus rate over 5 minutes for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Carbium",
        description:
          "Prometheus rate over 5 minutes for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Helius",
        description:
          "Prometheus rate over 5 minutes for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Quicknode",
        description:
          "Prometheus rate over 5 minutes for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Triton",
        description:
          "Prometheus rate over 5 minutes for the selected RPC method, region, and infrastructure filter.",
      },
    ],
  },
  {
    id: "rpc-p50-latency",
    tab: "rpc",
    title: "P50 Latency",
    valueLabel: "Milliseconds",
    metrics: ["RPC P50 Latency"],
    aggregation: "avg",
    seriesField: "provider",
    lowerIsBetter: true,
    timeGranularity: "hour",
    methodology: [
      {
        provider: "Alchemy",
        description:
          "Prometheus histogram p50 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Carbium",
        description:
          "Prometheus histogram p50 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Helius",
        description:
          "Prometheus histogram p50 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Quicknode",
        description:
          "Prometheus histogram p50 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Triton",
        description:
          "Prometheus histogram p50 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
    ],
  },
  {
    id: "rpc-p95-latency",
    tab: "rpc",
    title: "P95 Latency",
    valueLabel: "Milliseconds",
    metrics: ["RPC P95 Latency"],
    aggregation: "avg",
    seriesField: "provider",
    lowerIsBetter: true,
    timeGranularity: "hour",
    methodology: [
      {
        provider: "Alchemy",
        description:
          "Prometheus histogram p95 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Carbium",
        description:
          "Prometheus histogram p95 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Helius",
        description:
          "Prometheus histogram p95 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Quicknode",
        description:
          "Prometheus histogram p95 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Triton",
        description:
          "Prometheus histogram p95 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
    ],
  },
  {
    id: "rpc-p99-latency",
    tab: "rpc",
    title: "P99 Latency",
    valueLabel: "Milliseconds",
    metrics: ["RPC P99 Latency"],
    aggregation: "avg",
    seriesField: "provider",
    lowerIsBetter: true,
    timeGranularity: "hour",
    methodology: [
      {
        provider: "Alchemy",
        description:
          "Prometheus histogram p99 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Carbium",
        description:
          "Prometheus histogram p99 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Helius",
        description:
          "Prometheus histogram p99 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Quicknode",
        description:
          "Prometheus histogram p99 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
      {
        provider: "Triton",
        description:
          "Prometheus histogram p99 over 1 hour for the selected RPC method, region, and infrastructure filter.",
      },
    ],
  },
  {
    id: "sender-transactions-over-time",
    tab: "senders",
    title: "Tipping transactions over time by provider",
    valueLabel: "Count",
    metrics: ["Sender Transactions"],
    aggregation: "sum",
    seriesField: "provider",
    fullWidth: true,
    scale: "log",
    timeGranularity: "hour",
  },
] as const satisfies readonly ChartDefinition[];

export const senderEconomicsMetricNames = [
  "Sender Total Transactions",
  "Sender Total Tips",
  "Sender Total Fees",
  "Sender Median Tip",
  "Sender Median Fee",
] as const;

export const metricNames = Array.from(
  new Set(chartDefinitions.flatMap((chart) => chart.metrics)),
);
