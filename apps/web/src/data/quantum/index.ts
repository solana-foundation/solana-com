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

/** Column headings for the stage dots; full names are in STAGE_LABELS. */
export const STAGE_SHORT_LABELS = {
  research: "Research",
  implementation: "Code",
  testing: "Testing",
  securityReview: "Review",
  mainnetActivation: "Mainnet",
} as const;

/** What a filled stage dot means: public evidence for that stage. */
export const STAGE_DEFINITIONS = {
  research: "A design, proposal or research paper is published.",
  implementation: "Code is public.",
  testing: "A passing test is published, with its environment.",
  securityReview: "A security review is published, with its scope.",
  mainnetActivation: "A dated source confirms it is live on mainnet.",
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
