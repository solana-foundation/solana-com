import {
  chartDefinitions,
  normalizeProviderName,
  type ChartDefinition,
  type DashboardTab,
  type DefaultOffProviders,
  type ProviderName,
  type RpcLatencyInfra,
  type RpcLatencyMethod,
  type RpcRegionSelection,
  type RpcTimeframe,
} from "./data-config";
import { type DashboardRange } from "./date-range";
import { getProviderScope, updateProvidersParam } from "./dashboard-providers";
import type { QueryUpdates } from "./dashboard-types";
import type { GrpcStream, GrpcCommitment } from "./grpc-config";
import {
  defaultGrpcSortDirection,
  defaultGrpcSortKey,
  getGrpcSortParam,
} from "./grpc-provider-metrics";

export function applyQueryUpdates(
  params: URLSearchParams,
  updates: QueryUpdates,
  availableProviders: readonly ProviderName[],
  defaultProviders: readonly ProviderName[] = availableProviders,
) {
  if (updates.tab) {
    const currentTab = parseTab(params.get("tab"));

    if (currentTab !== updates.tab) {
      params.delete("providers");
      params.delete("sort");
      params.delete("dir");
    }

    params.set("tab", updates.tab);
  }

  if (updates.days) {
    params.set("days", String(updates.days));
    params.delete("from");
    params.delete("to");
  }

  if (updates.range) {
    params.set("from", updates.range.from);
    params.set("to", updates.range.to);
    params.delete("days");
  }

  if (updates.infra) {
    params.set("infra", updates.infra);
  }

  if (updates.method) {
    params.set("method", updates.method);
  }

  if (updates.providers) {
    updateProvidersParam(
      params,
      updates.providers,
      availableProviders,
      defaultProviders,
    );
  }

  if (updates.region) {
    params.set("region", updates.region);
  }

  if (updates.timeframe) {
    params.set("timeframe", updates.timeframe);
  }
  if (updates.grpcRegion) params.set("region", updates.grpcRegion);
  if (updates.grpcCloudProvider) params.set("cloud", updates.grpcCloudProvider);
  if (updates.grpcStream) params.set("stream", updates.grpcStream);
  if (updates.grpcCommitment) params.set("commitment", updates.grpcCommitment);

  // The table's own order needs no parameters, so a link only carries a sort it
  // was actually given: ?sort=p50 opens on median lag.
  if (updates.grpcSort) {
    const sort = getGrpcSortParam(updates.grpcSort);
    const direction = updates.grpcSortDirection ?? defaultGrpcSortDirection;
    const isDefault =
      updates.grpcSort === defaultGrpcSortKey &&
      direction === defaultGrpcSortDirection;

    if (isDefault || !sort) {
      params.delete("sort");
      params.delete("dir");
    } else {
      params.set("sort", sort);
      params.set("dir", direction === "descending" ? "desc" : "asc");
    }
  }
}

export function getDashboardUrl(pathname: string, params: URLSearchParams) {
  const queryString = params.toString();

  return queryString ? `${pathname}?${queryString}` : pathname;
}

/**
 * Chart links cover the warehouse-data tabs only; the RPC and Tx Senders tabs
 * are live infrastructure views with their own filters and data sources.
 */
export function canLinkToChart(chart: ChartDefinition) {
  return getProviderScope(chart.tab) === "warehouse";
}

/** The chart a `#chart-id` link points at, if the hash names a linkable chart. */
export function getLinkedChart(hash: string): ChartDefinition | undefined {
  // Chart IDs are plain a-z, 0-9, and "-", so the hash is compared as-is.
  // Decoding it would throw on malformed input like "#%E0%A4%A".
  const chartId = hash.replace(/^#/, "");

  return chartId
    ? (chartDefinitions as readonly ChartDefinition[]).find(
        (chart) => chart.id === chartId && canLinkToChart(chart),
      )
    : undefined;
}

// Dashboard settings a shared chart link carries over from the sender's URL.
// Anything else in the URL (e.g. utm_* campaign tags) is left out.
const sharedLinkParams = ["days", "from", "to", "providers"] as const;

/**
 * The shareable link for one chart: its tab, the sender's current range and
 * providers, plus a `#chart-id` anchor.
 */
export function getChartLinkUrl(
  chart: ChartDefinition,
  origin: string,
  pathname: string,
  search: string,
) {
  const current = new URLSearchParams(search);
  const params = new URLSearchParams({ tab: chart.tab });

  for (const key of sharedLinkParams) {
    const value = current.get(key);

    if (value !== null) {
      params.set(key, value);
    }
  }

  return `${origin}${pathname}?${params.toString()}#${chart.id}`;
}

export function getDashboardDataUrl({
  activeTab,
  range,
  rpcInfra,
  rpcMethod,
  rpcRegion,
  rpcTimeframe,
  grpcRegion = "all",
  grpcCloudProvider = "all",
  grpcStream = "all",
  grpcCommitment = "processed",
}: {
  activeTab: DashboardTab;
  range: DashboardRange;
  rpcInfra: RpcLatencyInfra;
  rpcMethod: RpcLatencyMethod;
  rpcRegion: RpcRegionSelection;
  rpcTimeframe: RpcTimeframe;
  grpcRegion?: string;
  grpcCloudProvider?: string;
  grpcStream?: GrpcStream;
  grpcCommitment?: GrpcCommitment;
}) {
  if (activeTab === "grpc") {
    const params = new URLSearchParams({
      region: grpcRegion,
      cloud: grpcCloudProvider,
      stream: grpcStream,
      commitment: grpcCommitment,
      timeframe: rpcTimeframe,
    });
    params.set("connections", "1");
    return `/api/grpc/data?${params.toString()}`;
  }
  if (activeTab !== "rpc" && activeTab !== "senders") {
    const params = new URLSearchParams(
      range.kind === "custom"
        ? { from: range.from, to: range.to }
        : { days: String(range.days) },
    );

    return `/api/databricks/data?${params.toString()}`;
  }

  if (activeTab === "senders") {
    const params = new URLSearchParams({
      timeframe: rpcTimeframe,
    });

    return `/api/rpc/sender/data?${params.toString()}`;
  }

  const params = new URLSearchParams({
    infra: rpcInfra,
    method: rpcMethod,
    region: rpcRegion,
    timeframe: rpcTimeframe,
  });

  return `/api/rpc/data?${params.toString()}`;
}

/**
 * Maps data-api's `defaultOff` (warehouse tab names like "DeFi", raw provider
 * names) onto dashboard tabs and display provider names. Tabs the dashboard
 * doesn't have are dropped rather than falling back to Overview.
 */
export function mapDefaultOff(
  defaultOff: Record<string, readonly string[]>,
): DefaultOffProviders {
  const mapped: DefaultOffProviders = {};

  for (const [warehouseTab, providers] of Object.entries(defaultOff)) {
    const tab = warehouseTab.toLowerCase();

    if (parseTab(tab) !== tab) {
      continue;
    }

    mapped[tab as DashboardTab] = providers.map(normalizeProviderName);
  }

  return mapped;
}

export function parseTab(value: string | null): DashboardTab {
  return value === "network" ||
    value === "stablecoins" ||
    value === "defi" ||
    value === "lending" ||
    value === "perps" ||
    value === "rwa" ||
    value === "rpc" ||
    value === "grpc" ||
    value === "senders"
    ? value
    : "overview";
}
