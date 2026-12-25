import {
  normalizeProviderName,
  providerColors,
  rpcInfraOptions,
  rpcRegionOptions,
  type DashboardTab,
  type MetricRow,
  type ProviderName,
  type RpcLatencyInfra,
  type RpcLatencyRegion,
} from "./data-config";
import {
  emptyProvidersParam,
  fallbackProviderColors,
} from "./dashboard-constants";
import type { DashboardTranslator } from "./dashboard-types";

/**
 * The providers a tab shows when the URL has no `providers` param: every
 * available provider except the tab's default-off ones. If every provider is
 * default-off, show them all rather than an empty dashboard.
 */
export function getDefaultProviders(
  availableProviders: readonly ProviderName[],
  defaultOffProviders: readonly ProviderName[] = [],
) {
  const defaultOffSet = new Set(defaultOffProviders);
  const defaultProviders = availableProviders.filter(
    (provider) => !defaultOffSet.has(provider),
  );

  return defaultProviders.length > 0
    ? defaultProviders
    : [...availableProviders];
}

/** The tab's default-off providers that have data, in display order. */
export function getDefaultOffProviders(
  availableProviders: readonly ProviderName[],
  defaultOffProviders: readonly ProviderName[] = [],
) {
  const defaultOffSet = new Set(defaultOffProviders);

  return availableProviders.filter((provider) => defaultOffSet.has(provider));
}

export function updateProvidersParam(
  params: URLSearchParams,
  selectedProviders: Set<ProviderName>,
  availableProviders: readonly ProviderName[],
  defaultProviders: readonly ProviderName[] = availableProviders,
) {
  const nextProviders = getOrderedSelectedProviders(
    selectedProviders,
    availableProviders,
  );

  if (nextProviders.length === 0) {
    params.set("providers", emptyProvidersParam);
  } else if (isSameSelection(nextProviders, defaultProviders)) {
    // The tab's default selection is the URL without a param.
    params.delete("providers");
  } else {
    params.set("providers", nextProviders.join(","));
  }
}

export function toggleProvider(
  selectedProviders: Set<ProviderName>,
  provider: ProviderName,
) {
  const nextProviders = new Set(selectedProviders);

  if (nextProviders.has(provider)) {
    nextProviders.delete(provider);
  } else {
    nextProviders.add(provider);
  }

  return nextProviders;
}

export function getFooterProvidersLabel(
  t: DashboardTranslator,
  selectedProviderList: ProviderName[],
  availableProviders: readonly ProviderName[],
  providerParam: string | null,
) {
  if (selectedProviderList.length === 0) {
    return providerParam ? t("footer.noProviders") : t("footer.allProviders");
  }

  if (selectedProviderList.length === availableProviders.length) {
    return t("footer.allProviders");
  }

  return selectedProviderList.join(t("footer.providerListSeparator"));
}

export function getSelectedProviderList(
  selectedProviders: ReadonlySet<ProviderName>,
  availableProviders: readonly ProviderName[],
) {
  return availableProviders.length > 0
    ? getOrderedSelectedProviders(selectedProviders, availableProviders)
    : getOrderedProviderNames(selectedProviders);
}

function getOrderedSelectedProviders(
  selectedProviders: ReadonlySet<ProviderName>,
  availableProviders: readonly ProviderName[],
) {
  return availableProviders.filter((provider) =>
    selectedProviders.has(provider),
  );
}

export function getAvailableProviders(rows: readonly MetricRow[]) {
  return getOrderedProviderNames(rows.map((row) => row.providerName));
}

/**
 * The gRPC filters list only providers that delivered updates, but the data
 * also has providers seen only in connection events, so combine both.
 */
export function getGrpcAvailableProviders(
  filterProviders: readonly string[],
  rows: readonly MetricRow[],
) {
  return getOrderedProviderNames([
    ...filterProviders,
    ...rows.map((row) => row.providerName),
  ]);
}

/**
 * Whether the gRPC provider list is complete enough to judge a saved
 * selection: the data has loaded, and so have the filters unless they failed.
 */
export function isGrpcProviderListReady({
  hasData,
  hasFilters,
  filtersFailed,
}: {
  hasData: boolean;
  hasFilters: boolean;
  filtersFailed: boolean;
}) {
  return hasData && (hasFilters || filtersFailed);
}

export function getRowProviderName(row: MetricRow) {
  return normalizeProviderName(row.providerName).trim();
}

export function getOrderedProviderNames(providerNames: Iterable<string>) {
  const providerSet = new Set<ProviderName>();

  for (const providerName of providerNames) {
    const normalizedProviderName = normalizeProviderName(providerName).trim();

    if (normalizedProviderName) {
      providerSet.add(normalizedProviderName);
    }
  }

  return Array.from(providerSet).sort((a, b) => a.localeCompare(b));
}

export function parseProviders(
  value: string | null,
  availableProviders: readonly ProviderName[] = [],
  defaultProviders: readonly ProviderName[] = availableProviders,
) {
  if (!value) {
    return new Set(defaultProviders);
  }

  if (value === emptyProvidersParam) {
    return new Set<ProviderName>();
  }

  const parsedProviders = getOrderedProviderNames(value.split(","));

  if (parsedProviders.length === 0 || availableProviders.length === 0) {
    return new Set(
      parsedProviders.length > 0 ? parsedProviders : defaultProviders,
    );
  }

  if (hasInvalidProviderParam(value, availableProviders)) {
    return new Set(defaultProviders);
  }

  const availableProviderSet = new Set(availableProviders);
  const selectedProviders = parsedProviders.filter((provider) =>
    availableProviderSet.has(provider),
  );

  return selectedProviders.length > 0
    ? new Set(selectedProviders)
    : new Set(defaultProviders);
}

function isSameSelection(
  selectedProviders: readonly ProviderName[],
  defaultProviders: readonly ProviderName[],
) {
  const defaultSet = new Set(defaultProviders);

  return (
    selectedProviders.length === defaultSet.size &&
    selectedProviders.every((provider) => defaultSet.has(provider))
  );
}

export function hasInvalidProviderParam(
  value: string,
  availableProviders: readonly ProviderName[],
) {
  if (value === emptyProvidersParam || availableProviders.length === 0) {
    return false;
  }

  const parsedProviders = getOrderedProviderNames(value.split(","));
  const availableProviderSet = new Set(availableProviders);

  return (
    parsedProviders.length === 0 ||
    parsedProviders.some((provider) => !availableProviderSet.has(provider))
  );
}

export function getProviderScope(tab: DashboardTab) {
  if (tab === "rpc" || tab === "senders" || tab === "grpc") {
    return tab;
  }

  return "warehouse";
}

export function hasAllProvidersSelected(
  selectedProviders: ReadonlySet<ProviderName>,
  availableProviders: readonly ProviderName[],
) {
  return (
    availableProviders.length > 0 &&
    availableProviders.every((provider) => selectedProviders.has(provider))
  );
}

export function getProviderColor(providerName: ProviderName) {
  return (
    providerColors[providerName] ??
    fallbackProviderColors[getStableColorIndex(providerName)]
  );
}

export function getRpcInfraLabel(value: RpcLatencyInfra) {
  return (
    rpcInfraOptions.find((option) => option.value === value)?.label ?? value
  );
}

export function getRpcRegionLabel(value: RpcLatencyRegion) {
  return (
    rpcRegionOptions.find((option) => option.value === value)?.label ?? value
  );
}

function getStableColorIndex(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash % fallbackProviderColors.length;
}
