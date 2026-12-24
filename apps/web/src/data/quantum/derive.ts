import type {
  Capability,
  DirectoryCategory,
  DirectoryEntry,
  Evidence,
  Freshness,
  IsoDate,
  Milestone,
  ReviewPolicy,
  Stage,
  Target,
} from "./types";

/**
 * Pure rules that turn records into display states. Labels come only from
 * recorded evidence: never from a target date, elapsed time, or another
 * capability's status.
 */

const DAY_MS = 86_400_000;

/** UTC calendar date for `now`. Targets are date-only, so compare dates. */
export function toIsoDate(now: Date): IsoDate {
  return now.toISOString().slice(0, 10) as IsoDate;
}

/* ── Targets and activation ────────────────────────────────────────────── */

export type ActivationState =
  | { kind: "confirmed"; evidence: Evidence }
  | { kind: "notConfirmed" }
  | { kind: "targetPassedUnconfirmed" };

/** A dated mainnet activation record is the only thing that confirms. */
export function findActivationEvidence(
  evidence: readonly Evidence[],
): Evidence | undefined {
  return evidence.find(
    (item) =>
      item.type === "activation" &&
      item.environment === "mainnet" &&
      Boolean(item.published),
  );
}

/**
 * A target passes only after its last calendar day (UTC) ends; we do not
 * invent a cutoff time. Passing a target never confirms activation.
 */
export function hasTargetPassed(target: Target, now: Date): boolean {
  return toIsoDate(now) > target.lastDay;
}

export function getActivationState(
  milestone: Pick<Milestone, "evidence" | "target">,
  now: Date,
): ActivationState {
  const evidence = findActivationEvidence(milestone.evidence);
  if (evidence) return { kind: "confirmed", evidence };
  if (
    milestone.target.status === "confirmed" &&
    hasTargetPassed(milestone.target.value, now)
  ) {
    return { kind: "targetPassedUnconfirmed" };
  }
  return { kind: "notConfirmed" };
}

/* ── Security review ───────────────────────────────────────────────────── */

export type ReviewState =
  | { kind: "available"; evidence: Evidence[] }
  | { kind: "unavailable" };

/** A review counts only with a recorded source and scope. */
export function getReviewState(evidence: readonly Evidence[]): ReviewState {
  const reviews = evidence.filter(
    (item) =>
      item.type === "securityReview" &&
      Boolean(item.url) &&
      item.scope.trim().length > 0,
  );
  return reviews.length
    ? { kind: "available", evidence: reviews }
    : { kind: "unavailable" };
}

/* ── Freshness ─────────────────────────────────────────────────────────── */

export type FreshnessState = {
  needsReverification: boolean;
  lastVerified: IsoDate;
  conflict?: Freshness["conflict"];
};

/**
 * Flags a record for re-checking. The last verified fact stays on screen;
 * age alone never promotes or downgrades a status.
 */
export function getFreshness(
  record: Freshness,
  policy: Pick<ReviewPolicy, "reverifyAfterDays">,
  now: Date,
): FreshnessState {
  const ageDays =
    (Date.parse(toIsoDate(now)) - Date.parse(record.lastVerified)) / DAY_MS;
  const stale =
    policy.reverifyAfterDays !== null && ageDays > policy.reverifyAfterDays;
  return {
    needsReverification: Boolean(record.needsReverification) || stale,
    lastVerified: record.lastVerified,
    conflict: record.conflict,
  };
}

/* ── Capability labels ─────────────────────────────────────────────────── */

export type CapabilityLabels = {
  verification: "teamReported" | "independentlyVerified";
  testedSuccessfully: boolean;
  availableToUsers: boolean;
};

export function getCapabilityLabels(capability: Capability): CapabilityLabels {
  const verification = capability.independentVerification
    ? "independentlyVerified"
    : "teamReported";
  const testedSuccessfully = capability.evidence.some(
    (item) => item.type === "testResult" && item.outcome === "passed",
  );
  // Availability needs a user-access record for the capability's environment
  // and deployment evidence in that environment. A passing test is not enough.
  const availability = capability.availability;
  const availableToUsers = Boolean(
    availability &&
    availability.environment === capability.environment &&
    availability.environment !== "unspecified" &&
    capability.implementation === "implemented" &&
    capability.evidence.some(
      (item) =>
        item.type === "activation" &&
        item.environment === availability.environment,
    ),
  );
  return { verification, testedSuccessfully, availableToUsers };
}

/**
 * Shipped capabilities featured at the top of the directory: available to
 * users on mainnet, with independently verified deployment.
 */
export function isFeaturedShipped(capability: Capability): boolean {
  const labels = getCapabilityLabels(capability);
  return (
    labels.availableToUsers &&
    labels.verification === "independentlyVerified" &&
    capability.environment === "mainnet"
  );
}

/* ── Directory search ──────────────────────────────────────────────────── */

export type DirectoryFilter = {
  query: string;
  category: DirectoryCategory | "all";
};

function normalize(value: string) {
  return value.toLocaleLowerCase("en").normalize("NFKD");
}

export function filterDirectory<T extends DirectoryEntry>(
  entries: readonly T[],
  { query, category }: DirectoryFilter,
): T[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    if (category !== "all" && entry.category !== category) return false;
    if (!terms.length) return true;
    const haystack = normalize(
      [
        entry.name,
        ...entry.capabilities.flatMap((capability) => [
          capability.name,
          capability.scope,
        ]),
      ].join(" "),
    );
    return terms.every((term) => haystack.includes(term));
  });
}

/* ── Stage evidence ────────────────────────────────────────────────────── */

export const STAGE_ORDER: readonly Stage[] = [
  "research",
  "implementation",
  "testing",
  "securityReview",
  "mainnetActivation",
];

/**
 * Which stages have public evidence. Each stage is checked on its own, so a
 * later stage never fills in an earlier one: a mainnet activation without a
 * published review still shows the review as missing.
 */
export function getStageEvidence(
  evidence: readonly Evidence[],
): Record<Stage, boolean> {
  return {
    research: evidence.some((item) => item.type === "specification"),
    implementation: evidence.some((item) => item.type === "code"),
    testing: evidence.some(
      (item) => item.type === "testResult" && item.outcome === "passed",
    ),
    securityReview: getReviewState(evidence).kind === "available",
    mainnetActivation: Boolean(findActivationEvidence(evidence)),
  };
}

/* ── Countdown ─────────────────────────────────────────────────────────── */

/**
 * Whole days from today (UTC) to the target's last day, or `null` once the
 * target has passed. Date-only targets get a day count, never a clock, so no
 * cutoff time is invented. The target day itself counts as 0.
 */
export function getDaysToTarget(target: Target, now: Date): number | null {
  if (hasTargetPassed(target, now)) return null;
  return Math.round(
    (Date.parse(target.lastDay) - Date.parse(toIsoDate(now))) / DAY_MS,
  );
}
