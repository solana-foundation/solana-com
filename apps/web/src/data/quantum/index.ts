export * from "./derive";
export * from "./records";
export * from "./sources";
export type * from "./types";

/** Labels shared by every section, so a status reads the same everywhere. */
export const STAGE_LABELS = {
  research: "Research",
  implementation: "Implementation",
  testing: "Testing",
  securityReview: "Security review",
  mainnetActivation: "Mainnet activation",
} as const;

export const STAGE_DEFINITIONS = {
  research: "Proposal or design work.",
  implementation: "Code under development.",
  testing: "Running in an identified test or environment.",
  securityReview: "Review underway or complete, with its scope recorded.",
  mainnetActivation: "Activation work, confirmed only by a dated record.",
} as const;

export const ENVIRONMENT_LABELS = {
  unspecified: "Environment not stated",
  prototype: "Prototype cluster",
  testnet: "Testnet",
  mainnet: "Mainnet",
} as const;

export const IMPLEMENTATION_LABELS = {
  unknown: "Unknown",
  planned: "Planned",
  inDevelopment: "In development",
  implemented: "Implemented",
  withdrawn: "Withdrawn",
} as const;

export const EVIDENCE_TYPE_LABELS = {
  specification: "Specification",
  code: "Code",
  testResult: "Test result",
  securityReview: "Security review",
  activation: "Activation",
} as const;

export const CATEGORY_LABELS = {
  wallet: "Wallets and multisigs",
  app: "Apps",
  infrastructure: "Infrastructure",
  exchange: "Exchanges",
  custodian: "Custodians",
} as const;

export const TRACK_LABELS = {
  assets: "Asset security",
  ecosystem: "Ecosystem adoption",
  consensus: "Consensus security",
} as const;

export const COVERAGE_LABELS = {
  designCovered: "Covered in published design",
  providerDependent: "Depends on provider",
  unresolved: "Unresolved",
} as const;
