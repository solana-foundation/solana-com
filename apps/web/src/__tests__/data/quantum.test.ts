import { describe, expect, it } from "vitest";
import {
  QUANTUM_AUDIENCE_GUIDANCE,
  QUANTUM_COVERAGE,
  QUANTUM_DIRECTORY,
  QUANTUM_FAQ,
  QUANTUM_MILESTONES,
  QUANTUM_SOURCES,
  QUANTUM_UPDATES,
  filterDirectory,
  getActivationState,
  getDaysToTarget,
  getStageEvidence,
  getCapabilityLabels,
  getFreshness,
  getReviewState,
  hasTargetPassed,
  isFeaturedShipped,
  type Capability,
  type DirectoryEntry,
  type Evidence,
  type Milestone,
} from "@/data/quantum";

const day = (iso: string) => new Date(`${iso}T12:00:00Z`);

const baseCapability: Capability = {
  id: "base",
  name: "Base capability",
  scope: "Scope",
  audiences: ["developers"],
  track: "ecosystem",
  implementation: "implemented",
  environment: "mainnet",
  stage: { status: "unconfirmed" },
  nextStep: { status: "unconfirmed" },
  protects: "Something",
  reportedBy: { sourceId: "team", statement: "We shipped it." },
  evidence: [],
  lastUpdated: "2026-12-01",
  lastVerified: "2026-12-01",
};

const activation: Evidence = {
  type: "activation",
  label: "Deployed",
  url: "https://example.com/deploy",
  published: "2026-11-01",
  lastVerified: "2026-12-01",
  environment: "mainnet",
  scope: "Program deployed on mainnet.",
};

const milestone = QUANTUM_MILESTONES.find(
  (item) => item.id === "asset-security-mainnet",
)! as Milestone;

describe("quantum records", () => {
  it("references only known milestones and unique ids", () => {
    const milestoneIds = new Set<string>(
      QUANTUM_MILESTONES.map((item) => item.id),
    );
    expect(milestoneIds.size).toBe(QUANTUM_MILESTONES.length);
    for (const guidance of QUANTUM_AUDIENCE_GUIDANCE) {
      for (const id of guidance.milestoneIds) {
        expect(milestoneIds.has(id)).toBe(true);
      }
    }
    const capabilities = QUANTUM_DIRECTORY.flatMap(
      (entry) => entry.capabilities as readonly Capability[],
    );
    for (const capability of capabilities) {
      if (capability.milestoneId) {
        expect(milestoneIds.has(capability.milestoneId)).toBe(true);
      }
    }
    expect(new Set(capabilities.map((item) => item.id)).size).toBe(
      capabilities.length,
    );
  });

  it("gives every audience the three action fields", () => {
    expect(
      QUANTUM_AUDIENCE_GUIDANCE.map((guidance) => guidance.audience).sort(),
    ).toEqual([
      "custodians",
      "developers",
      "exchanges",
      "holders",
      "validators",
    ]);
    for (const guidance of QUANTUM_AUDIENCE_GUIDANCE) {
      expect(guidance.actionToday.text).not.toBe("");
      expect(guidance.prepareFor.text).not.toBe("");
      expect(guidance.instructions.status).toBeDefined();
    }
  });

  it("dates every update with a known source", () => {
    for (const update of QUANTUM_UPDATES) {
      expect(QUANTUM_SOURCES[update.sourceId]).toBeDefined();
    }
  });

  it("keeps absolute safety promises and readiness scores out of public copy", () => {
    const copy = JSON.stringify([
      QUANTUM_MILESTONES,
      QUANTUM_DIRECTORY,
      QUANTUM_AUDIENCE_GUIDANCE,
      QUANTUM_COVERAGE,
      QUANTUM_FAQ,
    ]);
    expect(copy).not.toMatch(/any circumstance/i);
    expect(copy).not.toMatch(/quantum[- ]ready/i);
    // Percent-encoded URLs are fine; percentages of completion are not.
    expect(copy).not.toMatch(/\d\s?%(?![0-9A-Fa-f]{2})/);
  });
});

describe("activation and targets", () => {
  it("never confirms activation from a target date alone", () => {
    expect(getActivationState(milestone, day("2027-03-30")).kind).toBe(
      "notConfirmed",
    );
    // The target day itself has not passed; we do not invent a cutoff time.
    expect(getActivationState(milestone, day("2027-03-31")).kind).toBe(
      "notConfirmed",
    );
    expect(getActivationState(milestone, day("2027-04-01")).kind).toBe(
      "targetPassedUnconfirmed",
    );
  });

  it("confirms activation only from dated mainnet evidence", () => {
    const activated = { ...milestone, evidence: [activation] };
    expect(getActivationState(activated, day("2027-04-01")).kind).toBe(
      "confirmed",
    );
    const undated = {
      ...milestone,
      evidence: [{ ...activation, published: undefined }],
    };
    expect(getActivationState(undated, day("2027-04-01")).kind).toBe(
      "targetPassedUnconfirmed",
    );
    const testnet = {
      ...milestone,
      evidence: [{ ...activation, environment: "testnet" as const }],
    };
    expect(getActivationState(testnet, day("2027-01-01")).kind).toBe(
      "notConfirmed",
    );
  });

  it("follows a changed target", () => {
    const moved = {
      ...milestone,
      target: {
        status: "confirmed" as const,
        value: { label: "June 30, 2027", lastDay: "2027-06-30" as const },
        sourceIds: [],
      },
    };
    expect(getActivationState(moved, day("2027-04-01")).kind).toBe(
      "notConfirmed",
    );
    expect(hasTargetPassed(moved.target.value, day("2027-07-01"))).toBe(true);
  });

  it("records transaction v1 as activated from its evidence", () => {
    const txV1 = QUANTUM_MILESTONES.find(
      (item) => item.id === "transaction-v1",
    )! as Milestone;
    expect(getActivationState(txV1, day("2026-12-07")).kind).toBe("confirmed");
  });
});

describe("security review", () => {
  it("shows a review only with a recorded source and scope", () => {
    expect(getReviewState(milestone.evidence).kind).toBe("unavailable");
    const review: Evidence = {
      type: "securityReview",
      label: "Audit",
      url: "https://example.com/audit",
      lastVerified: "2026-12-01",
      scope: "Registry program v1",
      limitations: "Excludes wallet integrations",
    };
    expect(getReviewState([review]).kind).toBe("available");
    expect(getReviewState([{ ...review, scope: " " }]).kind).toBe(
      "unavailable",
    );
  });
});

describe("capability labels", () => {
  const production: Capability = {
    ...baseCapability,
    id: "production",
    independentVerification: {
      verifier: "Technical reviewer",
      date: "2026-12-02",
      check: "Program ID on mainnet",
      url: "https://example.com/check",
    },
    availability: {
      environment: "mainnet",
      userAccess: "All users",
      sourceId: "team",
    },
    evidence: [activation],
  };
  const prototype: Capability = {
    ...baseCapability,
    id: "prototype",
    environment: "prototype",
    implementation: "inDevelopment",
    evidence: [
      {
        type: "testResult",
        label: "Prototype run",
        url: "https://example.com/test",
        lastVerified: "2026-12-01",
        environment: "prototype",
        outcome: "passed",
        scope: "Simple transfers",
      },
    ],
  };

  it("labels capabilities of one product independently", () => {
    expect(getCapabilityLabels(production)).toEqual({
      verification: "independentlyVerified",
      testedSuccessfully: false,
      availableToUsers: true,
    });
    expect(getCapabilityLabels(prototype)).toEqual({
      verification: "teamReported",
      testedSuccessfully: true,
      availableToUsers: false,
    });
    expect(isFeaturedShipped(production)).toBe(true);
    expect(isFeaturedShipped(prototype)).toBe(false);
  });

  it("does not treat a passing test as availability", () => {
    const tested = {
      ...prototype,
      environment: "mainnet" as const,
      implementation: "implemented" as const,
      availability: {
        environment: "mainnet" as const,
        userAccess: "Claimed",
        sourceId: "team",
      },
    };
    expect(getCapabilityLabels(tested).availableToUsers).toBe(false);
  });

  it("keeps team reports unverified and unfeatured", () => {
    const reported = { ...production, independentVerification: undefined };
    expect(getCapabilityLabels(reported).verification).toBe("teamReported");
    expect(isFeaturedShipped(reported)).toBe(false);
  });

  it("keeps the Squads mainnet test from reading as available", () => {
    const squads = QUANTUM_DIRECTORY.find((entry) => entry.id === "squads")!;
    const labels = getCapabilityLabels(squads.capabilities[0] as Capability);
    expect(labels).toEqual({
      verification: "teamReported",
      testedSuccessfully: true,
      availableToUsers: false,
    });
  });
});

describe("freshness", () => {
  it("never flags staleness before a cadence is chosen", () => {
    expect(
      getFreshness(
        baseCapability,
        { reverifyAfterDays: null },
        day("2030-01-01"),
      ).needsReverification,
    ).toBe(false);
  });

  it("flags records past the cadence and keeps the last verified date", () => {
    const state = getFreshness(
      baseCapability,
      { reverifyAfterDays: 30 },
      day("2027-01-15"),
    );
    expect(state).toMatchObject({
      needsReverification: true,
      lastVerified: "2026-12-01",
    });
    expect(
      getFreshness(baseCapability, { reverifyAfterDays: 30 }, day("2026-12-20"))
        .needsReverification,
    ).toBe(false);
  });

  it("honours a manual flag and surfaces conflicts", () => {
    const flagged = {
      ...baseCapability,
      needsReverification: true,
      conflict: { note: "Dates differ", sourceIds: [] },
    };
    const state = getFreshness(
      flagged,
      { reverifyAfterDays: null },
      day("2026-12-02"),
    );
    expect(state.needsReverification).toBe(true);
    expect(state.conflict?.note).toBe("Dates differ");
  });
});

describe("directory search", () => {
  const entries = QUANTUM_DIRECTORY as readonly DirectoryEntry[];

  it("finds teams by name and capability", () => {
    expect(
      filterDirectory(entries, { query: "squads", category: "all" }).map(
        (entry) => entry.id,
      ),
    ).toEqual(["squads"]);
    expect(
      filterDirectory(entries, { query: "ml-dsa", category: "all" }).map(
        (entry) => entry.id,
      ),
    ).toEqual(["blueshift"]);
  });

  it("returns nothing for unknown teams and filters by category", () => {
    expect(
      filterDirectory(entries, { query: "nonexistent", category: "all" }),
    ).toEqual([]);
    expect(
      filterDirectory(entries, { query: "", category: "exchange" }),
    ).toEqual([]);
    expect(
      filterDirectory(entries, { query: "", category: "wallet" }).map(
        (entry) => entry.id,
      ),
    ).toEqual(["squads"]);
  });
});

describe("stage evidence and countdown", () => {
  it("checks each stage independently", () => {
    const txV1 = QUANTUM_MILESTONES.find(
      (item) => item.id === "transaction-v1",
    )! as Milestone;
    expect(getStageEvidence(txV1.evidence)).toEqual({
      research: true,
      implementation: false,
      testing: false,
      securityReview: false,
      mainnetActivation: true,
    });
  });

  it("counts whole days to a date-only target and stops after it", () => {
    const target = { label: "March 31, 2027", lastDay: "2027-03-31" as const };
    expect(getDaysToTarget(target, day("2027-03-30"))).toBe(1);
    expect(getDaysToTarget(target, day("2027-03-31"))).toBe(0);
    expect(getDaysToTarget(target, day("2027-04-01"))).toBeNull();
  });
});
