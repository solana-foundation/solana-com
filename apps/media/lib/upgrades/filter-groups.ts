import type {
  ReleaseGroup,
  UpgradeStage,
} from "@/lib/upgrades/group-by-release";
import { isReleaseFullyLive } from "@/lib/upgrades/group-by-release";

const STAGE_ORDER: UpgradeStage[] = [
  "planned",
  "in_development",
  "pending_activation",
  "partially_active",
  "live",
];

export type FilteredReleaseGroup = ReleaseGroup & {
  /** Preserves completion status of the underlying release before stage filtering. */
  isCompleted: boolean;
};

export function orderGroupsForDisplay(groups: ReleaseGroup[]): ReleaseGroup[] {
  return [
    ...groups.filter((group) => group.kind === "protocol"),
    ...groups.filter((group) => group.kind === "client"),
    ...groups.filter((group) => group.kind === null),
  ];
}

/** Stages that at least one listed upgrade is in, in rollout order. */
export function deriveAvailableStages(groups: ReleaseGroup[]): UpgradeStage[] {
  const present = new Set<UpgradeStage>();
  for (const group of groups) {
    if (group.overview) {
      present.add(group.overview.stage);
    }
    for (const upgrade of group.upgrades) {
      present.add(upgrade.stage);
    }
  }
  return STAGE_ORDER.filter((stage) => present.has(stage));
}

/**
 * Orders release groups for display and, when a stage is selected, keeps only
 * the upgrades in that stage. Groups left with nothing to show are dropped.
 */
export function filterReleaseGroups(
  groups: ReleaseGroup[],
  selectedStage: UpgradeStage | "all",
): FilteredReleaseGroup[] {
  return orderGroupsForDisplay(groups)
    .map((group): FilteredReleaseGroup | null => {
      const isCompleted = isReleaseFullyLive(group);

      if (selectedStage === "all") {
        return { ...group, isCompleted };
      }

      const overview =
        group.overview?.stage === selectedStage ? group.overview : null;
      const upgrades = group.upgrades.filter(
        (upgrade) => upgrade.stage === selectedStage,
      );

      if (!overview && upgrades.length === 0) {
        return null;
      }

      return { ...group, overview, upgrades, isCompleted };
    })
    .filter((group): group is FilteredReleaseGroup => group !== null);
}
