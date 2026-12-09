"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@workspace/i18n/routing";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { ChevronDown } from "@boxicons/react/ChevronDown";
import { cn } from "@/lib/utils";
import { STAGE_BADGE_CLASSES } from "@/lib/upgrades/stage";
import { SupportedClients } from "@/components/upgrades/supported-clients";
import type {
  ReleaseGroup,
  ReleaseSimd,
  UpgradeListItem,
  UpgradeSimd,
  UpgradeStage,
} from "@/lib/upgrades/group-by-release";
import {
  deriveAvailableStages,
  filterReleaseGroups,
  type FilteredReleaseGroup,
} from "@/lib/upgrades/filter-groups";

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
        "inline-block max-w-full rounded-full border px-2.5 py-0.5 text-xs font-medium",
        STAGE_BADGE_CLASSES[stage],
      )}
    >
      {t(stage)}
    </span>
  );
}

const SUMMARY_CLASSES =
  "inline-flex cursor-pointer list-none items-center gap-1 rounded text-xs font-medium text-white/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14F195] [&::-webkit-details-marker]:hidden";

/** A SIMD's number, linking to the proposal in a new tab when it has one. */
function SimdLink({ simd }: { simd: UpgradeSimd }) {
  const t = useTranslations("upgrades.listing");

  if (!simd.url) {
    return <span className="font-mono text-white/70">{simd.number}</span>;
  }

  return (
    <a
      href={simd.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group/simd inline-flex w-fit items-center gap-0.5 font-mono text-white/70 hover:text-white hover:underline"
    >
      {simd.number}
      <ArrowUpRight
        aria-hidden
        className="size-3 shrink-0 transition-transform group-hover/simd:-translate-y-0.5 group-hover/simd:translate-x-0.5"
      />
      <span className="sr-only">{t("opensInNewTab")}</span>
    </a>
  );
}

/**
 * The proposals behind one article, folded away so the row reads in plain
 * language. It sits above the row's full-size link so it stays clickable.
 */
function UpgradeSimds({ simds }: { simds: UpgradeSimd[] }) {
  const t = useTranslations("upgrades.listing");

  if (simds.length === 0) {
    return null;
  }

  return (
    <details className="group/simds relative z-10 mt-2 w-fit">
      <summary className={SUMMARY_CLASSES}>
        {t("includesSimds", { count: simds.length })}
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 transition-transform group-open/simds:rotate-180"
        />
      </summary>
      <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0 text-xs">
        {simds.map((simd) => (
          <li key={simd.number} className="flex flex-wrap gap-x-2">
            <SimdLink simd={simd} />
            <span className="text-[#ABABBA]">{simd.title}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/**
 * Every SIMD in the version, including the ones no article covers, at the
 * end of the version's frame.
 */
function ReleaseSimds({ name, simds }: { name: string; simds: ReleaseSimd[] }) {
  const t = useTranslations("upgrades.listing");

  if (simds.length === 0) {
    return null;
  }

  return (
    <details className="group/all border-t border-white/10 px-5 py-3">
      <summary className={SUMMARY_CLASSES}>
        {t("allSimds", { version: name, count: simds.length })}
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 transition-transform group-open/all:rotate-180"
        />
      </summary>
      <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0 text-xs">
        {simds.map(({ guide, ...simd }) => (
          <li
            key={simd.number}
            className="flex flex-wrap gap-x-2 md:grid md:grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,1fr)]"
          >
            <SimdLink simd={simd} />
            <span className="text-[#ABABBA]">{simd.title}</span>
            <span className="text-white/50">
              {guide &&
                t.rich("coveredIn", {
                  title: guide.title,
                  guide: (chunks) => (
                    <Link
                      href={`/upgrades/${guide.slug}`}
                      className="text-white/70 hover:text-white hover:underline"
                    >
                      {chunks}
                    </Link>
                  ),
                })}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function StageFilter({
  stages,
  selected,
  onSelect,
}: {
  stages: UpgradeStage[];
  selected: UpgradeStage | "all";
  onSelect: (stage: UpgradeStage | "all") => void;
}) {
  const t = useTranslations("upgrades.listing");
  const tStage = useTranslations("upgrades.stage");
  const options: (UpgradeStage | "all")[] = ["all", ...stages];

  return (
    <div
      role="group"
      aria-label={t("upgradeStage")}
      className="mb-6 flex flex-wrap gap-1.5"
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={selected === option}
          onClick={() => onSelect(option)}
          className={cn(
            "cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14F195]",
            selected === option
              ? "border-white bg-white text-black"
              : "border-white/15 text-white/60 hover:border-white/40 hover:text-white",
          )}
        >
          {option === "all" ? t("allStages") : tStage(option)}
        </button>
      ))}
    </div>
  );
}

/**
 * One line that identifies the version: name, release status, date, and the
 * client releases that support it.
 */
function ReleaseHeader({
  group,
  headingLevel,
  trailing,
}: {
  group: ReleaseGroup;
  headingLevel: "h2" | "h3" | "h4";
  trailing?: React.ReactNode;
}) {
  const t = useTranslations("upgrades.releaseStatus");
  const tListing = useTranslations("upgrades.listing");
  const dateLabel = useReleaseDateLabel(group);
  const Heading = headingLevel;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Heading className="m-0 text-lg font-semibold tracking-[-0.3px] md:text-xl">
        {group.status === null ? t("unscheduled") : group.name}
      </Heading>
      {group.status &&
        (group.tentative ? (
          <span className="rounded-full border border-dashed border-white/25 px-2 py-0.5 text-[11px] font-semibold text-white/60">
            {t("tentative")}
          </span>
        ) : (
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
              group.status === "planned"
                ? "border-[#14F195]/35 bg-[#14F195]/[0.08] text-[#14F195]"
                : "border-white/10 bg-white/[0.04] text-white/70",
            )}
          >
            {t(group.status)}
          </span>
        ))}
      {dateLabel && <span className="text-sm text-white/50">{dateLabel}</span>}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 md:ms-auto">
        {group.kind === "protocol" &&
          (group.clients.length > 0 ? (
            <SupportedClients clients={group.clients} compact />
          ) : (
            <span className="text-xs text-white/40">
              {tListing("clientsTba")}
            </span>
          ))}
        {trailing}
      </div>
    </div>
  );
}

function UpgradeRows({ group }: { group: ReleaseGroup }) {
  const t = useTranslations("upgrades.listing");
  const { overview } = group;

  return (
    <>
      {overview && (
        <p className="m-0 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-white/10 px-5 py-3 text-sm text-[#ABABBA]">
          <span>{overview.subtitle || overview.description}</span>
          <Link
            href={`/upgrades/${overview.slug}`}
            className="group inline-flex items-center gap-1 font-medium text-white hover:underline"
          >
            {t("readOverview")}
            <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </p>
      )}
      {group.upgrades.length === 0 ? (
        <p className="m-0 px-5 py-4 text-sm text-[#ABABBA]">
          {t("upgradesTba")}
        </p>
      ) : (
        <ul className="m-0 list-none divide-y divide-white/10 p-0">
          {group.upgrades.map((upgrade) => {
            const metric = upgrade.metrics[0];
            return (
              <li
                key={upgrade.slug}
                className="group relative grid gap-x-6 gap-y-2 px-5 py-4 transition-colors hover:bg-white/[0.04] md:grid-cols-[minmax(0,1fr)_minmax(0,13rem)_minmax(0,13rem)] md:items-start"
              >
                <div className="min-w-0">
                  <Link
                    href={`/upgrades/${upgrade.slug}`}
                    className="block w-fit text-[15px] font-semibold after:absolute after:inset-0 group-hover:underline"
                  >
                    {upgrade.title}
                  </Link>
                  {(upgrade.subtitle || upgrade.description) && (
                    <p className="m-0 mt-1 text-[13px] leading-5 text-[#ABABBA]">
                      {upgrade.subtitle || upgrade.description}
                    </p>
                  )}
                  <UpgradeSimds simds={upgrade.simds} />
                </div>
                <div className="flex items-baseline gap-2 text-sm max-md:empty:hidden md:block">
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
                </div>
                <div className="md:text-end">
                  <StageBadge stage={upgrade.stage} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <ReleaseSimds name={group.name} simds={group.simds} />
    </>
  );
}

const FRAME_CLASSES = "overflow-hidden rounded-xl border border-white/15";
const HEADER_CLASSES = "bg-white/[0.03] px-5 py-4";

/**
 * Every version sits in its own frame so its clients and upgrades read as one
 * unit. Shipped versions where everything is already live collapse to the
 * header row so the page stays short as versions pile up.
 */
function ReleaseCard({
  group,
  forceOpen,
  collapsedHeadingLevel = "h3",
}: {
  group: FilteredReleaseGroup;
  forceOpen: boolean;
  collapsedHeadingLevel?: "h3" | "h4";
}) {
  const t = useTranslations("upgrades.listing");

  if (!group.isCompleted) {
    return (
      <section
        className={cn(
          FRAME_CLASSES,
          group.tentative && "border-dashed border-white/20 opacity-60",
        )}
      >
        <div className={cn(HEADER_CLASSES, "border-b border-white/10")}>
          <ReleaseHeader group={group} headingLevel="h2" />
        </div>
        <UpgradeRows group={group} />
      </section>
    );
  }

  const count = group.upgrades.length + (group.overview ? 1 : 0);

  return (
    <details
      key={`${group.key}-${forceOpen}`}
      open={forceOpen}
      className={cn(FRAME_CLASSES, "group/release")}
    >
      <summary
        className={cn(
          HEADER_CLASSES,
          "cursor-pointer list-none hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14F195] group-open/release:border-b group-open/release:border-white/10 [&::-webkit-details-marker]:hidden",
        )}
      >
        <ReleaseHeader
          group={group}
          headingLevel={collapsedHeadingLevel}
          trailing={
            <span className="flex items-center gap-2 text-xs text-white/50">
              {t("collapsedLive", { count })}
              <ChevronDown
                aria-hidden="true"
                className="size-4 transition-transform group-open/release:rotate-180"
              />
            </span>
          }
        />
      </summary>
      <UpgradeRows group={group} />
    </details>
  );
}

/**
 * Agave client releases from before protocol versioning, bundled into one
 * frame so the pre-1.0 history stays out of the way of current versions.
 */
function SolanaBetaCard({
  groups,
  forceOpen,
}: {
  groups: FilteredReleaseGroup[];
  forceOpen: boolean;
}) {
  const t = useTranslations("upgrades.listing");

  return (
    <details
      key={`solana-beta-${forceOpen}`}
      open={forceOpen}
      className={cn(FRAME_CLASSES, "group/beta")}
    >
      <summary
        className={cn(
          HEADER_CLASSES,
          "cursor-pointer list-none hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14F195] group-open/beta:border-b group-open/beta:border-white/10 [&::-webkit-details-marker]:hidden",
        )}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="m-0 text-lg font-semibold tracking-[-0.3px] md:text-xl">
            {t("solanaBeta")}
          </h3>
          <span className="text-xs text-white/50">
            {t("solanaBetaDescription")}
          </span>
          <span className="flex items-center gap-2 text-xs text-white/50 md:ms-auto">
            {t("betaReleases", { count: groups.length })}
            <ChevronDown
              aria-hidden="true"
              className="size-4 transition-transform group-open/beta:rotate-180"
            />
          </span>
        </div>
      </summary>
      <div className="flex flex-col gap-3 p-3">
        {groups.map((group) => (
          <ReleaseCard
            key={group.key}
            group={group}
            forceOpen={forceOpen}
            collapsedHeadingLevel="h4"
          />
        ))}
      </div>
    </details>
  );
}

export default function UpgradesClientPage({
  groups,
}: UpgradesClientPageProps) {
  const t = useTranslations("upgrades.listing");
  const [selectedStage, setSelectedStage] = useState<UpgradeStage | "all">(
    "all",
  );

  if (groups.length === 0) {
    return (
      <div className="py-20 text-center text-lg tracking-[-0.18px] text-white/60">
        {t("empty")}
      </div>
    );
  }

  const availableStages = deriveAvailableStages(groups);
  const visibleGroups = filterReleaseGroups(groups, selectedStage);
  // Groups arrive soonest first. Releases with nothing left to track sit at
  // the very end, after Unscheduled, newest first, so current and upcoming
  // work stays at the top.
  const versionGroups = visibleGroups.filter(
    (group) => group.kind !== "client",
  );
  const betaGroups = visibleGroups
    .filter((group) => group.kind === "client")
    .reverse();
  const activeGroups = versionGroups.filter((group) => !group.isCompleted);
  const completedGroups = versionGroups
    .filter((group) => group.isCompleted)
    .reverse();
  // A stage filter is a request to see matching upgrades, so don't hide them
  // inside collapsed versions.
  const openCompleted = selectedStage !== "all";

  return (
    <div>
      {availableStages.length > 1 && (
        <StageFilter
          stages={availableStages}
          selected={selectedStage}
          onSelect={setSelectedStage}
        />
      )}

      <div className="flex flex-col gap-6">
        {activeGroups.map((group) => (
          <ReleaseCard key={group.key} group={group} forceOpen={false} />
        ))}
      </div>

      {(completedGroups.length > 0 || betaGroups.length > 0) && (
        <section className="mt-12">
          <h2 className="m-0 mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-white/50">
            {t("completed")}
          </h2>
          <div className="flex flex-col gap-3">
            {completedGroups.map((group) => (
              <ReleaseCard
                key={group.key}
                group={group}
                forceOpen={openCompleted}
              />
            ))}
            {betaGroups.length > 0 && (
              <SolanaBetaCard groups={betaGroups} forceOpen={openCompleted} />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
