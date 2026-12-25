"use client";

import { Github } from "@boxicons/react/Github";
import { ArrowOutUpRightSquare as ExternalLink } from "@boxicons/react/ArrowOutUpRightSquare";
import {
  Fragment,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import useSWR from "swr";
import { useLocale, useTranslations } from "@workspace/i18n/client";
import {
  defaultRpcRegion,
  getRpcRegionOptions,
  getRpcRegionsByInfra,
  senderEconomicsMetricNames,
  type DataApiResponse,
  type MetricRow,
  type ProviderName,
  type RpcLatencyFiltersResponse,
} from "./data-config";
import {
  dataAggregatorRepositoryUrl,
  dataSWRConfig,
  rpcDataSWRConfig,
  rpcFiltersSWRConfig,
  rpcLatencyProviderOnboardingUrl,
  rpcLatencyRepositoryUrl,
  backfillRequestsUrl,
} from "./dashboard-constants";
import {
  formatTimestamp,
  getRangeLabel,
  getTabContent,
} from "./dashboard-copy";
import { DashboardControls } from "./dashboard-controls";
import { ChartGrid, DataError, KpiGrid } from "./dashboard-charts";
import {
  fetchData,
  fetchAppCoverage,
  fetchRpcFilters,
  fetchStablecoinCoverage,
  fetchValidatorStats,
  fetchGrpcFilters,
} from "./dashboard-fetch";
import {
  filterRowsForCharts,
  getChartsForTab,
  getKpiCharts,
  getKpis,
  getVisibleCharts,
} from "./dashboard-metrics";
import {
  getAvailableProviders,
  getDefaultOffProviders,
  getDefaultProviders,
  getFooterProvidersLabel,
  getGrpcAvailableProviders,
  getRpcInfraLabel,
  getRpcRegionLabel,
  getSelectedProviderList,
  hasInvalidProviderParam,
  isGrpcProviderListReady,
  parseProviders,
} from "./dashboard-providers";
import { getDashboardDataUrl } from "./dashboard-query";
import {
  useDashboardQueryParams,
  useDashboardQueryUpdater,
} from "./dashboard-query-state";
import { DataResourceCarousel } from "./dashboard-resources";
import { ProviderLinkTable } from "./provider-link-table";
import { SenderProviderExperience } from "./sender-provider-experience";
import { getVisibleCoverageProviders } from "./coverage-table";
import { AppCoverageTable } from "./app-coverage";
import type { AppCoverageResponse, AppCoverageRow } from "./app-coverage-data";
import { StablecoinCoverageTable } from "./stablecoin-coverage";
import type {
  StablecoinCoverageResponse,
  StablecoinCoverageRow,
} from "./stablecoin-coverage-data";
import { ValidatorDiversitySection } from "./validator-diversity";
import type { ValidatorStatsResponse } from "./validator-stats-data";
import {
  type GrpcFiltersResponse,
  grpcCommitmentOptions,
  grpcStreamOptions,
  getGrpcRegions,
  grpcMetricNames,
} from "./grpc-config";
import type { QueryUpdates } from "./dashboard-types";
import { GrpcProviderExperience } from "./grpc-provider-experience";

export { getSenderEconomicsItems } from "./sender-provider-experience";
export { applyQueryUpdates } from "./dashboard-query";
export { getChartsForTab, getKpiValue, getMedian } from "./dashboard-metrics";
export {
  getAvailableProviders,
  getSelectedProviderList,
  parseProviders,
  updateProvidersParam,
} from "./dashboard-providers";
export type { KpiAggregation } from "./dashboard-types";

const emptyRows: MetricRow[] = [];
const emptyCoverageRows: StablecoinCoverageRow[] = [];
const emptyAppCoverageRows: AppCoverageRow[] = [];
const emptyCoverageProviders: string[] = [];

export function SolanaDataDashboard() {
  const locale = useLocale();
  const t = useTranslations("dataDashboard");
  const {
    activeTab,
    linkedChartId,
    providerParam,
    queryString,
    range,
    rpcInfra,
    rpcMethod,
    rpcRegion,
    rpcTimeframe,
    grpcRegion,
    grpcCloudProvider,
    grpcStream,
    grpcCommitment,
    grpcSort,
    grpcSortDirection,
    setQueryString,
  } = useDashboardQueryParams();
  const isRpcTab = activeTab === "rpc";
  const isGrpcTab = activeTab === "grpc";
  const isSendersTab = activeTab === "senders";
  const isStablecoinsTab = activeTab === "stablecoins";
  const isDefiTab = activeTab === "defi";
  const isPerpsTab = activeTab === "perps";
  const isLendingTab = activeTab === "lending";
  const isNetworkTab = activeTab === "network";
  const isLiveInfrastructureTab = isRpcTab || isSendersTab || isGrpcTab;
  const { data: grpcFilters, error: grpcFiltersError } =
    useSWR<GrpcFiltersResponse>(
      isGrpcTab ? "/api/grpc/filters" : null,
      fetchGrpcFilters,
      rpcFiltersSWRConfig,
    );
  const { data: rpcFilters } = useSWR<RpcLatencyFiltersResponse>(
    isRpcTab ? "/api/rpc/filters" : null,
    fetchRpcFilters,
    rpcFiltersSWRConfig,
  );
  const rpcRegionsByInfra = useMemo(
    () => getRpcRegionsByInfra(rpcFilters),
    [rpcFilters],
  );
  const activeTabContent = getTabContent(t, activeTab);
  const activeCharts = useMemo(() => getChartsForTab(activeTab), [activeTab]);
  const dataUrl = getDashboardDataUrl({
    activeTab,
    range,
    rpcInfra,
    rpcMethod,
    rpcRegion,
    rpcTimeframe,
    grpcRegion,
    grpcCloudProvider,
    grpcStream,
    grpcCommitment,
  });
  const errorMessages = useMemo(
    () => ({
      defaultUnavailable: t("errors.defaultUnavailable"),
      invalidResponse: t("errors.invalidResponse"),
    }),
    [t],
  );
  const fetchDashboardData = useCallback(
    (url: string) => fetchData(url, errorMessages),
    [errorMessages],
  );
  const { data, error, isLoading, isValidating } = useSWR<DataApiResponse>(
    dataUrl,
    fetchDashboardData,
    isLiveInfrastructureTab ? rpcDataSWRConfig : dataSWRConfig,
  );
  const fetchCoverage = useCallback(
    (url: string) => fetchStablecoinCoverage(url, errorMessages),
    [errorMessages],
  );
  const {
    data: stablecoinCoverage,
    error: stablecoinCoverageError,
    isLoading: isStablecoinCoverageLoading,
  } = useSWR<StablecoinCoverageResponse>(
    isStablecoinsTab ? "/api/databricks/stablecoin-coverage" : null,
    fetchCoverage,
    dataSWRConfig,
  );
  const fetchAppCoverageData = useCallback(
    (url: string) => fetchAppCoverage(url, errorMessages),
    [errorMessages],
  );
  const {
    data: defiCoverage,
    error: defiCoverageError,
    isLoading: isDefiCoverageLoading,
  } = useSWR<AppCoverageResponse>(
    isDefiTab ? "/api/databricks/defi-coverage" : null,
    fetchAppCoverageData,
    dataSWRConfig,
  );
  const {
    data: perpsCoverage,
    error: perpsCoverageError,
    isLoading: isPerpsCoverageLoading,
  } = useSWR<AppCoverageResponse>(
    isPerpsTab ? "/api/databricks/perps-coverage" : null,
    fetchAppCoverageData,
    dataSWRConfig,
  );
  const {
    data: lendingCoverage,
    error: lendingCoverageError,
    isLoading: isLendingCoverageLoading,
  } = useSWR<AppCoverageResponse>(
    isLendingTab ? "/api/databricks/lending-coverage" : null,
    fetchAppCoverageData,
    dataSWRConfig,
  );
  const fetchValidatorStatsData = useCallback(
    (url: string) => fetchValidatorStats(url, errorMessages),
    [errorMessages],
  );
  const { data: validatorStats, isLoading: isValidatorStatsLoading } =
    useSWR<ValidatorStatsResponse>(
      isNetworkTab ? "/api/databricks/validator-stats" : null,
      fetchValidatorStatsData,
      dataSWRConfig,
    );
  const rows = useMemo(
    () =>
      filterRowsForCharts(
        data?.rows ?? emptyRows,
        activeCharts,
        isSendersTab
          ? senderEconomicsMetricNames
          : isGrpcTab
            ? grpcMetricNames
            : [],
      ),
    [activeCharts, data?.rows, isSendersTab, isGrpcTab],
  );
  const availableProviders = useMemo(
    () =>
      isGrpcTab && grpcFilters
        ? getGrpcAvailableProviders(grpcFilters.providers, rows)
        : getAvailableProviders(rows),
    [rows, isGrpcTab, grpcFilters],
  );
  const tabDefaultOff = data?.defaultOff?.[activeTab];
  const defaultOffProviders = useMemo(
    () => getDefaultOffProviders(availableProviders, tabDefaultOff),
    [availableProviders, tabDefaultOff],
  );
  const defaultProviders = useMemo(
    () => getDefaultProviders(availableProviders, defaultOffProviders),
    [availableProviders, defaultOffProviders],
  );
  const selectedProviders = useMemo(
    () => parseProviders(providerParam, availableProviders, defaultProviders),
    [availableProviders, defaultProviders, providerParam],
  );
  const selectedProviderList = useMemo(
    () => getSelectedProviderList(selectedProviders, availableProviders),
    [availableProviders, selectedProviders],
  );
  const coverageProviders = useMemo(
    () =>
      getVisibleCoverageProviders(
        stablecoinCoverage?.providers ?? emptyCoverageProviders,
        selectedProviders,
        availableProviders,
      ),
    [availableProviders, selectedProviders, stablecoinCoverage?.providers],
  );
  const defiCoverageProviders = useMemo(
    () =>
      getVisibleCoverageProviders(
        defiCoverage?.providers ?? emptyCoverageProviders,
        selectedProviders,
        availableProviders,
      ),
    [availableProviders, selectedProviders, defiCoverage?.providers],
  );
  const perpsCoverageProviders = useMemo(
    () =>
      getVisibleCoverageProviders(
        perpsCoverage?.providers ?? emptyCoverageProviders,
        selectedProviders,
        availableProviders,
      ),
    [availableProviders, selectedProviders, perpsCoverage?.providers],
  );
  const lendingCoverageProviders = useMemo(
    () =>
      getVisibleCoverageProviders(
        lendingCoverage?.providers ?? emptyCoverageProviders,
        selectedProviders,
        availableProviders,
      ),
    [availableProviders, selectedProviders, lendingCoverage?.providers],
  );
  const updateQuery = useDashboardQueryUpdater(
    availableProviders,
    defaultProviders,
    queryString,
    setQueryString,
  );
  const availableRpcRegionOptions = useMemo(
    () => getRpcRegionOptions(rpcInfra, rpcRegionsByInfra),
    [rpcInfra, rpcRegionsByInfra],
  );

  useEffect(() => {
    if (!isGrpcTab || !grpcFilters) return;
    const updates: QueryUpdates = {};
    if (
      grpcCloudProvider !== "all" &&
      !grpcFilters.cloudProviders.includes(grpcCloudProvider) &&
      grpcFilters.cloudProviders.length
    ) {
      updates.grpcCloudProvider = "all";
    }
    if (
      grpcRegion !== "all" &&
      !getGrpcRegions(
        grpcFilters,
        updates.grpcCloudProvider ?? grpcCloudProvider,
      ).includes(grpcRegion)
    ) {
      updates.grpcRegion = "all";
    }
    if (grpcStream !== "all" && !grpcFilters.streams.includes(grpcStream)) {
      updates.grpcStream =
        grpcStreamOptions.find((option) =>
          grpcFilters.streams.includes(option.value),
        )?.value ?? "all";
    }
    if (!grpcFilters.commitments.includes(grpcCommitment)) {
      updates.grpcCommitment = grpcCommitmentOptions.find((option) =>
        grpcFilters.commitments.includes(option.value),
      )?.value;
    }
    if (Object.values(updates).some(Boolean)) updateQuery(updates);
  }, [
    isGrpcTab,
    grpcFilters,
    grpcRegion,
    grpcCloudProvider,
    grpcStream,
    grpcCommitment,
    updateQuery,
  ]);

  // On gRPC, the provider list fills in from two requests; judging a saved
  // selection before both finish could drop providers that are about to appear.
  const isProviderListReady =
    !isGrpcTab ||
    isGrpcProviderListReady({
      hasData: data !== undefined && !isLoading,
      hasFilters: grpcFilters !== undefined,
      filtersFailed: grpcFiltersError !== undefined,
    });

  useEffect(() => {
    if (
      !providerParam ||
      !isProviderListReady ||
      availableProviders.length === 0 ||
      !hasInvalidProviderParam(providerParam, availableProviders)
    ) {
      return;
    }

    updateQuery({ providers: new Set(defaultProviders) });
  }, [
    availableProviders,
    defaultProviders,
    isProviderListReady,
    providerParam,
    updateQuery,
  ]);

  useEffect(() => {
    if (
      !isRpcTab ||
      rpcRegion === defaultRpcRegion ||
      availableRpcRegionOptions.some((option) => option.value === rpcRegion)
    ) {
      return;
    }

    updateQuery({
      region: defaultRpcRegion,
    });
  }, [availableRpcRegionOptions, isRpcTab, rpcRegion, updateQuery]);
  const visibleCharts = useMemo(
    () => getVisibleCharts(activeCharts, rows),
    [activeCharts, rows],
  );
  const kpiCharts = useMemo(
    () => getKpiCharts(visibleCharts, isRpcTab),
    [isRpcTab, visibleCharts],
  );
  const kpiAggregation = isRpcTab ? "minimum" : "median";
  // RPC cards keep the latest sample from any provider and show no dates.
  const showKpiDates = !isRpcTab;
  const kpis = useMemo(
    () =>
      getKpis(kpiCharts, rows, selectedProviders, kpiAggregation, {
        requireHalfOfProviders: showKpiDates,
      }),
    [kpiAggregation, kpiCharts, rows, selectedProviders, showKpiDates],
  );
  const hasKpiGrid = !isLiveInfrastructureTab;
  const isInitialLoading = (isLoading || isValidating) && rows.length === 0;
  const isRefreshing = isValidating && rows.length > 0;
  const controlsRef = useRef<HTMLElement>(null);

  useScrollToLinkedChart(linkedChartId, !isInitialLoading, controlsRef);
  const footerMetaItems = [
    <span key="cadence">
      {isGrpcTab
        ? t("footer.grpcRefreshCadence")
        : isRpcTab
          ? t("footer.rpcRefreshCadence")
          : isSendersTab
            ? t("footer.senderRefreshCadence")
            : t("footer.refreshCadence")}
    </span>,
    data?.generatedAt ? (
      <span key="refreshed">
        {t("footer.lastRefreshed")}{" "}
        <span className="text-nd-high-em-text">
          {formatTimestamp(data.generatedAt, locale)}
        </span>
      </span>
    ) : null,
    isRpcTab ? (
      <span key="filter">
        {t("footer.rpcFilter", {
          infra: getRpcInfraLabel(rpcInfra),
          method: rpcMethod,
          region:
            rpcRegion === defaultRpcRegion
              ? t("controls.grpcAllRegions")
              : getRpcRegionLabel(rpcRegion),
        })}
      </span>
    ) : isSendersTab || isGrpcTab ? null : (
      <span key="lag">{t("footer.lagNotice")}</span>
    ),
    isLiveInfrastructureTab ? null : (
      <span key="backfill">{t("footer.backfillCadence")}</span>
    ),
  ].filter((item): item is React.ReactElement => item !== null);

  return (
    <main className="relative bg-nd-inverse text-nd-high-em-text font-brand">
      <div className="max-w-screen-2xl w-full mx-auto px-4 md:px-8 xl:px-10 py-8 md:py-10 xl:py-16">
        <header>
          <div>
            <span className="font-brand-mono text-[11px] md:text-[12px] leading-[1.42] font-bold uppercase text-nd-mid-em-text inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-nd-highlight-green"
              />
              {t("header.eyebrow")}
            </span>
            <h1 className="nd-heading-l mt-3">{t("header.title")}</h1>
            <p className="nd-body-m text-nd-mid-em-text mt-3 max-w-[560px]">
              {t("header.description")}
            </p>
            {isLiveInfrastructureTab ? null : (
              <div className="nd-body-s text-nd-mid-em-text/80 mt-3 pt-1 max-w-[560px]">
                <p>{t("header.disclaimer")}</p>
                <p className="mt-1">
                  {t.rich("header.disclaimerAction", {
                    link: (chunks) => (
                      <a
                        className="text-nd-high-em-text underline underline-offset-2"
                        href={backfillRequestsUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {chunks}
                      </a>
                    ),
                  })}
                </p>
              </div>
            )}
          </div>
        </header>

        <nav
          aria-label={t("controls.ariaLabel")}
          ref={controlsRef}
          className="sticky top-14 z-40 mt-8 -mx-4 md:-mx-8 xl:-mx-10 bg-nd-inverse/90 backdrop-blur-md border-y border-nd-border-light"
        >
          <DashboardControls
            activeTab={activeTab}
            availableProviders={availableProviders}
            defaultOffProviders={defaultOffProviders}
            isRefreshing={isRefreshing}
            range={range}
            rpcInfra={rpcInfra}
            rpcMethod={rpcMethod}
            rpcRegion={rpcRegion}
            rpcRegionsByInfra={rpcRegionsByInfra}
            rpcTimeframe={rpcTimeframe}
            selectedProviders={selectedProviders}
            showProviderControls={!isSendersTab}
            showRangeControl={!isLiveInfrastructureTab}
            showRpcFilterControls={isRpcTab}
            showTimeframeControl={isLiveInfrastructureTab}
            onUpdateQuery={updateQuery}
          />
        </nav>

        <section
          aria-label={t("summaryAriaLabel", {
            tab: activeTabContent.label,
          })}
          className="mt-8"
        >
          <h2 className="sr-only">{activeTabContent.label}</h2>
          {/* Only RPC and Tx Senders show the tab description; the data tabs
              lead with the provider links instead. */}
          {isLiveInfrastructureTab ? (
            <>
              <p className="nd-body-m text-nd-mid-em-text max-w-[720px]">
                {activeTabContent.description}
              </p>
              {activeTabContent.clarification ? (
                <p className="mt-3 nd-body-s text-nd-mid-em-text/80 max-w-[720px]">
                  {activeTabContent.clarification}
                </p>
              ) : null}
            </>
          ) : null}
          <ProviderLinkTable tab={activeTab} />
        </section>

        {error ? <DataError error={error} /> : null}
        {isGrpcTab && grpcFiltersError ? (
          <DataError error={grpcFiltersError} />
        ) : null}

        {!error ? (
          isSendersTab ? (
            <SenderProviderExperience
              availableProviders={availableProviders}
              comparisonProviders={
                providerParam === null
                  ? new Set<ProviderName>()
                  : selectedProviders
              }
              hasExplicitComparison={providerParam !== null}
              isLoading={isInitialLoading}
              isRefreshing={isRefreshing}
              rows={rows}
              onComparisonChange={(providers) =>
                updateQuery({
                  providers: providers ?? new Set(availableProviders),
                })
              }
            />
          ) : isGrpcTab ? (
            <GrpcProviderExperience
              rows={rows}
              filters={grpcFilters}
              region={grpcRegion}
              cloudProvider={grpcCloudProvider}
              stream={grpcStream}
              commitment={grpcCommitment}
              timeframe={rpcTimeframe}
              generatedAt={data?.generatedAt}
              selectedProviders={selectedProviders}
              sortKey={grpcSort}
              direction={grpcSortDirection}
              isLoading={isInitialLoading}
              isRefreshing={isRefreshing}
              onRegionChange={(region) => updateQuery({ grpcRegion: region })}
              onCloudProviderChange={(cloudProvider) =>
                updateQuery({
                  grpcCloudProvider: cloudProvider,
                  // Drop a region the newly selected cloud provider doesn't run in.
                  ...(grpcRegion !== "all" &&
                  grpcFilters &&
                  !getGrpcRegions(grpcFilters, cloudProvider).includes(
                    grpcRegion,
                  )
                    ? { grpcRegion: "all" }
                    : {}),
                })
              }
              onStreamChange={(stream) => updateQuery({ grpcStream: stream })}
              onCommitmentChange={(commitment) =>
                updateQuery({ grpcCommitment: commitment })
              }
              onProvidersChange={(providers) => updateQuery({ providers })}
              onSortChange={(grpcSort, grpcSortDirection) =>
                updateQuery({ grpcSort, grpcSortDirection })
              }
            />
          ) : (
            <>
              {hasKpiGrid ? (
                <KpiGrid
                  aggregation={kpiAggregation}
                  isLoading={isInitialLoading}
                  kpis={kpis}
                  showDates={showKpiDates}
                />
              ) : null}

              {isNetworkTab ? (
                <ValidatorDiversitySection
                  epochs={validatorStats?.epochs ?? []}
                  isLoading={isValidatorStatsLoading}
                />
              ) : null}

              <ChartGrid
                activeCharts={activeCharts}
                activeTab={activeTab}
                isConnectedToPrevious={hasKpiGrid || isNetworkTab}
                isLoading={isInitialLoading}
                isRefreshing={isRefreshing}
                range={range}
                rows={rows}
                rpcTimeframe={rpcTimeframe}
                selectedProviders={selectedProviders}
                visibleCharts={visibleCharts}
              />

              {isStablecoinsTab ? (
                <StablecoinCoverageTable
                  error={stablecoinCoverageError}
                  isLoading={isStablecoinCoverageLoading}
                  providers={coverageProviders}
                  rows={stablecoinCoverage?.rows ?? emptyCoverageRows}
                />
              ) : null}

              {isDefiTab ? (
                <AppCoverageTable
                  error={defiCoverageError}
                  idPrefix="defi-coverage"
                  isLoading={isDefiCoverageLoading}
                  messages="defiCoverage"
                  providers={defiCoverageProviders}
                  rows={defiCoverage?.rows ?? emptyAppCoverageRows}
                />
              ) : null}

              {isPerpsTab ? (
                <AppCoverageTable
                  error={perpsCoverageError}
                  idPrefix="perps-coverage"
                  isLoading={isPerpsCoverageLoading}
                  messages="perpsCoverage"
                  providers={perpsCoverageProviders}
                  rows={perpsCoverage?.rows ?? emptyAppCoverageRows}
                />
              ) : null}

              {isLendingTab ? (
                <AppCoverageTable
                  error={lendingCoverageError}
                  idPrefix="lending-coverage"
                  isLoading={isLendingCoverageLoading}
                  messages="lendingCoverage"
                  providers={lendingCoverageProviders}
                  rows={lendingCoverage?.rows ?? emptyAppCoverageRows}
                />
              ) : null}
            </>
          )
        ) : null}

        <DataResourceCarousel />

        <footer className="mt-10 xl:mt-14 border-t border-nd-border-light pt-6 flex flex-col gap-5 font-brand-mono text-[12px] md:text-[13px] leading-[1.42] uppercase text-nd-mid-em-text">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-nd-high-em-text">
              {getFooterProvidersLabel(
                t,
                selectedProviderList,
                availableProviders,
                providerParam,
              )}
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-nd-border-prominent"
              />
              {isLiveInfrastructureTab
                ? t("footer.lastTimeframe", { timeframe: rpcTimeframe })
                : getRangeLabel(t, range, locale)}
            </span>
            <span className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:justify-end">
              {isRpcTab ? (
                <>
                  <a
                    className="inline-flex items-center gap-1.5 text-nd-high-em-text transition-colors hover:text-nd-primary"
                    href={rpcLatencyRepositoryUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <Github aria-hidden="true" className="h-3.5 w-3.5" />
                    {t("footer.ossRepo")}
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                  <a
                    className="inline-flex items-center gap-1.5 text-nd-high-em-text transition-colors hover:text-nd-primary"
                    href={rpcLatencyProviderOnboardingUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t("footer.addRpcProvider")}
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                </>
              ) : isSendersTab || isGrpcTab ? null : (
                <>
                  <a
                    className="inline-flex items-center gap-1.5 text-nd-high-em-text transition-colors hover:text-nd-primary"
                    href={dataAggregatorRepositoryUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <Github aria-hidden="true" className="h-3.5 w-3.5" />
                    {t("footer.source")}
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                  <a
                    className="inline-flex items-center gap-1.5 text-nd-high-em-text transition-colors hover:text-nd-primary"
                    href={backfillRequestsUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t("footer.backfillRequests")}
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                </>
              )}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 text-[11px] leading-[1.5] text-nd-mid-em-text/55 sm:flex-row sm:flex-wrap sm:items-center">
            {footerMetaItems.map((item, index) => (
              <Fragment key={item.key}>
                {index > 0 ? (
                  <span
                    aria-hidden="true"
                    className="mx-3 hidden text-nd-border-prominent sm:inline"
                  >
                    ·
                  </span>
                ) : null}
                {item}
              </Fragment>
            ))}
          </div>
        </footer>
      </div>
    </main>
  );
}

/**
 * Scrolls a `#chart-id` link to its chart once the charts have rendered. The
 * browser's own hash jump fires before the data loads, so it can't do this.
 */
function useScrollToLinkedChart(
  linkedChartId: string | undefined,
  isReady: boolean,
  stickyControlsRef: RefObject<HTMLElement | null>,
) {
  const scrolledChartIdRef = useRef<string>(undefined);

  useEffect(() => {
    if (
      !linkedChartId ||
      !isReady ||
      scrolledChartIdRef.current === linkedChartId
    ) {
      return;
    }

    // Charts without data aren't rendered, so there may be nothing to find.
    const target = document.getElementById(linkedChartId);

    if (!target) {
      return;
    }

    scrolledChartIdRef.current = linkedChartId;

    // Land below the sticky site header and the sticky controls bar, whose
    // height changes when the controls wrap on small screens.
    const controls = stickyControlsRef.current;
    const stickyOffset = controls
      ? Number.parseFloat(getComputedStyle(controls).top) +
        controls.offsetHeight
      : 0;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      behavior: reduceMotion ? "auto" : "smooth",
      top:
        target.getBoundingClientRect().top + window.scrollY - stickyOffset - 16,
    });
  });
}
