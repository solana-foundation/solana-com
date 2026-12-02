import { describe, expect, it } from "vitest";
import {
  deriveFilterOptions,
  filterReleaseGroups,
  LEGACY_PARENT_KEY,
  toClientVersionKey,
  UNSCHEDULED_PARENT_KEY,
} from "@/lib/upgrades/filter-groups";
import type {
  ReleaseGroup,
  UpgradeListItem,
} from "@/lib/upgrades/group-by-release";

function upgrade(overrides: Partial<UpgradeListItem>): UpgradeListItem {
  return {
    slug: "u",
    title: "Upgrade",
    description: "",
    subtitle: "",
    publishedAt: null,
    stage: "in_development",
    metrics: [],
    release: null,
    order: null,
    ...overrides,
  };
}

function group(overrides: Partial<ReleaseGroup>): ReleaseGroup {
  return {
    key: "r",
    name: "Release",
    kind: "protocol",
    status: "planned",
    expectedDate: null,
    overview: null,
    clients: [],
    upgrades: [],
    ...overrides,
  };
}

const sampleGroups: ReleaseGroup[] = [
  group({
    key: "solana-2-0",
    name: "Solana 2.0",
    kind: "protocol",
    status: "planned",
    clients: [
      { name: "Agave", version: "v4.5", url: "https://example.com/4-5" },
      { name: "Firedancer", version: "", url: null },
    ],
    upgrades: [upgrade({ slug: "v1-limits", stage: "in_development" })],
  }),
  group({
    key: "solana-1-0",
    name: "Solana 1.0",
    kind: "protocol",
    status: "shipped",
    clients: [
      { name: "Agave", version: "v4.4.1", url: "https://example.com/4-4-1" },
      {
        name: "Firedancer",
        version: "v26.10.8",
        url: "https://example.com/fd",
      },
    ],
    upgrades: [upgrade({ slug: "sbpfv3", stage: "pending_activation" })],
  }),
  group({
    key: "agave-4-2",
    name: "Agave 4.2",
    kind: "client",
    status: "shipped",
    overview: upgrade({ slug: "agave-4-2-overview", stage: "live" }),
    upgrades: [
      upgrade({ slug: "reduced-rent", stage: "partially_active" }),
      upgrade({ slug: "slot-times", stage: "live" }),
    ],
  }),
  group({
    key: "agave-4-1",
    name: "Agave 4.1",
    kind: "client",
    status: "shipped",
    upgrades: [upgrade({ slug: "p-token", stage: "live" })],
  }),
  group({
    key: "unscheduled",
    name: "Unscheduled",
    kind: null,
    status: null,
    upgrades: [upgrade({ slug: "nonce", stage: "in_development" })],
  }),
];

describe("deriveFilterOptions", () => {
  it("derives parent protocol groups, legacy/unscheduled flags, clients, and known child versions", () => {
    const options = deriveFilterOptions(sampleGroups, "all", "all");

    expect(options.protocolGroups.map((g) => g.key)).toEqual([
      "solana-2-0",
      "solana-1-0",
    ]);
    expect(options.hasLegacy).toBe(true);
    expect(options.hasUnscheduled).toBe(true);
    expect(options.clientNames).toEqual(["Agave", "Firedancer"]);
    expect(options.clientVersions.map((v) => v.label)).toEqual([
      "Agave v4.5",
      "Agave v4.4.1",
      "Firedancer v26.10.8",
    ]);
    expect(options.availableStages).toEqual([
      "in_development",
      "pending_activation",
      "partially_active",
      "live",
    ]);
  });

  it("scopes child client versions to the selected parent and selected client", () => {
    const solana1Options = deriveFilterOptions(
      sampleGroups,
      "solana-1-0",
      "all",
    );
    expect(solana1Options.clientVersions.map((v) => v.label)).toEqual([
      "Agave v4.4.1",
      "Firedancer v26.10.8",
    ]);

    const agaveOnly = deriveFilterOptions(sampleGroups, "all", "Agave");
    expect(agaveOnly.clientVersions.map((v) => v.label)).toEqual([
      "Agave v4.5",
      "Agave v4.4.1",
    ]);

    const solana2Firedancer = deriveFilterOptions(
      sampleGroups,
      "solana-2-0",
      "Firedancer",
    );
    expect(solana2Firedancer.clientVersions).toEqual([]);
  });
});

describe("filterReleaseGroups", () => {
  it("filters by parent scope including legacy client releases and unscheduled", () => {
    const legacy = filterReleaseGroups(sampleGroups, {
      selectedParent: LEGACY_PARENT_KEY,
      selectedClient: "all",
      selectedClientVersion: "all",
      selectedStage: "all",
    });
    expect(legacy.map((g) => g.key)).toEqual(["agave-4-2", "agave-4-1"]);

    const unscheduled = filterReleaseGroups(sampleGroups, {
      selectedParent: UNSCHEDULED_PARENT_KEY,
      selectedClient: "all",
      selectedClientVersion: "all",
      selectedStage: "all",
    });
    expect(unscheduled.map((g) => g.key)).toEqual(["unscheduled"]);
  });

  it("filters by child client without treating blank TBA versions as specific versions", () => {
    const byFiredancer = filterReleaseGroups(sampleGroups, {
      selectedParent: "all",
      selectedClient: "Firedancer",
      selectedClientVersion: "all",
      selectedStage: "all",
    });
    expect(byFiredancer.map((g) => g.key)).toEqual([
      "solana-2-0",
      "solana-1-0",
    ]);

    const byFiredancerVersion = filterReleaseGroups(sampleGroups, {
      selectedParent: "all",
      selectedClient: "all",
      selectedClientVersion: toClientVersionKey("Firedancer", "v26.10.8"),
      selectedStage: "all",
    });
    expect(byFiredancerVersion.map((g) => g.key)).toEqual(["solana-1-0"]);
  });

  it("filters upgrades by stage while preserving underlying release completion status", () => {
    const liveOnly = filterReleaseGroups(sampleGroups, {
      selectedParent: "all",
      selectedClient: "all",
      selectedClientVersion: "all",
      selectedStage: "live",
    });

    const agave42 = liveOnly.find((g) => g.key === "agave-4-2");
    const agave41 = liveOnly.find((g) => g.key === "agave-4-1");
    expect(agave42?.upgrades.map((u) => u.slug)).toEqual(["slot-times"]);
    expect(agave42?.isCompleted).toBe(false);
    expect(agave41?.isCompleted).toBe(true);
  });
});
