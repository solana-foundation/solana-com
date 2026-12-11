import type { PartyKey } from "@/lib/mmf-demo/config";
import type { StageKey, StepEvent } from "@/lib/mmf-demo/solana/mmf";

export type StageState = {
  /** `partial`: some of the step's actions ran, the rest wait for a click. */
  status: "waiting" | "running" | "partial" | "complete" | "error";
  events: StepEvent[];
  /** How many of the step's actions have run. */
  actionsDone: number;
  error?: string;
};

export const PARTY_META: Record<
  PartyKey,
  {
    label: string;
    name: string;
    action: string;
    description: string;
    dotClass: string;
    textClass: string;
    selectedClass: string;
  }
> = {
  issuer: {
    label: "Issuer",
    name: "Issuer",
    action: "Runs the fund",
    description:
      "Launches the fund and holds the operator roles: minter, pauser and compliance delegate. Proposes compliance actions, but cannot approve its own. Its token account is the fund treasury.",
    dotClass: "bg-nd-highlight-lavendar",
    textClass: "text-nd-highlight-lavendar",
    selectedClass:
      "border-nd-highlight-lavendar bg-nd-highlight-lavendar/[0.08]",
  },
  checker: {
    label: "Compliance checker",
    name: "Checker",
    action: "Approves timelocked actions",
    description:
      "A second key with the responder role. Every timelocked action needs its approval, and the program refuses an approval from the proposer itself: maker/checker, enforced onchain.",
    dotClass: "bg-nd-highlight-orange",
    textClass: "text-nd-highlight-orange",
    selectedClass: "border-nd-highlight-orange bg-nd-highlight-orange/[0.08]",
  },
  investorA: {
    label: "Investor A",
    name: "Investor A",
    action: "Subscribes 200 MMF",
    description:
      "Gets on the allow list, thaws its own token account through Token ACL and subscribes to 200 MMF. Its transfers are metered by the hook; later, a compliance action moves part of its holding.",
    dotClass: "bg-nd-highlight-blue",
    textClass: "text-nd-highlight-blue",
    selectedClass: "border-nd-highlight-blue bg-nd-highlight-blue/[0.08]",
  },
  investorB: {
    label: "Investor B",
    name: "Investor B",
    action: "Receives transfers",
    description:
      "Onboarded the same way as Investor A and receives its transfer. Tries to send while the fund is paused, which Token-2022 itself refuses.",
    dotClass: "bg-nd-highlight-green",
    textClass: "text-nd-highlight-green",
    selectedClass: "border-nd-highlight-green bg-nd-highlight-green/[0.08]",
  },
};

export const STAGES: Array<{
  key: StageKey;
  title: string;
  description: string;
  actor: PartyKey;
  actorLabel: string;
}> = [
  {
    key: "launch",
    title: "Launch the fund",
    description:
      "Create a Token-2022 mint with five extensions, the Config and role accounts, the transfer hook's rate cap, the Token ACL config and an allow list.",
    actor: "issuer",
    actorLabel: "Issuer",
  },
  {
    key: "onboard",
    title: "Onboard the investors",
    description:
      "Add each wallet to the allow list. Its new token account starts frozen and is thawed through Token ACL, which asks the allow list. A wallet that is not listed cannot thaw itself.",
    actor: "investorA",
    actorLabel: "Issuer · Investors",
  },
  {
    key: "subscribe",
    title: "Issue shares",
    description:
      "Mint 200 MMF to Investor A. Minting to a wallet that was never onboarded fails, because its token account is still frozen.",
    actor: "issuer",
    actorLabel: "Issuer",
  },
  {
    key: "transfer",
    title: "Transfer under the cap",
    description:
      "Investor A sends 60 MMF to Investor B. Token-2022 calls the transfer hook on every transfer; 50 more in the same hour would pass the 100 MMF cap, so the hook refuses it.",
    actor: "investorA",
    actorLabel: "Investor A",
  },
  {
    key: "enforce",
    title: "Timelocked compliance action",
    description:
      "The issuer proposes moving 120 MMF from Investor A to the treasury and the checker approves. Executing early fails; after the 24-hour delay it succeeds, above the rate cap.",
    actor: "checker",
    actorLabel: "Issuer · Checker",
  },
  {
    key: "pause",
    title: "Pause and resume",
    description:
      "The issuer pauses the fund through Token-2022's Pausable extension. Every transfer, mint and burn stops at the token-program level until it resumes.",
    actor: "issuer",
    actorLabel: "Issuer",
  },
];

/** The rule each stage breaks on purpose, and the error that proves it held. */
export const GUARDRAILS: Array<{
  stage: StageKey;
  rule: string;
  expected: string;
}> = [
  {
    stage: "onboard",
    rule: "Only allowlisted wallets can thaw their account",
    expected: "GateRejected",
  },
  {
    stage: "subscribe",
    rule: "No shares for a wallet that was never onboarded",
    expected: "AccountFrozen",
  },
  {
    stage: "transfer",
    rule: "At most 100 MMF out per investor per hour",
    expected: "RateLimitExceeded",
  },
  {
    stage: "enforce",
    rule: "Compliance actions wait out their delay",
    expected: "TimelockNotReady",
  },
  {
    stage: "pause",
    rule: "Nothing moves while the fund is paused",
    expected: "MintPaused",
  },
];

export const initialStages = (): Record<StageKey, StageState> =>
  Object.fromEntries(
    STAGES.map(({ key }): [StageKey, StageState] => [
      key,
      { status: "waiting", events: [], actionsDone: 0 },
    ]),
  ) as Record<StageKey, StageState>;
