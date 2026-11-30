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

type View = "table" | "cards";

interface UpgradesClientPageProps {
  groups: ReleaseGroup[];
}

function FilterPillButton({
  active,
  onClick,
  children,
  size = "md",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  size?: "md" | "sm";
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-lg border font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]",
        size === "md" ? "px-4 py-2.5 text-sm" : "px-3 py-1.5 text-[13px]",
        active
          ? "border-[#14F195] bg-[#14F195] text-black"
          : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/40 hover:text-white",
      )}
    >
      {children}
    </button>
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
 * Compact grid card. Each release already carries its own overview and client
 * panels above the grid, so a card stays a short scannable summary: stage,
 * title, two lines of description, and the key metric on one line.
 */
function UpgradeCard({ upgrade }: { upgrade: UpgradeListItem }) {
  const metric = upgrade.metrics[0];
  const summary = upgrade.subtitle || upgrade.description;

  return (
    <Link
      href={`/upgrades/${upgrade.slug}`}
      className="group flex flex-col border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-white/25 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <StageBadge
          stage={upgrade.stage}
          className="min-w-0 whitespace-normal break-words"
        />
        <ArrowUpRight
          aria-hidden
          className="size-4 flex-shrink-0 text-white/40 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
        />
      </div>
      <h3 className="m-0 text-[15px] font-semibold leading-snug group-hover:underline">
        {upgrade.title}
      </h3>
      {summary && (
        <p className="m-0 mt-1 line-clamp-2 text-[13px] leading-5 text-[#ABABBA]">
          {summary}
        </p>
      )}
      {metric && (
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="flex-shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums text-white">
            {metric.value}
          </span>
          <span className="min-w-0 truncate text-xs text-white/50">
            {metric.label}
          </span>
        </div>
      )}
    </Link>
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

function TableView({
  groups,
  selectedParent,
  selectedClient,
  selectedClientVersion,
  expandCompleted,
}: {
  groups: FilteredReleaseGroup[];
  selectedParent: string;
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
          forceOpen={selectedParent === group.key || expandCompleted}
          selectedClient={selectedClient}
          selectedClientVersion={selectedClientVersion}
        >
          {group.upgrades.length > 0 && (
            <div className="overflow-x-auto border border-white/10">
              <table className="w-full min-w-[480px] table-fixed border-collapse">
                <thead>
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
                <tbody>
                  {group.upgrades.map((upgrade) => {
                    const metric = upgrade.metrics[0];
                    return (
                      <tr
                        key={upgrade.slug}
                        className="group relative border-b border-white/10 transition-colors last:border-b-0 hover:bg-white/[0.06]"
                      >
                        <td className="p-4 px-5 align-top">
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
                        <td className="p-4 px-5 align-top">
                          {metric && (
                            <>
                              <div className="font-semibold tabular-nums">
                                {metric.value}
                              </div>
                              <div className="mt-0.5 text-xs text-white/50">
                                {metric.label}
                              </div>
                            </>
                          )}
                        </td>
                        <td className="py-4 pl-12 pr-5 align-top">
                          <StageBadge stage={upgrade.stage} />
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

function CardsView({
  groups,
  selectedParent,
  selectedClient,
  selectedClientVersion,
  expandCompleted,
}: {
  groups: FilteredReleaseGroup[];
  selectedParent: string;
  selectedClient: string;
  selectedClientVersion: string;
  expandCompleted: boolean;
}) {
  return (
    <>
      {groups.map((group) => (
        <ReleaseSection
          key={group.key}
          group={group}
          forceOpen={selectedParent === group.key || expandCompleted}
          selectedClient={selectedClient}
          selectedClientVersion={selectedClientVersion}
        >
          {group.upgrades.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.upgrades.map((upgrade) => (
                <UpgradeCard key={upgrade.slug} upgrade={upgrade} />
              ))}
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
  const [view, setView] = useState<View>("table");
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
    const resolvedParent =
      nextParent !== "all" && selectedParent === nextParent
        ? "all"
        : nextParent;
    setSelectedParent(resolvedParent);

    if (
      resolvedParent === LEGACY_PARENT_KEY ||
      resolvedParent === UNSCHEDULED_PARENT_KEY
    ) {
      setSelectedClient("all");
      setSelectedClientVersion("all");
      return;
    }

    const matchingGroups = groups.filter((group) =>
      matchesParentFilter(group, resolvedParent),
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
    const resolvedClient =
      nextClient !== "all" && selectedClient === nextClient
        ? "all"
        : nextClient;
    setSelectedClient(resolvedClient);

    if (
      resolvedClient !== "all" &&
      (selectedParent === LEGACY_PARENT_KEY ||
        selectedParent === UNSCHEDULED_PARENT_KEY)
    ) {
      setSelectedParent("all");
    }

    if (selectedClientVersion !== "all" && resolvedClient !== "all") {
      const matchesClient = groups.some((group) =>
        group.clients.some(
          (client) =>
            client.name === resolvedClient &&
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
    const resolvedKey =
      nextVersionKey !== "all" && selectedClientVersion === nextVersionKey
        ? "all"
        : nextVersionKey;
    setSelectedClientVersion(resolvedKey);

    if (
      resolvedKey !== "all" &&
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

      <div className="mb-8 space-y-5 border-b border-white/10 pb-6">
        {/* Parent version toggles + list/grid view switcher */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 flex-wrap items-end gap-x-6 gap-y-4">
            <fieldset className="m-0 min-w-0 border-0 p-0">
              <legend className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
                {t("protocolVersion")}
              </legend>
              <div className="flex flex-wrap gap-2">
                <FilterPillButton
                  active={selectedParent === "all"}
                  onClick={() => handleSelectParent("all")}
                >
                  {t("allReleases")}
                </FilterPillButton>
                {protocolGroups.map((option) => (
                  <FilterPillButton
                    key={option.key}
                    active={selectedParent === option.key}
                    onClick={() => handleSelectParent(option.key)}
                  >
                    {option.name}
                  </FilterPillButton>
                ))}
              </div>
            </fieldset>

            {(hasLegacy || hasUnscheduled) && (
              <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
                  {t("otherReleases")}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {hasLegacy && (
                    <FilterPillButton
                      active={selectedParent === LEGACY_PARENT_KEY}
                      onClick={() => handleSelectParent(LEGACY_PARENT_KEY)}
                    >
                      {t("legacyClientReleases")}
                    </FilterPillButton>
                  )}
                  {hasUnscheduled && (
                    <FilterPillButton
                      active={selectedParent === UNSCHEDULED_PARENT_KEY}
                      onClick={() => handleSelectParent(UNSCHEDULED_PARENT_KEY)}
                    >
                      {t("unscheduledReleases")}
                    </FilterPillButton>
                  )}
                </div>
              </fieldset>
            )}
          </div>

          <div className="hidden flex-shrink-0 gap-0.5 rounded-lg border border-white/10 p-[3px] md:inline-flex">
            <button
              type="button"
              aria-pressed={view === "table"}
              onClick={() => setView("table")}
              className={cn(
                "cursor-pointer rounded-md px-4 py-1.5 text-[13.5px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]",
                view === "table" ? "bg-white text-black" : "text-white/70",
              )}
            >
              {t("viewList")}
            </button>
            <button
              type="button"
              aria-pressed={view === "cards"}
              onClick={() => setView("cards")}
              className={cn(
                "cursor-pointer rounded-md px-4 py-1.5 text-[13.5px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]",
                view === "cards" ? "bg-white text-black" : "text-white/70",
              )}
            >
              {t("viewGrid")}
            </button>
          </div>
        </div>

        {/* Child version filters/toggles (validator clients, client versions, upgrade stage) */}
        {(clientNames.length > 0 ||
          clientVersions.length > 0 ||
          availableStages.length > 0) && (
          <div className="flex flex-wrap items-end gap-x-6 gap-y-4 pt-1">
            {clientNames.length > 0 && (
              <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
                  {t("validatorClient")}
                </legend>
                <div className="flex flex-wrap gap-2">
                  <FilterPillButton
                    size="sm"
                    active={selectedClient === "all"}
                    onClick={() => handleSelectClient("all")}
                  >
                    {t("allClients")}
                  </FilterPillButton>
                  {clientNames.map((clientName) => (
                    <FilterPillButton
                      key={clientName}
                      size="sm"
                      active={selectedClient === clientName}
                      onClick={() => handleSelectClient(clientName)}
                    >
                      {clientName}
                    </FilterPillButton>
                  ))}
                </div>
              </fieldset>
            )}

            {clientVersions.length > 0 && (
              <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
                  {t("clientVersion")}
                </legend>
                <div className="flex flex-wrap gap-2">
                  <FilterPillButton
                    size="sm"
                    active={selectedClientVersion === "all"}
                    onClick={() => handleSelectClientVersion("all")}
                  >
                    {t("allClientVersions")}
                  </FilterPillButton>
                  {clientVersions.map((option) => (
                    <FilterPillButton
                      key={option.key}
                      size="sm"
                      active={selectedClientVersion === option.key}
                      onClick={() => handleSelectClientVersion(option.key)}
                    >
                      {option.label}
                    </FilterPillButton>
                  ))}
                </div>
              </fieldset>
            )}

            {availableStages.length > 0 && (
              <div className="flex min-w-0 flex-col">
                <label
                  htmlFor="upgrades-stage-filter"
                  className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50"
                >
                  {t("upgradeStage")}
                </label>
                <div className="relative">
                  <select
                    id="upgrades-stage-filter"
                    value={selectedStage}
                    onChange={(event) => {
                      const value = event.target.value;
                      setSelectedStage(isUpgradeStage(value) ? value : "all");
                    }}
                    className="w-full cursor-pointer appearance-none rounded-lg border border-white/15 bg-black py-1.5 ps-3 pe-9 text-[13px] font-medium text-white transition-colors hover:border-white/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]"
                  >
                    <option value="all">{t("allStages")}</option>
                    {availableStages.map((stage) => (
                      <option key={stage} value={stage}>
                        {tStage(stage)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-white/70"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-white/60">
            <span>
              {t("filterSummary", {
                shown: visibleGroups.length,
                total: groups.length,
              })}
            </span>
            <button
              type="button"
              onClick={resetAllFilters}
              className="cursor-pointer rounded-md border border-white/15 px-3 py-1 text-xs font-medium text-white/80 transition-colors hover:border-[#14F195] hover:text-[#14F195] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]"
            >
              {t("resetFilters")}
            </button>
          </div>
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
          {/* Mobile always gets Grid — the table's horizontal scroll doesn't work well at that width. */}
          <div className="md:hidden">
            <CardsView
              groups={activeGroups}
              selectedParent={selectedParent}
              selectedClient={selectedClient}
              selectedClientVersion={selectedClientVersion}
              expandCompleted={expandCompleted}
            />
            {completedGroups.length > 0 && (
              <CompletedSection
                expandCompleted={expandCompleted}
                onToggleExpand={() => setExpandCompleted((prev) => !prev)}
              >
                <CardsView
                  groups={completedGroups}
                  selectedParent={selectedParent}
                  selectedClient={selectedClient}
                  selectedClientVersion={selectedClientVersion}
                  expandCompleted={expandCompleted}
                />
              </CompletedSection>
            )}
          </div>
          <div className="hidden md:block">
            {view === "table" ? (
              <TableView
                groups={activeGroups}
                selectedParent={selectedParent}
                selectedClient={selectedClient}
                selectedClientVersion={selectedClientVersion}
                expandCompleted={expandCompleted}
              />
            ) : (
              <CardsView
                groups={activeGroups}
                selectedParent={selectedParent}
                selectedClient={selectedClient}
                selectedClientVersion={selectedClientVersion}
                expandCompleted={expandCompleted}
              />
            )}
            {completedGroups.length > 0 && (
              <CompletedSection
                expandCompleted={expandCompleted}
                onToggleExpand={() => setExpandCompleted((prev) => !prev)}
              >
                {view === "table" ? (
                  <TableView
                    groups={completedGroups}
                    selectedParent={selectedParent}
                    selectedClient={selectedClient}
                    selectedClientVersion={selectedClientVersion}
                    expandCompleted={expandCompleted}
                  />
                ) : (
                  <CardsView
                    groups={completedGroups}
                    selectedParent={selectedParent}
                    selectedClient={selectedClient}
                    selectedClientVersion={selectedClientVersion}
                    expandCompleted={expandCompleted}
                  />
                )}
              </CompletedSection>
            )}
          </div>
        </>
      )}
    </div>
  );
}
