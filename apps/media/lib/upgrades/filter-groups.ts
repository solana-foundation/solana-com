import type {
  ReleaseGroup,
  UpgradeStage,
} from "@/lib/upgrades/group-by-release";
import { isReleaseFullyLive } from "@/lib/upgrades/group-by-release";

export const LEGACY_PARENT_KEY = "kind:client";
export const UNSCHEDULED_PARENT_KEY = "kind:unscheduled";

const STAGE_ORDER: UpgradeStage[] = [
  "planned",
  "in_development",
  "pending_activation",
  "partially_active",
  "live",
];

export type ClientVersionOption = {
  key: string;
  name: string;
  version: string;
  label: string;
};

export type UpgradesFilterState = {
  selectedParent: string;
  selectedClient: string;
  selectedClientVersion: string;
  selectedStage: UpgradeStage | "all";
};

export type FilteredReleaseGroup = ReleaseGroup & {
  /** Preserves completion status of the underlying release before stage filtering. */
  isCompleted: boolean;
};

export function toClientVersionKey(name: string, version: string): string {
  return `${name}::${version}`;
}

export function orderGroupsForDisplay(groups: ReleaseGroup[]): ReleaseGroup[] {
  return [
    ...groups.filter((group) => group.kind === "protocol"),
    ...groups.filter((group) => group.kind === "client"),
    ...groups.filter((group) => group.kind === null),
  ];
}

export function matchesParentFilter(
  group: ReleaseGroup,
  selectedParent: string,
): boolean {
  if (selectedParent === "all") {
    return true;
  }
  if (selectedParent === LEGACY_PARENT_KEY) {
    return group.kind === "client";
  }
  if (selectedParent === UNSCHEDULED_PARENT_KEY) {
    return group.kind === null;
  }
  return group.kind === "protocol" && group.key === selectedParent;
}

export function deriveFilterOptions(
  groups: ReleaseGroup[],
  selectedParent: string,
  selectedClient: string,
) {
  const ordered = orderGroupsForDisplay(groups);
  const protocolGroups = ordered.filter((group) => group.kind === "protocol");
  const hasLegacy = ordered.some((group) => group.kind === "client");
  const hasUnscheduled = ordered.some((group) => group.kind === null);

  const clientNames: string[] = [];
  const seenClients = new Set<string>();
  for (const group of ordered) {
    for (const client of group.clients) {
      if (!seenClients.has(client.name)) {
        seenClients.add(client.name);
        clientNames.push(client.name);
      }
    }
  }

  const parentScopedGroups = ordered.filter((group) =>
    matchesParentFilter(group, selectedParent),
  );

  const clientVersions: ClientVersionOption[] = [];
  const seenVersions = new Set<string>();
  for (const group of parentScopedGroups) {
    for (const client of group.clients) {
      if (!client.version) {
        continue;
      }
      if (selectedClient !== "all" && client.name !== selectedClient) {
        continue;
      }
      const key = toClientVersionKey(client.name, client.version);
      if (!seenVersions.has(key)) {
        seenVersions.add(key);
        clientVersions.push({
          key,
          name: client.name,
          version: client.version,
          label: `${client.name} ${client.version}`,
        });
      }
    }
  }

  const presentStages = new Set<UpgradeStage>();
  for (const group of ordered) {
    if (group.overview) {
      presentStages.add(group.overview.stage);
    }
    for (const upgrade of group.upgrades) {
      presentStages.add(upgrade.stage);
    }
  }
  const availableStages = STAGE_ORDER.filter((stage) =>
    presentStages.has(stage),
  );

  return {
    protocolGroups,
    hasLegacy,
    hasUnscheduled,
    clientNames,
    clientVersions,
    availableStages,
  };
}

export function filterReleaseGroups(
  groups: ReleaseGroup[],
  filters: UpgradesFilterState,
): FilteredReleaseGroup[] {
  const ordered = orderGroupsForDisplay(groups);

  return ordered
    .filter((group) => matchesParentFilter(group, filters.selectedParent))
    .filter((group) => {
      if (filters.selectedClient === "all") {
        return true;
      }
      return group.clients.some(
        (client) => client.name === filters.selectedClient,
      );
    })
    .filter((group) => {
      if (filters.selectedClientVersion === "all") {
        return true;
      }
      return group.clients.some(
        (client) =>
          Boolean(client.version) &&
          toClientVersionKey(client.name, client.version) ===
            filters.selectedClientVersion,
      );
    })
    .map((group): FilteredReleaseGroup | null => {
      const isCompleted = isReleaseFullyLive(group);

      if (filters.selectedStage === "all") {
        return { ...group, isCompleted };
      }

      const matchingOverview =
        group.overview && group.overview.stage === filters.selectedStage
          ? group.overview
          : null;
      const matchingUpgrades = group.upgrades.filter(
        (upgrade) => upgrade.stage === filters.selectedStage,
      );

      if (!matchingOverview && matchingUpgrades.length === 0) {
        return null;
      }

      return {
        ...group,
        overview: matchingOverview,
        upgrades: matchingUpgrades,
        isCompleted,
      };
    })
    .filter((group): group is FilteredReleaseGroup => group !== null);
}
