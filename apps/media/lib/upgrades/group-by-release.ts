export type UpgradeStage =
  | "planned"
  | "in_development"
  | "pending_activation"
  | "partially_active"
  | "live";

export type UpgradeMetric = {
  value: string;
  label: string;
};

/** A proposal behind an upgrade, listed behind a disclosure on /upgrades. */
export type UpgradeSimd = {
  /** Zero-padded, e.g. "SIMD-0326". */
  number: string;
  title: string;
  url: string | null;
};

/** A SIMD in a version's full list, with the article that covers it, if any. */
export type ReleaseSimd = UpgradeSimd & {
  guide: { slug: string; title: string } | null;
};

/** One protocol version's share of an upgrade that rolls out across several. */
export type UpgradePhase = {
  release: string;
  stage: UpgradeStage;
  subtitle: string;
  /** The number shown in this phase's row. Null shows none. */
  metric: UpgradeMetric | null;
};

export type UpgradeListItem = {
  slug: string;
  title: string;
  description: string;
  subtitle: string;
  publishedAt: string | null;
  stage: UpgradeStage;
  metrics: UpgradeMetric[];
  release: string | null;
  order: number | null;
  phases: UpgradePhase[];
  simds: UpgradeSimd[];
};

/**
 * `protocol` is a Solana protocol version (Solana 1.0, 2.0, ...): a set of
 * feature activations that every client supports. `client` is one of the
 * Agave releases that predate protocol versioning.
 */
export type ReleaseKind = "protocol" | "client";

/** A client release that supports a protocol version. */
export type SupportedClient = {
  name: string;
  /** Empty while the supporting release is not yet known. */
  version: string;
  url: string | null;
};

export type ReleaseInput = {
  slug: string;
  name: string;
  kind: ReleaseKind;
  status: "planned" | "shipped";
  expectedDate: string | null;
  overview: string | null;
  clients: SupportedClient[];
  /** Scope still undecided: the listing dims the version. */
  tentative: boolean;
  /** SIMDs in this version that no upgrade article covers. */
  simds: UpgradeSimd[];
};

export type ReleaseGroup = {
  key: string;
  name: string;
  kind: ReleaseKind | null;
  status: "planned" | "shipped" | null;
  expectedDate: string | null;
  overview: UpgradeListItem | null;
  clients: SupportedClient[];
  tentative: boolean;
  upgrades: UpgradeListItem[];
  /** Every SIMD in the version: its articles' and its own, by number. */
  simds: ReleaseSimd[];
};

const UNSCHEDULED_KEY = "unscheduled";

function simdNumber(simd: UpgradeSimd): number {
  return Number(simd.number.replace(/\D/g, "")) || 0;
}

/**
 * The version's full SIMD list. A SIMD that an article covers links to that
 * article; one listed both on an article and on the version keeps the
 * article. Sorted by number.
 */
function collectReleaseSimds(
  upgrades: UpgradeListItem[],
  own: UpgradeSimd[],
): ReleaseSimd[] {
  const byNumber = new Map<string, ReleaseSimd>();
  for (const upgrade of upgrades) {
    for (const simd of upgrade.simds) {
      if (!byNumber.has(simd.number)) {
        byNumber.set(simd.number, {
          ...simd,
          guide: { slug: upgrade.slug, title: upgrade.title },
        });
      }
    }
  }
  for (const simd of own) {
    if (!byNumber.has(simd.number)) {
      byNumber.set(simd.number, { ...simd, guide: null });
    }
  }

  return [...byNumber.values()].sort((a, b) => simdNumber(a) - simdNumber(b));
}

function dateValue(value: string | null): number {
  return value ? new Date(value).getTime() : 0;
}

function compareUpgradeOrder(a: UpgradeListItem, b: UpgradeListItem): number {
  if (a.order !== null && b.order !== null) {
    return a.order - b.order;
  }
  if (a.order !== null) {
    return -1;
  }
  if (b.order !== null) {
    return 1;
  }

  return dateValue(b.publishedAt) - dateValue(a.publishedAt);
}

/**
 * An upgrade with phases is listed once per phase, under that phase's version
 * with its own stage and subtitle, so a finished version can collapse while
 * the remaining work stays visible where it ships. Every row links to the
 * same article. The upgrade's metrics describe the whole rollout, so a row
 * shows only its own phase metric, if it has one.
 */
function toListingRows(upgrade: UpgradeListItem): UpgradeListItem[] {
  if (upgrade.phases.length === 0) {
    return [upgrade];
  }

  return upgrade.phases.map((phase) => ({
    ...upgrade,
    metrics: phase.metric ? [phase.metric] : [],
    release: phase.release,
    stage: phase.stage,
    subtitle: phase.subtitle || upgrade.subtitle,
  }));
}

/**
 * Versions run soonest first, so the next changes to land lead the list, and
 * Unscheduled follows them.
 */
export function groupUpgradesByRelease(
  upgrades: UpgradeListItem[],
  releases: ReleaseInput[],
): ReleaseGroup[] {
  const rows = upgrades.flatMap(toListingRows);
  const upgradeBySlug = new Map(
    upgrades.map((upgrade) => [upgrade.slug, upgrade] as const),
  );
  const releaseSlugs = new Set(releases.map((release) => release.slug));

  const overviewSlugs = new Set(
    releases
      .map((release) => release.overview)
      .filter((slug): slug is string => Boolean(slug)),
  );

  const groups: ReleaseGroup[] = releases.map((release) => {
    const overview = release.overview
      ? (upgradeBySlug.get(release.overview) ?? null)
      : null;

    const groupUpgrades = rows
      .filter(
        (upgrade) =>
          upgrade.release === release.slug && !overviewSlugs.has(upgrade.slug),
      )
      .sort(compareUpgradeOrder);

    return {
      key: release.slug,
      name: release.name,
      kind: release.kind,
      status: release.status,
      expectedDate: release.expectedDate,
      overview,
      clients: release.clients,
      tentative: release.tentative,
      upgrades: groupUpgrades,
      simds: collectReleaseSimds(
        overview ? [overview, ...groupUpgrades] : groupUpgrades,
        release.simds,
      ),
    };
  });
  const unscheduledUpgrades = rows
    .filter(
      (upgrade) =>
        !overviewSlugs.has(upgrade.slug) &&
        (!upgrade.release || !releaseSlugs.has(upgrade.release)),
    )
    .sort(compareUpgradeOrder);

  if (unscheduledUpgrades.length > 0) {
    groups.push({
      key: UNSCHEDULED_KEY,
      name: "Unscheduled",
      kind: null,
      status: null,
      expectedDate: null,
      overview: null,
      clients: [],
      tentative: false,
      upgrades: unscheduledUpgrades,
      simds: [],
    });
  }

  const nonEmptyGroups = groups.filter(
    (group) =>
      group.overview !== null ||
      group.upgrades.length > 0 ||
      group.clients.length > 0 ||
      group.simds.length > 0,
  );

  const datedGroups = nonEmptyGroups
    .filter((group) => group.status !== null)
    .sort((a, b) => dateValue(a.expectedDate) - dateValue(b.expectedDate));

  const unscheduledGroup = nonEmptyGroups.filter(
    (group) => group.status === null,
  );

  return [...datedGroups, ...unscheduledGroup];
}

/**
 * A shipped release whose every upgrade is live on mainnet has nothing left
 * to track. The listing collapses these so the page does not grow without
 * bound as releases accumulate.
 */
export function isReleaseFullyLive(group: ReleaseGroup): boolean {
  if (group.status !== "shipped") {
    return false;
  }
  const items = group.overview
    ? [group.overview, ...group.upgrades]
    : group.upgrades;
  return items.length > 0 && items.every((item) => item.stage === "live");
}
