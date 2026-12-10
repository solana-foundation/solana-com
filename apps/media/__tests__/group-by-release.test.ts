import { describe, expect, it } from "vitest";
import {
  groupUpgradesByRelease,
  isReleaseFullyLive,
  type ReleaseGroup,
  type ReleaseInput,
  type UpgradeListItem,
} from "@/lib/upgrades/group-by-release";

function upgrade(overrides: Partial<UpgradeListItem>): UpgradeListItem {
  return {
    slug: "example",
    title: "Example",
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

function release(overrides: Partial<ReleaseInput>): ReleaseInput {
  return {
    slug: "example-release",
    name: "Example Release",
    kind: "protocol",
    status: "planned",
    expectedDate: null,
    overview: null,
    clients: [],
    tentative: false,
    simds: [],
    ...overrides,
  };
}

describe("groupUpgradesByRelease", () => {
  it("orders releases soonest first, whatever their status, then unscheduled last", () => {
    const releases: ReleaseInput[] = [
      release({
        slug: "shipped-old",
        name: "Shipped Old",
        status: "shipped",
        expectedDate: "2026-01-01",
      }),
      release({
        slug: "planned-far",
        name: "Planned Far",
        status: "planned",
        expectedDate: "2027-01-01",
      }),
      release({
        slug: "shipped-new",
        name: "Shipped New",
        status: "shipped",
        expectedDate: "2026-06-01",
      }),
      release({
        slug: "planned-near",
        name: "Planned Near",
        status: "planned",
        expectedDate: "2026-09-01",
      }),
    ];
    const upgrades: UpgradeListItem[] = [
      upgrade({ slug: "a", release: "shipped-old" }),
      upgrade({ slug: "b", release: "planned-far" }),
      upgrade({ slug: "c", release: "shipped-new" }),
      upgrade({ slug: "d", release: "planned-near" }),
      upgrade({ slug: "e", release: null }),
    ];

    const groups = groupUpgradesByRelease(upgrades, releases);

    expect(groups.map((group) => group.key)).toEqual([
      "shipped-old",
      "shipped-new",
      "planned-near",
      "planned-far",
      "unscheduled",
    ]);
  });

  it("lists an upgrade once per phase, each with the phase's release, stage, and subtitle", () => {
    const releases: ReleaseInput[] = [
      release({ slug: "old", status: "shipped", expectedDate: "2026-06-01" }),
      release({ slug: "next", status: "planned", expectedDate: "2026-12-01" }),
    ];
    const phased = upgrade({
      slug: "phased",
      subtitle: "The whole rollout",
      metrics: [{ value: "90%", label: "Whole rollout" }],
      release: "old",
      stage: "partially_active",
      phases: [
        {
          release: "old",
          stage: "live",
          subtitle: "Steps 1-2",
          metric: { value: "27%", label: "Steps 1-2" },
        },
        {
          release: "next",
          stage: "in_development",
          subtitle: "",
          metric: null,
        },
      ],
    });

    const groups = groupUpgradesByRelease([phased], releases);

    expect(groups.find((g) => g.key === "old")?.upgrades).toMatchObject([
      {
        slug: "phased",
        stage: "live",
        subtitle: "Steps 1-2",
        metrics: [{ value: "27%", label: "Steps 1-2" }],
      },
    ]);
    expect(groups.find((g) => g.key === "next")?.upgrades).toMatchObject([
      {
        slug: "phased",
        stage: "in_development",
        subtitle: "The whole rollout",
        metrics: [],
      },
    ]);
  });

  it("lets a release whose phase is live collapse even while a later phase is in flight", () => {
    const releases: ReleaseInput[] = [
      release({ slug: "old", status: "shipped", expectedDate: "2026-06-01" }),
      release({ slug: "next", status: "planned", expectedDate: "2026-12-01" }),
    ];
    const phased = upgrade({
      slug: "phased",
      release: "old",
      stage: "partially_active",
      phases: [
        { release: "old", stage: "live", subtitle: "", metric: null },
        {
          release: "next",
          stage: "in_development",
          subtitle: "",
          metric: null,
        },
      ],
    });

    const groups = groupUpgradesByRelease([phased], releases);

    expect(isReleaseFullyLive(groups.find((g) => g.key === "old")!)).toBe(true);
  });

  it("sorts within a group by order ascending, falling back to publishedAt descending", () => {
    const releases: ReleaseInput[] = [
      release({ slug: "r", status: "shipped", expectedDate: "2026-06-01" }),
    ];
    const upgrades: UpgradeListItem[] = [
      upgrade({
        slug: "no-order-newer",
        release: "r",
        order: null,
        publishedAt: "2026-05-01",
      }),
      upgrade({
        slug: "no-order-older",
        release: "r",
        order: null,
        publishedAt: "2026-01-01",
      }),
      upgrade({ slug: "second", release: "r", order: 2 }),
      upgrade({ slug: "first", release: "r", order: 1 }),
    ];

    const groups = groupUpgradesByRelease(upgrades, releases);

    expect(groups[0]!.upgrades.map((item) => item.slug)).toEqual([
      "first",
      "second",
      "no-order-newer",
      "no-order-older",
    ]);
  });

  it("excludes a release's overview upgrade from its regular list and returns it separately", () => {
    const releases: ReleaseInput[] = [
      release({
        slug: "r",
        status: "shipped",
        expectedDate: "2026-06-01",
        overview: "overview-article",
      }),
    ];
    const upgrades: UpgradeListItem[] = [
      upgrade({ slug: "overview-article", release: "r" }),
      upgrade({ slug: "regular-article", release: "r" }),
    ];

    const groups = groupUpgradesByRelease(upgrades, releases);

    expect(groups[0]!.overview?.slug).toBe("overview-article");
    expect(groups[0]!.upgrades.map((item) => item.slug)).toEqual([
      "regular-article",
    ]);
  });

  it("treats an upgrade referencing an unknown release as unscheduled", () => {
    const releases: ReleaseInput[] = [
      release({ slug: "r", status: "shipped", expectedDate: "2026-06-01" }),
    ];
    const upgrades: UpgradeListItem[] = [
      upgrade({ slug: "orphan", release: "does-not-exist" }),
    ];

    const groups = groupUpgradesByRelease(upgrades, releases);

    const unscheduled = groups.find((group) => group.key === "unscheduled");
    expect(unscheduled?.upgrades.map((item) => item.slug)).toEqual(["orphan"]);
  });

  it("drops a release group with no overview and no upgrades", () => {
    const releases: ReleaseInput[] = [
      release({ slug: "empty", status: "planned", expectedDate: "2026-06-01" }),
    ];

    const groups = groupUpgradesByRelease([], releases);

    expect(groups).toEqual([]);
  });

  it("excludes an upgrade from a release's list if it is any release's overview (cross-release mismatch)", () => {
    const releases: ReleaseInput[] = [
      release({
        slug: "a",
        name: "Release A",
        status: "shipped",
        expectedDate: "2026-06-01",
        overview: "x",
      }),
      release({
        slug: "b",
        name: "Release B",
        status: "shipped",
        expectedDate: "2026-07-01",
      }),
    ];
    const upgrades: UpgradeListItem[] = [
      upgrade({ slug: "x", release: "b" }),
      upgrade({ slug: "other", release: "b" }),
    ];

    const groups = groupUpgradesByRelease(upgrades, releases);

    const groupA = groups.find((g) => g.key === "a");
    const groupB = groups.find((g) => g.key === "b");

    expect(groupA?.overview?.slug).toBe("x");
    expect(groupB?.upgrades.map((item) => item.slug)).toEqual(["other"]);
  });

  it("drops a release entirely if its only assigned upgrade is actually another release's overview", () => {
    const releases: ReleaseInput[] = [
      release({
        slug: "a",
        name: "Release A",
        status: "shipped",
        expectedDate: "2026-06-01",
        overview: "x",
      }),
      release({
        slug: "b",
        name: "Release B",
        status: "shipped",
        expectedDate: "2026-07-01",
      }),
    ];
    const upgrades: UpgradeListItem[] = [upgrade({ slug: "x", release: "b" })];

    const groups = groupUpgradesByRelease(upgrades, releases);

    // "x" is claimed as release "a"'s overview but tagged with release "b" —
    // a content-authoring mistake (its release field should be "a"). Since it's
    // globally excluded from every release's regular list to avoid rendering
    // twice, and "b" has no other content, "b" disappears from the page
    // entirely rather than showing an empty section. This is the accepted
    // trade-off of the cross-release-mismatch fix above: catch the underlying
    // mistake with the release-overview-consistency content check instead of
    // trying to make the grouping logic paper over it.
    expect(groups.map((group) => group.key)).toEqual(["a"]);
    expect(groups.find((group) => group.key === "b")).toBeUndefined();
  });

  it("treats order: 0 as present (not falsy)", () => {
    const releases: ReleaseInput[] = [
      release({ slug: "r", status: "shipped", expectedDate: "2026-06-01" }),
    ];
    const upgrades: UpgradeListItem[] = [
      upgrade({ slug: "ordered-zero", release: "r", order: 0 }),
      upgrade({ slug: "ordered-one", release: "r", order: 1 }),
      upgrade({
        slug: "no-order",
        release: "r",
        order: null,
        publishedAt: "2026-05-01",
      }),
    ];

    const groups = groupUpgradesByRelease(upgrades, releases);

    expect(groups[0]!.upgrades.map((item) => item.slug)).toEqual([
      "ordered-zero",
      "ordered-one",
      "no-order",
    ]);
  });

  it("renders a release with overview but no regular upgrades", () => {
    const releases: ReleaseInput[] = [
      release({
        slug: "r",
        status: "shipped",
        expectedDate: "2026-06-01",
        overview: "overview-article",
      }),
    ];
    const upgrades: UpgradeListItem[] = [
      upgrade({ slug: "overview-article", release: "r" }),
    ];

    const groups = groupUpgradesByRelease(upgrades, releases);

    expect(groups).toHaveLength(1);
    expect(groups[0]!.overview?.slug).toBe("overview-article");
    expect(groups[0]!.upgrades).toEqual([]);
  });
});

describe("tentative releases", () => {
  it("carries the to-be-decided flag through to the group", () => {
    const groups = groupUpgradesByRelease(
      [upgrade({ slug: "later", release: "next" })],
      [release({ slug: "next", tentative: true })],
    );

    expect(groups).toMatchObject([
      { key: "next", tentative: true, upgrades: [{ slug: "later" }] },
    ]);
  });
});

describe("release SIMDs", () => {
  const simd = (number: string, title = number) => ({
    number,
    title,
    url: null,
  });

  it("lists the articles' SIMDs and the version's own, by number", () => {
    const groups = groupUpgradesByRelease(
      [
        upgrade({
          slug: "deploys",
          title: "Simpler deploys",
          release: "next",
          simds: [simd("SIMD-0685"), simd("SIMD-0648")],
        }),
      ],
      [
        release({
          slug: "next",
          // SIMD-0648 is also on the article: the article wins.
          simds: [simd("SIMD-0504"), simd("SIMD-0648", "duplicate")],
        }),
      ],
    );

    expect(groups[0]!.simds).toEqual([
      { ...simd("SIMD-0504"), guide: null },
      {
        ...simd("SIMD-0648"),
        guide: { slug: "deploys", title: "Simpler deploys" },
      },
      {
        ...simd("SIMD-0685"),
        guide: { slug: "deploys", title: "Simpler deploys" },
      },
    ]);
  });

  it("gives every phase row of an upgrade its SIMDs", () => {
    const groups = groupUpgradesByRelease(
      [
        upgrade({
          slug: "rent",
          simds: [simd("SIMD-0437")],
          phases: [
            { release: "a", stage: "live", subtitle: "", metric: null },
            { release: "b", stage: "planned", subtitle: "", metric: null },
          ],
        }),
      ],
      [
        release({ slug: "a", expectedDate: "2026-01-01" }),
        release({ slug: "b", expectedDate: "2026-02-01" }),
      ],
    );

    expect(groups.map((group) => group.simds.map((s) => s.number))).toEqual([
      ["SIMD-0437"],
      ["SIMD-0437"],
    ]);
  });

  it("keeps a version whose only content is its own SIMDs", () => {
    const groups = groupUpgradesByRelease(
      [],
      [release({ slug: "later", simds: [simd("SIMD-0700")] })],
    );

    expect(groups.map((group) => group.key)).toEqual(["later"]);
    expect(groups[0]!.simds.map((s) => s.number)).toEqual(["SIMD-0700"]);
  });
});

describe("isReleaseFullyLive", () => {
  function group(overrides: Partial<ReleaseGroup>): ReleaseGroup {
    return {
      key: "r",
      name: "Release",
      kind: "protocol",
      status: "shipped",
      expectedDate: null,
      overview: null,
      clients: [],
      tentative: false,
      upgrades: [],
      simds: [],
      ...overrides,
    };
  }

  it("is true for a shipped release where every upgrade is live", () => {
    expect(
      isReleaseFullyLive(
        group({
          upgrades: [
            upgrade({ slug: "a", stage: "live" }),
            upgrade({ slug: "b", stage: "live" }),
          ],
        }),
      ),
    ).toBe(true);
  });

  it("is false while any upgrade is not yet live", () => {
    expect(
      isReleaseFullyLive(
        group({
          upgrades: [
            upgrade({ slug: "a", stage: "live" }),
            upgrade({ slug: "b", stage: "partially_active" }),
          ],
        }),
      ),
    ).toBe(false);
  });

  it("counts the overview article as well", () => {
    expect(
      isReleaseFullyLive(
        group({
          overview: upgrade({ slug: "overview", stage: "in_development" }),
          upgrades: [upgrade({ slug: "a", stage: "live" })],
        }),
      ),
    ).toBe(false);
  });

  it("is false for planned and unscheduled groups", () => {
    const live = [upgrade({ slug: "a", stage: "live" })];
    expect(
      isReleaseFullyLive(group({ status: "planned", upgrades: live })),
    ).toBe(false);
    expect(isReleaseFullyLive(group({ status: null, upgrades: live }))).toBe(
      false,
    );
  });

  it("is false for an empty group", () => {
    expect(isReleaseFullyLive(group({}))).toBe(false);
  });
});

describe("protocol version clients", () => {
  it("carries a release's supported clients and kind onto its group", () => {
    const clients = [
      { name: "Agave", version: "v4.4", url: null },
      { name: "Firedancer", version: "", url: null },
    ];
    const groups = groupUpgradesByRelease(
      [upgrade({ slug: "a", release: "solana-1-0" })],
      [release({ slug: "solana-1-0", name: "Solana 1.0", clients })],
    );

    expect(groups[0]).toMatchObject({
      key: "solana-1-0",
      kind: "protocol",
      clients,
    });
  });

  it("gives the unscheduled group no kind and no clients", () => {
    const groups = groupUpgradesByRelease([upgrade({ slug: "a" })], []);

    expect(groups[0]).toMatchObject({
      key: "unscheduled",
      kind: null,
      clients: [],
    });
  });
});

describe("protocol associations without overview articles", () => {
  it("preserves client-only metadata and moves upgrades when content associations change", () => {
    const releases = [
      release({
        slug: "first",
        clients: [{ name: "Client A", version: "1", url: null }],
      }),
      release({
        slug: "next",
        clients: [{ name: "Client A", version: "", url: null }],
      }),
    ];
    const before = groupUpgradesByRelease(
      [upgrade({ release: "first" })],
      releases,
    );
    expect(
      before.find((group) => group.key === "first")?.upgrades,
    ).toHaveLength(1);
    expect(before.find((group) => group.key === "next")).toMatchObject({
      overview: null,
      upgrades: [],
      clients: [{ name: "Client A", version: "", url: null }],
    });

    const after = groupUpgradesByRelease(
      [upgrade({ release: "next" })],
      releases,
    );
    expect(after.find((group) => group.key === "first")?.upgrades).toEqual([]);
    expect(after.find((group) => group.key === "next")?.upgrades).toHaveLength(
      1,
    );
    expect(
      after.find((group) => group.key === "next")?.clients[0]?.version,
    ).toBe("");
  });
});
