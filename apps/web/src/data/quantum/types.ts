/**
 * Readiness model for /quantum.
 *
 * Every claim on the page comes from one of these records. Status labels are
 * derived from evidence in `derive.ts`; nothing here is a readiness score.
 * See `README.md` in this folder before editing.
 */

/** Calendar date, `YYYY-MM-DD`. */
export type IsoDate = `${number}-${number}-${number}`;

export type QuantumSource = {
  title: string;
  publisher: string;
  url: string;
  /** Publication date stated by the source, when it has one. */
  published?: IsoDate;
  /** When a maintainer last opened the source and checked the claims cited. */
  lastVerified: IsoDate;
};

/**
 * A value that is either backed by a source or explicitly unconfirmed. Use
 * `unconfirmed` instead of guessing; the UI labels it as such.
 */
export type Sourced<T, S extends string = string> =
  | { status: "confirmed"; value: T; sourceIds: readonly S[] }
  | { status: "unconfirmed"; note?: string };

export type Track = "assets" | "consensus" | "ecosystem";

/**
 * Current work, not a progress bar: a stage does not imply that every earlier
 * stage is complete. Review and activation evidence stay separately visible.
 */
export type Stage =
  | "research"
  | "implementation"
  | "testing"
  | "securityReview"
  | "mainnetActivation";

export type Environment = "unspecified" | "prototype" | "testnet" | "mainnet";

export type ImplementationState =
  | "unknown"
  | "planned"
  | "inDevelopment"
  | "implemented"
  | "withdrawn";

export type EvidenceType =
  | "specification"
  | "code"
  | "testResult"
  | "securityReview"
  | "activation";

export type Evidence<S extends string = string> = {
  type: EvidenceType;
  label: string;
  url: string;
  sourceId?: S;
  /** Publication date of the source. */
  published?: IsoDate;
  /** When the activation, deployment or test itself happened, if stated. */
  occurred?: IsoDate;
  lastVerified: IsoDate;
  /** What this evidence supports, in the source's own scope. */
  scope: string;
  /** Known limits, such as test conditions or review exclusions. */
  limitations?: string;
  /** Environment the evidence was produced in (tests and activations). */
  environment?: Environment;
  /** For test results only. A failed test is recorded, not hidden. */
  outcome?: "passed" | "failed";
};

/** A target as the source states it. No cutoff time is invented. */
export type Target = {
  /** Display label, e.g. "March 31, 2027" or "Q1 2027". */
  label: string;
  /** Last day the target covers. Used only to say a target has passed. */
  lastDay: IsoDate;
};

/** Sources disagree. Shown as a reconciliation flag, never auto-resolved. */
export type Conflict<S extends string = string> = {
  note: string;
  sourceIds: readonly S[];
};

export type Freshness = {
  /** Last substantive change to the public record. */
  lastUpdated: IsoDate;
  /** Last time a maintainer checked the record against its sources. */
  lastVerified: IsoDate;
  /** Set by a maintainer when the record must be checked again. */
  needsReverification?: boolean;
  conflict?: Conflict;
};

export type Milestone<S extends string = string> = Freshness & {
  id: string;
  track: Track;
  title: string;
  summary: string;
  /** Team responsible for delivery, not the page maintainer. */
  owner: Sourced<string, S>;
  target: Sourced<Target, S>;
  stage: Sourced<Stage, S>;
  stageNote?: string;
  nextStep: Sourced<string, S>;
  protects: string;
  doesNotCover: string;
  /** Capability-specific conditions; a target date is never one of them. */
  completionConditions: readonly string[];
  evidence: readonly Evidence<S>[];
};

export type Audience =
  | "holders"
  | "developers"
  | "exchanges"
  | "custodians"
  | "validators";

export type DirectoryCategory =
  | "wallet"
  | "app"
  | "infrastructure"
  | "exchange"
  | "custodian";

export type IndependentVerification = {
  verifier: string;
  date: IsoDate;
  /** What was checked, e.g. the program ID and cluster. */
  check: string;
  url: string;
};

/** User access to a capability in a named environment. */
export type Availability<S extends string = string> = {
  environment: Environment;
  userAccess: string;
  sourceId: S;
  since?: IsoDate;
};

export type Capability<S extends string = string> = Freshness & {
  id: string;
  name: string;
  scope: string;
  audiences: readonly Audience[];
  track: Track;
  milestoneId?: string;
  implementation: ImplementationState;
  environment: Environment;
  environmentNote?: string;
  stage: Sourced<Stage, S>;
  nextStep: Sourced<string, S>;
  protects: string;
  target?: Target;
  /** Source of the status claim: the team or a report about the team. */
  reportedBy: { sourceId: S; statement: string };
  /** Only a documented, separate check of deployment evidence. */
  independentVerification?: IndependentVerification;
  availability?: Availability<S>;
  evidence: readonly Evidence<S>[];
};

export type DirectoryEntry<S extends string = string> = {
  id: string;
  name: string;
  /** Shared `@workspace/ecosystem-data` company id, for logo and links. */
  companyId?: string;
  category: DirectoryCategory;
  url: string;
  capabilities: readonly Capability<S>[];
};

export type Instructions<S extends string = string> =
  | { status: "published"; links: readonly { label: string; url: string }[] }
  | { status: "unpublished"; note: string; sourceIds?: readonly S[] };

export type AudienceGuidance<S extends string = string> = {
  audience: Audience;
  title: string;
  actionToday: { text: string; sourceIds: readonly S[] };
  prepareFor: { text: string; sourceIds: readonly S[] };
  instructions: Instructions<S>;
  resources?: readonly { label: string; url: string }[];
  milestoneIds: readonly string[];
};

export type CoverageStatus =
  | "designCovered"
  | "providerDependent"
  | "unresolved";

export type CoverageItem<S extends string = string> = {
  id: string;
  title: string;
  status: CoverageStatus;
  detail: string;
  sourceIds: readonly S[];
};

export type FaqItem<S extends string = string> = {
  id: string;
  question: string;
  answer: string;
  /** True when the honest answer is that guidance is still being written. */
  underDevelopment?: boolean;
  sourceIds: readonly S[];
};

export type UpdateKind = "official" | "coreDeveloper" | "ecosystem";

export type UpdateItem<S extends string = string> = {
  date: IsoDate;
  title: string;
  kind: UpdateKind;
  sourceId: S;
  url?: string;
  /** A dated correction or target change, shown with a marker. */
  correction?: boolean;
};

export type ReviewPolicy = {
  /** Named before launch. `null` means not yet assigned. */
  contentMaintainer: string | null;
  technicalReviewer: string | null;
  /**
   * Days after `lastVerified` when a record is flagged for re-verification.
   * `null` until the maintainer and reviewer choose a cadence.
   */
  reverifyAfterDays: number | null;
};

/** An ecosystem resource the page promotes, with its source and caveat. */
export type Spotlight<S extends string = string> = {
  eyebrow: string;
  title: string;
  description: string;
  points: readonly string[];
  caveat: string;
  cta: { label: string; url: string };
  sourceId: S;
};

/** One of the planned protocol changes, tied to its milestone's target. */
export type PlannedChange = {
  title: string;
  description: string;
  milestoneId: string;
  sourceIds: readonly string[];
};

/** A video, hackathon or campaign. Add only once it is published. */
export type LearnLink = {
  title: string;
  url: string;
  publisher: string;
  published?: IsoDate;
};
