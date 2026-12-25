import { describe, expect, it } from "vitest";
import {
  deriveAvailableStages,
  filterReleaseGroups,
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
    phases: [],
    simds: [],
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
    tentative: false,
    upgrades: [],
    simds: [],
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

describe("deriveAvailableStages", () => {
  it("lists only the stages present, in rollout order", () => {
    expect(deriveAvailableStages(sampleGroups)).toEqual([
      "in_development",
      "pending_activation",
      "partially_active",
      "live",
    ]);
  });
});

describe("filterReleaseGroups", () => {
  it("orders protocol versions before legacy client releases and unscheduled", () => {
    expect(filterReleaseGroups(sampleGroups, "all").map((g) => g.key)).toEqual([
      "solana-2-0",
      "solana-1-0",
      "agave-4-2",
      "agave-4-1",
      "unscheduled",
    ]);
  });

  it("filters upgrades by stage while preserving underlying release completion status", () => {
    const liveOnly = filterReleaseGroups(sampleGroups, "live");

    expect(liveOnly.map((g) => g.key)).toEqual(["agave-4-2", "agave-4-1"]);
    const agave42 = liveOnly.find((g) => g.key === "agave-4-2");
    const agave41 = liveOnly.find((g) => g.key === "agave-4-1");
    expect(agave42?.upgrades.map((u) => u.slug)).toEqual(["slot-times"]);
    expect(agave42?.isCompleted).toBe(false);
    expect(agave41?.isCompleted).toBe(true);
  });
});
