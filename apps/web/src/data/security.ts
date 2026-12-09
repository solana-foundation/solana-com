/**
 * Links, section ids, and registry keys for /security. Copy lives in the
 * `security` namespace of packages/i18n/messages/web/en/common.json, keyed by
 * the ids below. Program figures come from src/data/security-figures.json,
 * which the program owner updates; src/data/metrics/security.json defines them.
 *
 * STRIDE participants are not announced yet: do not add names or logos here.
 * Vendor names and logos for the benefits are left out until they are approved.
 */

export const SECURITY_PATH = "/security";

/** Destinations checked against the live sites on 2026-12-01. */
export const LINKS = {
  assessment: "https://stride.asymmetric.re/request-assessment",
  framework: "https://stride.asymmetric.re/framework",
  findings: "https://stride.asymmetric.re/first-findings",
  sirn: "https://sirn.org",
  /** Pages a SIRN incident commander after sign-in. */
  sirnActivate: "https://sirn.org/activate/",
  announcement: "/news/solana-ecosystem-security",
} as const;

/** Section ids, in page order. In-page links may only target these. */
export const SECTIONS = [
  "programs",
  "stride",
  "bedrock",
  "detection",
  "sirn",
  "network",
  "benefits",
] as const;

export type SectionId = (typeof SECTIONS)[number];

/** The four connected programs, each linking to its section. */
export const PROGRAMS: readonly { id: string; section: SectionId }[] = [
  { id: "stride", section: "stride" },
  { id: "bedrock", section: "bedrock" },
  { id: "detection", section: "detection" },
  { id: "sirn", section: "sirn" },
];

/** Hero stats, in display order. */
export const HERO_METRICS = [
  "security.stride-defi-tvl-share",
  "security.stride-top-11-assessed",
  "security.ai-funds-protected",
] as const;

export const STRIDE_METRICS = [
  "security.stride-assessments",
  "security.stride-organizations",
  "security.stride-top-50-assessed",
  "security.stride-controls",
] as const;

export const DETECTION_METRICS = [
  "security.ai-funds-protected",
  "security.ai-critical-fixed",
  "security.ai-bugs-found",
  "security.ai-projects",
  "security.ai-programs",
] as const;

export const SIRN_METRICS = [
  "security.sirn-minutes-to-acknowledge",
  "security.sirn-major-incidents",
] as const;

export const SECURITY_METRICS = [
  ...HERO_METRICS,
  ...STRIDE_METRICS,
  ...DETECTION_METRICS,
  ...SIRN_METRICS,
] as const;

export type SecurityMetricKey = (typeof SECURITY_METRICS)[number];

export const STRIDE_STEPS = [
  "selfAssess",
  "verify",
  "baseline",
  "support",
] as const;

export const BEDROCK_ITEMS = ["guidance", "tools", "guides"] as const;

export const DETECTION_STEPS = ["find", "disclose", "fix", "verify"] as const;

export const INCIDENT_TYPES = [
  "smartContract",
  "infrastructure",
  "physical",
] as const;

/** Eligibility limits belong to a benefit, never to STRIDE itself. */
export const BENEFITS = [
  "formalVerification",
  "threatMonitoring",
  "fuzzing",
  "aiScanning",
] as const;

export const SOURCE_NOTES = [
  "stride",
  "detection",
  "sirn",
  "benefits",
] as const;
