"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@workspace/i18n/routing";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { cn } from "@/lib/utils";
import { STAGE_BADGE_CLASSES } from "@/lib/upgrades/stage";
import { SupportedClients } from "@/components/upgrades/supported-clients";
import {
  isReleaseFullyLive,
  type ReleaseGroup,
  type UpgradeListItem,
} from "@/lib/upgrades/group-by-release";

type View = "table" | "cards";

interface UpgradesClientPageProps {
  groups: ReleaseGroup[];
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

function StageBadge({ stage }: { stage: UpgradeListItem["stage"] }) {
  const t = useTranslations("upgrades.stage");

  return (
    <span
      className={cn(
        "whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium",
        STAGE_BADGE_CLASSES[stage],
      )}
    >
      {t(stage)}
    </span>
  );
}

function UpgradeCard({ upgrade }: { upgrade: UpgradeListItem }) {
  const t = useTranslations("upgrades.listing");

  return (
    <Link
      href={`/upgrades/${upgrade.slug}`}
      className="group flex min-h-[320px] flex-col justify-between border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-white/25 hover:bg-white/[0.06] md:p-7"
    >
      <div>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <StageBadge stage={upgrade.stage} />
        </div>
        <h3 className="text-2xl font-semibold tracking-[-0.48px] md:text-3xl">
          {upgrade.title}
        </h3>
        {(upgrade.subtitle || upgrade.description) && (
          <p className="mt-4 line-clamp-3 text-base leading-7 text-[#ABABBA]">
            {upgrade.subtitle || upgrade.description}
          </p>
        )}
        {upgrade.metrics.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {upgrade.metrics.slice(0, 2).map((metric) => (
              <div
                key={`${upgrade.slug}-${metric.value}-${metric.label}`}
                className="border border-white/10 bg-black/30 p-4"
              >
                <div className="text-2xl font-semibold text-white">
                  {metric.value}
                </div>
                <div className="mt-1 text-xs leading-5 text-white/55">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="mt-8 flex items-center justify-end gap-4 border-t border-white/10 pt-5">
        <span className="inline-flex items-center gap-2 text-sm font-medium text-white">
          {t("viewDetails")}
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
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
  children,
}: {
  group: ReleaseGroup;
  forceOpen: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("upgrades.listing");

  if (!isReleaseFullyLive(group)) {
    return (
      <section className="mb-12 last:mb-0">
        <ReleaseHeader group={group} className="mb-4" />
        <ReleaseContents group={group}>{children}</ReleaseContents>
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
        <ReleaseContents group={group}>{children}</ReleaseContents>
      </div>
    </details>
  );
}

function ReleaseContents({
  group,
  children,
}: {
  group: ReleaseGroup;
  children: React.ReactNode;
}) {
  const t = useTranslations("upgrades.listing");

  return (
    <>
      <VersionOverview group={group} />
      {group.kind === "protocol" && (
        <section className="mb-6 border border-white/10 p-5 md:p-6">
          <SupportedClients clients={group.clients} />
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
  selectedRelease,
}: {
  groups: ReleaseGroup[];
  selectedRelease: string;
}) {
  const t = useTranslations("upgrades.listing");

  return (
    <>
      {groups.map((group) => (
        <ReleaseSection
          key={group.key}
          group={group}
          forceOpen={selectedRelease === group.key}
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
  selectedRelease,
}: {
  groups: ReleaseGroup[];
  selectedRelease: string;
}) {
  return (
    <>
      {groups.map((group) => (
        <ReleaseSection
          key={group.key}
          group={group}
          forceOpen={selectedRelease === group.key}
        >
          {group.upgrades.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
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

function CompletedSection({ children }: { children: React.ReactNode }) {
  const t = useTranslations("upgrades.listing");

  return (
    <section className="mt-12">
      <h2 className="m-0 mb-4 text-[22px] font-semibold tracking-[-0.3px]">
        {t("completed")}
      </h2>
      {children}
    </section>
  );
}

export default function UpgradesClientPage({
  groups,
}: UpgradesClientPageProps) {
  const t = useTranslations("upgrades.listing");
  const [view, setView] = useState<View>("table");
  const [selectedRelease, setSelectedRelease] = useState("all");

  const protocolGroups = groups.filter((group) => group.kind === "protocol");
  const visibleGroups =
    selectedRelease === "all"
      ? [
          ...protocolGroups,
          ...groups.filter((group) => group.kind !== "protocol"),
        ]
      : protocolGroups.filter((group) => group.key === selectedRelease);

  // Releases with nothing left to track sit in their own section at the very
  // end, after Unscheduled, so current and upcoming work stays at the top.
  const activeGroups = visibleGroups.filter(
    (group) => !isReleaseFullyLive(group),
  );
  const completedGroups = visibleGroups.filter(isReleaseFullyLive);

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
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
            {t("protocolVersion")}
          </legend>
          <div className="flex flex-wrap gap-2">
            {[{ key: "all", name: t("allReleases") }, ...protocolGroups].map(
              (option) => (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={selectedRelease === option.key}
                  onClick={() => setSelectedRelease(option.key)}
                  className={cn(
                    "rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]",
                    selectedRelease === option.key
                      ? "border-[#14F195] bg-[#14F195] text-black"
                      : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/40 hover:text-white",
                  )}
                >
                  {option.name}
                </button>
              ),
            )}
          </div>
        </fieldset>
        <div className="hidden flex-shrink-0 gap-0.5 rounded-lg border border-white/10 p-[3px] md:inline-flex">
          <button
            type="button"
            aria-pressed={view === "table"}
            onClick={() => setView("table")}
            className={cn(
              "rounded-md px-4 py-1.5 text-[13.5px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]",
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
              "rounded-md px-4 py-1.5 text-[13.5px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]",
              view === "cards" ? "bg-white text-black" : "text-white/70",
            )}
          >
            {t("viewGrid")}
          </button>
        </div>
      </div>

      {/* Mobile always gets Grid — the table's horizontal scroll doesn't work well at that width. */}
      <div className="md:hidden">
        <CardsView groups={activeGroups} selectedRelease={selectedRelease} />
        {completedGroups.length > 0 && (
          <CompletedSection>
            <CardsView
              groups={completedGroups}
              selectedRelease={selectedRelease}
            />
          </CompletedSection>
        )}
      </div>
      <div className="hidden md:block">
        {view === "table" ? (
          <TableView groups={activeGroups} selectedRelease={selectedRelease} />
        ) : (
          <CardsView groups={activeGroups} selectedRelease={selectedRelease} />
        )}
        {completedGroups.length > 0 && (
          <CompletedSection>
            {view === "table" ? (
              <TableView
                groups={completedGroups}
                selectedRelease={selectedRelease}
              />
            ) : (
              <CardsView
                groups={completedGroups}
                selectedRelease={selectedRelease}
              />
            )}
          </CompletedSection>
        )}
      </div>
    </div>
  );
}
