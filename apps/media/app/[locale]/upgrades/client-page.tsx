"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@workspace/i18n/routing";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { ChevronDown } from "@boxicons/react/ChevronDown";
import { cn } from "@/lib/utils";
import { isUpgradeStage, STAGE_BADGE_CLASSES } from "@/lib/upgrades/stage";
import { SupportedClients } from "@/components/upgrades/supported-clients";
import type {
  ReleaseGroup,
  UpgradeListItem,
  UpgradeStage,
} from "@/lib/upgrades/group-by-release";
import {
  deriveFilterOptions,
  filterReleaseGroups,
  LEGACY_PARENT_KEY,
  matchesParentFilter,
  toClientVersionKey,
  UNSCHEDULED_PARENT_KEY,
  type FilteredReleaseGroup,
} from "@/lib/upgrades/filter-groups";

interface UpgradesClientPageProps {
  groups: ReleaseGroup[];
}

const FILTER_LABEL_CLASSES =
  "mb-2 block text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50";

function FilterSelect({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={FILTER_LABEL_CLASSES}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full cursor-pointer appearance-none truncate rounded-lg border border-white/15 bg-black py-2.5 ps-3 pe-9 text-sm font-medium text-white transition-colors hover:border-white/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]"
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-white/70"
        />
      </div>
    </div>
  );
}

function useReleaseDateLabel(group: ReleaseGroup): string | null {
  const t = useTranslations("upgrades.listing");
  const format = useFormatter();

  if (!group.expectedDate) {
    return null;
  }

  const formatted = format.dateTime(new Date(group.expectedDate), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return group.status === "planned"
    ? t("expectedDate", { date: formatted })
    : formatted;
}

function StageBadge({
  stage,
  className,
}: {
  stage: UpgradeListItem["stage"];
  className?: string;
}) {
  const t = useTranslations("upgrades.stage");

  return (
    <span
      className={cn(
        "whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium",
        STAGE_BADGE_CLASSES[stage],
        className,
      )}
    >
      {t(stage)}
    </span>
  );
}

/**
 * A protocol summary remains visible while its overview article is unpublished.
 * Client support and included upgrades are separate siblings below this summary.
 */
function VersionOverview({ group }: { group: ReleaseGroup }) {
  const t = useTranslations("upgrades.listing");
  const { overview } = group;

  if (!overview && group.kind !== "protocol") {
    return null;
  }

  return (
    <section className="mb-5 border-l-2 border-[#14F195] bg-[#14F195]/5 p-5 md:p-6">
      <h3 className="m-0 mb-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#14F195]">
        {group.kind === "protocol"
          ? t("protocolOverview", { name: group.name })
          : t("releaseOverview")}
      </h3>
      {overview && (
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-xl">
            <p className="m-0 text-sm leading-6 text-[#ABABBA] md:text-[14.5px]">
              {overview.subtitle || overview.description}
            </p>
            <Link
              href={`/upgrades/${overview.slug}`}
              className="group mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white hover:underline"
            >
              {t("readOverview")}
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
          {overview.metrics.length > 0 && (
            <div className="flex flex-wrap gap-6">
              {overview.metrics.slice(0, 3).map((metric) => (
                <div key={`${overview.slug}-${metric.value}-${metric.label}`}>
                  <div className="text-xl font-semibold tabular-nums text-white">
                    {metric.value}
                  </div>
                  <div className="mt-1 max-w-[11rem] text-[11px] text-white/55">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {!overview && (
        <p className="m-0 text-sm leading-6 text-[#ABABBA]">
          {t("summaryFallback", { name: group.name })}
        </p>
      )}
    </section>
  );
}

function ReleaseHeader({
  group,
  className,
  compact = false,
}: {
  group: ReleaseGroup;
  className?: string;
  /** Smaller heading for releases nested under the Completed section. */
  compact?: boolean;
}) {
  const t = useTranslations("upgrades.releaseStatus");
  const tListing = useTranslations("upgrades.listing");
  const dateLabel = useReleaseDateLabel(group);
  const Heading = compact ? "h3" : "h2";

  return (
    <div className={cn("flex flex-wrap items-baseline gap-3", className)}>
      <span className="w-full text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
        {group.kind === "protocol"
          ? tListing("protocolVersion")
          : group.kind === "client"
            ? tListing("legacyClientRelease")
            : tListing("noProtocol")}
      </span>
      <Heading
        className={cn(
          "m-0 font-semibold tracking-[-0.3px]",
          compact ? "text-lg" : "text-[22px]",
        )}
      >
        {group.status === null ? t("unscheduled") : group.name}
      </Heading>
      {group.status === "planned" && (
        <span className="rounded-full border border-[#14F195]/35 bg-[#14F195]/[0.08] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#14F195]">
          {group.kind === "protocol"
            ? tListing("protocolStatus", { status: t("planned") })
            : t("planned")}
        </span>
      )}
      {group.status === "shipped" && (
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11.5px] font-semibold text-white/70">
          {group.kind === "protocol"
            ? tListing("protocolStatus", { status: t("shipped") })
            : t("shipped")}
        </span>
      )}
      {dateLabel && <span className="text-sm text-white/50">{dateLabel}</span>}
    </div>
  );
}

/**
 * Wraps one release group. Shipped releases where everything is already live
 * collapse to a single row under the Completed heading so the page stays
 * short as releases pile up. Selecting that protocol version opens it,
 * otherwise the selection would show nothing but a header.
 */
function ReleaseSection({
  group,
  forceOpen,
  selectedClient,
  selectedClientVersion,
  children,
}: {
  group: FilteredReleaseGroup;
  forceOpen: boolean;
  selectedClient: string;
  selectedClientVersion: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("upgrades.listing");

  if (!group.isCompleted) {
    return (
      <section className="mb-12 last:mb-0">
        <ReleaseHeader group={group} className="mb-4" />
        <ReleaseContents
          group={group}
          selectedClient={selectedClient}
          selectedClientVersion={selectedClientVersion}
        >
          {children}
        </ReleaseContents>
      </section>
    );
  }

  const count = group.upgrades.length + (group.overview ? 1 : 0);

  return (
    <details
      key={`${group.key}-${forceOpen}`}
      open={forceOpen}
      className="group/release mb-3 border border-white/10 last:mb-0"
    >
      <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-3 px-5 py-4 hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195] [&::-webkit-details-marker]:hidden">
        <ReleaseHeader group={group} compact />
        <span className="flex items-center gap-3 text-sm text-white/50">
          {t("collapsedLive", { count })}
          <span className="text-[#14F195] transition-transform group-open/release:rotate-45">
            +
          </span>
        </span>
      </summary>
      <div className="border-t border-white/10 p-5">
        <ReleaseContents
          group={group}
          selectedClient={selectedClient}
          selectedClientVersion={selectedClientVersion}
        >
          {children}
        </ReleaseContents>
      </div>
    </details>
  );
}

function ReleaseContents({
  group,
  selectedClient,
  selectedClientVersion,
  children,
}: {
  group: ReleaseGroup;
  selectedClient: string;
  selectedClientVersion: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("upgrades.listing");

  return (
    <>
      <VersionOverview group={group} />
      {group.kind === "protocol" && (
        <section className="mb-6 border border-white/10 p-5 md:p-6">
          <SupportedClients
            clients={group.clients}
            selectedClient={selectedClient}
            selectedClientVersion={selectedClientVersion}
          />
          {group.clients.length === 0 && (
            <>
              <h3 className="m-0 mb-2 text-sm font-semibold">
                {t("supportedClients")}
              </h3>
              <p className="m-0 text-sm text-[#ABABBA]">{t("clientsTba")}</p>
            </>
          )}
        </section>
      )}
      <section>
        <h3 className="m-0 mb-3 text-sm font-semibold text-white/70">
          {t("includedUpgrades")}
        </h3>
        {group.upgrades.length === 0 ? (
          <p className="text-sm text-[#ABABBA]">{t("upgradesTba")}</p>
        ) : (
          children
        )}
      </section>
    </>
  );
}

function ListView({
  groups,
  selectedClient,
  selectedClientVersion,
  expandCompleted,
}: {
  groups: FilteredReleaseGroup[];
  selectedClient: string;
  selectedClientVersion: string;
  expandCompleted: boolean;
}) {
  const t = useTranslations("upgrades.listing");

  return (
    <>
      {groups.map((group) => (
        <ReleaseSection
          key={group.key}
          group={group}
          forceOpen={expandCompleted}
          selectedClient={selectedClient}
          selectedClientVersion={selectedClientVersion}
        >
          {group.upgrades.length > 0 && (
            <div className="border border-white/10 md:overflow-x-auto">
              {/* Below md each row stacks, so the list never scrolls sideways. */}
              <table className="block w-full border-collapse md:table md:min-w-[480px] md:table-fixed">
                <thead className="hidden md:table-header-group">
                  <tr className="border-b border-white/10 bg-white/[0.02]">
                    <th className="w-[45%] p-3 px-5 text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-white/50">
                      {t("columnUpgrade")}
                    </th>
                    <th className="w-[27%] p-3 px-5 text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-white/50">
                      {t("columnKeyMetric")}
                    </th>
                    <th className="w-[28%] py-3 pl-12 pr-5 text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-white/50">
                      {t("columnStatus")}
                    </th>
                  </tr>
                </thead>
                <tbody className="block md:table-row-group">
                  {group.upgrades.map((upgrade) => {
                    const metric = upgrade.metrics[0];
                    return (
                      <tr
                        key={upgrade.slug}
                        className="group relative block border-b border-white/10 p-4 transition-colors last:border-b-0 hover:bg-white/[0.06] md:table-row md:p-0"
                      >
                        <td className="block p-0 align-top md:table-cell md:px-5 md:py-4">
                          <Link
                            href={`/upgrades/${upgrade.slug}`}
                            className="block w-fit text-[15px] font-semibold group-hover:underline"
                          >
                            {upgrade.title}
                          </Link>
                          <div className="mt-1 text-[13px] leading-5 text-[#ABABBA]">
                            {upgrade.subtitle || upgrade.description}
                          </div>
                        </td>
                        <td className="flex items-baseline gap-2 p-0 pt-3 align-top max-md:empty:hidden md:table-cell md:px-5 md:py-4">
                          {metric && (
                            <>
                              <div className="font-semibold tabular-nums">
                                {metric.value}
                              </div>
                              <div className="text-xs text-white/50 md:mt-0.5">
                                {metric.label}
                              </div>
                            </>
                          )}
                        </td>
                        <td className="block p-0 pt-3 align-top md:table-cell md:py-4 md:pl-12 md:pr-5">
                          <StageBadge
                            stage={upgrade.stage}
                            className="inline-block max-md:whitespace-normal"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </ReleaseSection>
      ))}
    </>
  );
}

function CompletedSection({
  expandCompleted,
  onToggleExpand,
  children,
}: {
  expandCompleted: boolean;
  onToggleExpand: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("upgrades.listing");

  return (
    <section className="mt-12">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 text-[22px] font-semibold tracking-[-0.3px]">
          {t("completed")}
        </h2>
        <button
          type="button"
          aria-pressed={expandCompleted}
          onClick={onToggleExpand}
          className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/70 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]"
        >
          {expandCompleted ? t("collapseCompleted") : t("expandCompleted")}
        </button>
      </div>
      {children}
    </section>
  );
}

export default function UpgradesClientPage({
  groups,
}: UpgradesClientPageProps) {
  const t = useTranslations("upgrades.listing");
  const tStage = useTranslations("upgrades.stage");
  const [selectedParent, setSelectedParent] = useState("all");
  const [selectedClient, setSelectedClient] = useState("all");
  const [selectedClientVersion, setSelectedClientVersion] = useState("all");
  const [selectedStage, setSelectedStage] = useState<UpgradeStage | "all">(
    "all",
  );
  const [expandCompleted, setExpandCompleted] = useState(false);

  const {
    protocolGroups,
    hasLegacy,
    hasUnscheduled,
    clientNames,
    clientVersions,
    availableStages,
  } = deriveFilterOptions(groups, selectedParent, selectedClient);

  const visibleGroups = filterReleaseGroups(groups, {
    selectedParent,
    selectedClient,
    selectedClientVersion,
    selectedStage,
  });

  // Releases with nothing left to track sit in their own section at the very
  // end, after Unscheduled, so current and upcoming work stays at the top.
  const activeGroups = visibleGroups.filter((group) => !group.isCompleted);
  const completedGroups = visibleGroups.filter((group) => group.isCompleted);

  const hasActiveFilters =
    selectedParent !== "all" ||
    selectedClient !== "all" ||
    selectedClientVersion !== "all" ||
    selectedStage !== "all";

  function handleSelectParent(nextParent: string) {
    setSelectedParent(nextParent);
    setExpandCompleted(groups.some((group) => group.key === nextParent));

    if (
      nextParent === LEGACY_PARENT_KEY ||
      nextParent === UNSCHEDULED_PARENT_KEY
    ) {
      setSelectedClient("all");
      setSelectedClientVersion("all");
      return;
    }

    const matchingGroups = groups.filter((group) =>
      matchesParentFilter(group, nextParent),
    );
    const nextClient =
      selectedClient !== "all" &&
      matchingGroups.some((group) =>
        group.clients.some((client) => client.name === selectedClient),
      )
        ? selectedClient
        : "all";
    if (nextClient !== selectedClient) {
      setSelectedClient(nextClient);
    }

    if (selectedClientVersion !== "all") {
      const stillValid = matchingGroups.some((group) =>
        group.clients.some(
          (client) =>
            Boolean(client.version) &&
            (nextClient === "all" || client.name === nextClient) &&
            toClientVersionKey(client.name, client.version) ===
              selectedClientVersion,
        ),
      );
      if (!stillValid) {
        setSelectedClientVersion("all");
      }
    }
  }

  function handleSelectClient(nextClient: string) {
    setSelectedClient(nextClient);

    if (
      nextClient !== "all" &&
      (selectedParent === LEGACY_PARENT_KEY ||
        selectedParent === UNSCHEDULED_PARENT_KEY)
    ) {
      setSelectedParent("all");
    }

    if (selectedClientVersion !== "all" && nextClient !== "all") {
      const matchesClient = groups.some((group) =>
        group.clients.some(
          (client) =>
            client.name === nextClient &&
            Boolean(client.version) &&
            toClientVersionKey(client.name, client.version) ===
              selectedClientVersion,
        ),
      );
      if (!matchesClient) {
        setSelectedClientVersion("all");
      }
    }
  }

  function handleSelectClientVersion(nextVersionKey: string) {
    setSelectedClientVersion(nextVersionKey);

    if (
      nextVersionKey !== "all" &&
      (selectedParent === LEGACY_PARENT_KEY ||
        selectedParent === UNSCHEDULED_PARENT_KEY)
    ) {
      setSelectedParent("all");
    }
  }

  function resetAllFilters() {
    setSelectedParent("all");
    setSelectedClient("all");
    setSelectedClientVersion("all");
    setSelectedStage("all");
  }

  if (groups.length === 0) {
    return (
      <div className="py-20 text-center text-lg tracking-[-0.18px] text-white/60">
        {t("empty")}
      </div>
    );
  }

  return (
    <div>
      <p className="mb-6 max-w-3xl text-sm leading-6 text-[#ABABBA]">
        {t("versionExplanation")}
      </p>

      <div className="mb-8 border-b border-white/10 pb-6">
        <div className="grid grid-cols-2 items-end gap-x-4 gap-y-4 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
          <FilterSelect
            id="upgrades-protocol-filter"
            label={t("protocolVersion")}
            value={selectedParent}
            onChange={handleSelectParent}
          >
            <option value="all">{t("allReleases")}</option>
            {protocolGroups.map((option) => (
              <option key={option.key} value={option.key}>
                {option.name}
              </option>
            ))}
            {(hasLegacy || hasUnscheduled) && (
              <optgroup label={t("otherReleases")}>
                {hasLegacy && (
                  <option value={LEGACY_PARENT_KEY}>
                    {t("legacyClientReleases")}
                  </option>
                )}
                {hasUnscheduled && (
                  <option value={UNSCHEDULED_PARENT_KEY}>
                    {t("unscheduledReleases")}
                  </option>
                )}
              </optgroup>
            )}
          </FilterSelect>

          {clientNames.length > 0 && (
            <FilterSelect
              id="upgrades-client-filter"
              label={t("validatorClient")}
              value={selectedClient}
              onChange={handleSelectClient}
            >
              <option value="all">{t("allClients")}</option>
              {clientNames.map((clientName) => (
                <option key={clientName} value={clientName}>
                  {clientName}
                </option>
              ))}
            </FilterSelect>
          )}

          {clientVersions.length > 0 && (
            <FilterSelect
              id="upgrades-client-version-filter"
              label={t("clientVersion")}
              value={selectedClientVersion}
              onChange={handleSelectClientVersion}
            >
              <option value="all">{t("allClientVersions")}</option>
              {clientVersions.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </FilterSelect>
          )}

          {availableStages.length > 0 && (
            <FilterSelect
              id="upgrades-stage-filter"
              label={t("upgradeStage")}
              value={selectedStage}
              onChange={(value) =>
                setSelectedStage(isUpgradeStage(value) ? value : "all")
              }
            >
              <option value="all">{t("allStages")}</option>
              {availableStages.map((stage) => (
                <option key={stage} value={stage}>
                  {tStage(stage)}
                </option>
              ))}
            </FilterSelect>
          )}

          <button
            type="button"
            onClick={resetAllFilters}
            disabled={!hasActiveFilters}
            className="col-span-2 cursor-pointer rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-white/80 transition-colors hover:border-[#14F195] hover:text-[#14F195] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195] disabled:cursor-default disabled:border-white/10 disabled:text-white/30 lg:col-span-1"
          >
            {t("resetFilters")}
          </button>
        </div>

        {hasActiveFilters && (
          <p className="m-0 mt-4 text-xs text-white/60" aria-live="polite">
            {t("filterSummary", {
              shown: visibleGroups.length,
              total: groups.length,
            })}
          </p>
        )}
      </div>

      {visibleGroups.length === 0 ? (
        <div className="border border-white/10 bg-white/[0.02] px-6 py-12 text-center">
          <p className="m-0 text-sm text-[#ABABBA]">{t("filteredEmpty")}</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 cursor-pointer rounded-lg border border-[#14F195] bg-[#14F195]/10 px-4 py-2 text-sm font-medium text-[#14F195] transition-colors hover:bg-[#14F195] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]"
          >
            {t("resetFilters")}
          </button>
        </div>
      ) : (
        <>
          <ListView
            groups={activeGroups}
            selectedClient={selectedClient}
            selectedClientVersion={selectedClientVersion}
            expandCompleted={expandCompleted}
          />
          {completedGroups.length > 0 && (
            <CompletedSection
              expandCompleted={expandCompleted}
              onToggleExpand={() => setExpandCompleted((prev) => !prev)}
            >
              <ListView
                groups={completedGroups}
                selectedClient={selectedClient}
                selectedClientVersion={selectedClientVersion}
                expandCompleted={expandCompleted}
              />
            </CompletedSection>
          )}
        </>
      )}
    </div>
  );
}
