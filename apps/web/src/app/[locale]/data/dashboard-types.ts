import type {
  ChartDefinition,
  DashboardTab,
  ProviderName,
  RpcLatencyInfra,
  RpcLatencyMethod,
  RpcRegionSelection,
  RpcTimeframe,
} from "./data-config";
import { useTranslations } from "@workspace/i18n/client";
import type { DateBounds } from "./date-range";
import type { GrpcStream, GrpcCommitment } from "./grpc-config";
import type { GrpcSortDirection, GrpcSortState } from "./grpc-provider-metrics";

export type DashboardTranslator = ReturnType<typeof useTranslations>;
export type DataFetchErrorMessages = {
  defaultUnavailable: string;
  invalidResponse: string;
};

export type QueryUpdates = {
  grpcRegion?: string;
  grpcCloudProvider?: string;
  grpcStream?: GrpcStream;
  grpcCommitment?: GrpcCommitment;
  grpcSort?: GrpcSortState;
  grpcSortDirection?: GrpcSortDirection;
  days?: number;
  infra?: RpcLatencyInfra;
  method?: RpcLatencyMethod;
  providers?: Set<ProviderName>;
  /** A custom From/To range; replaces `days` in the URL. */
  range?: DateBounds;
  region?: RpcRegionSelection;
  tab?: DashboardTab;
  timeframe?: RpcTimeframe;
};

export type KpiAggregation = "median" | "minimum";

export type KpiItem = {
  chart: ChartDefinition;
  /** Day of `value`. */
  date?: Date;
  delta: number;
  /** Day `delta` compares against. */
  previousDate?: Date;
  value: number;
};
