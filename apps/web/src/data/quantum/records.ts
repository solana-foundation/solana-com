import type { QuantumSourceId } from "./sources";
import type {
  AudienceGuidance,
  CoverageItem,
  DirectoryEntry,
  FaqItem,
  Milestone,
  LearnLink,
  PlannedChange,
  ReviewPolicy,
  Spotlight,
  Target,
  UpdateItem,
} from "./types";

type S = QuantumSourceId;

/**
 * Canonical records for /quantum. Each fact lives here once; the hero, action
 * summary, dashboard, directory and FAQ all read from these records.
 */

/* ── Review policy ─────────────────────────────────────────────────────── */

export const QUANTUM_REVIEW_POLICY: ReviewPolicy = {
  // To be named before launch. Josh Winer supplies the page brief; he is not
  // assumed to be the maintainer or technical reviewer.
  contentMaintainer: null,
  technicalReviewer: null,
  // Chosen by the maintainer and technical reviewer before launch.
  reverifyAfterDays: null,
};

/* ── Current position ──────────────────────────────────────────────────── */

/** Shown in the hero, holder guidance and FAQ. Source: foundationPostQuantum. */
export const CURRENT_SAFETY_STATEMENT =
  "Assets on Solana are safe against known attacks today.";

/* ── Targets ───────────────────────────────────────────────────────────── */

export const ASSET_SECURITY_TARGET: Target = {
  label: "March 31, 2027",
  lastDay: "2027-03-31",
};

export const CONSENSUS_TARGET: Target = {
  label: "End of 2027",
  lastDay: "2027-12-31",
};

/* ── Milestones ────────────────────────────────────────────────────────── */

export const QUANTUM_MILESTONES = [
  {
    id: "transaction-v1",
    track: "assets",
    title: "Larger transactions",
    summary:
      "Transaction v1 (SIMD-0385) raised the maximum transaction size from 1,232 to 4,096 bytes, enough for Falcon, XMSS and the smallest ML-DSA signatures.",
    owner: {
      status: "unconfirmed",
      note: "The proposal lists its authors; a delivery owner is not stated.",
    },
    target: {
      status: "unconfirmed",
      note: "Already activated; no target applies.",
    },
    stage: {
      status: "confirmed",
      value: "mainnetActivation",
      sourceIds: ["simd0385", "foundationPostQuantum"],
    },
    nextStep: {
      status: "confirmed",
      value:
        "Raise the size limit further with the March 31, 2027 deployment, to fit larger schemes.",
      sourceIds: ["anzaPostQuantumPath"],
    },
    protects:
      "Nothing on its own. It makes room for post-quantum signatures in a transaction.",
    doesNotCover:
      "Schemes with signatures over 4,096 bytes, such as SLH-DSA-128s (7,856 bytes), until the limit is raised.",
    completionConditions: [
      "Activated on mainnet, recorded by the SIMD status and the Foundation announcement.",
    ],
    evidence: [
      {
        type: "specification",
        label: "SIMD-0385",
        url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0385-transaction-v1.md",
        sourceId: "simd0385",
        published: "2025-10-24",
        lastVerified: "2026-12-07",
        scope: "Transaction v1 format. Proposal status: Activated.",
      },
      {
        type: "activation",
        label: "Live on mainnet, September 15, 2026",
        url: "/news/solana-is-going-post-quantum",
        sourceId: "foundationPostQuantum",
        published: "2026-12-03",
        occurred: "2026-09-15",
        lastVerified: "2026-12-07",
        environment: "mainnet",
        scope: "Transaction v1 went live on mainnet on September 15, 2026.",
      },
    ],
    lastUpdated: "2026-12-07",
    lastVerified: "2026-12-07",
  },
  {
    id: "asset-security-mainnet",
    track: "assets",
    title: "Post-quantum signatures",
    summary:
      "Phase 1: post-quantum signatures that let holders secure assets on Solana mainnet.",
    owner: {
      status: "confirmed",
      value: "Anza",
      sourceIds: ["anzaPostQuantumPath"],
    },
    target: {
      status: "confirmed",
      value: ASSET_SECURITY_TARGET,
      sourceIds: ["foundationPostQuantum", "anzaPostQuantumPath"],
    },
    stage: {
      status: "confirmed",
      value: "testing",
      sourceIds: ["anzaPostQuantumPath"],
    },
    stageNote:
      "A private prototype cluster runs every signature on post-quantum cryptography. It is not a public test network.",
    nextStep: {
      status: "confirmed",
      value:
        "Make a post-quantum cluster publicly available, then test higher security levels and hash-based schemes on it.",
      sourceIds: ["anzaPostQuantumPath"],
    },
    protects:
      "Accounts whose holders register post-quantum keys. If Ed25519 is broken, the network can stop accepting Ed25519 signatures and accept the registered keys instead, without moving funds.",
    doesNotCover:
      "Consensus (see Quantumglow), accounts that have not registered keys, and programs that verify signatures themselves, such as bridges.",
    completionConditions: [
      "A dated primary source confirms post-quantum transaction signatures and the PQ Key Registry are active on mainnet.",
      "Wallets have published instructions for holders to register keys.",
    ],
    evidence: [
      {
        type: "specification",
        label: "Securing Solana Against a Powerful Quantum Adversary",
        url: "https://www.anza.xyz/blog/securing-solana-against-a-powerful-quantum-adversary",
        sourceId: "anzaQuantumAdversary",
        lastVerified: "2026-12-07",
        scope: "Anza research on post-quantum signature schemes for Solana.",
      },
      {
        type: "specification",
        label: "Quantum Migration Paths for Solana",
        url: "https://jumpcrypto.com/resources/quantum-migration-paths-for-solana",
        sourceId: "jumpMigrationPaths",
        lastVerified: "2026-12-07",
        scope: "Firedancer (Jump) research on migration paths.",
      },
      {
        type: "code",
        label: "Falcon in solana-sdk (open pull request)",
        url: "https://github.com/anza-xyz/solana-sdk/pull/537",
        sourceId: "anzaFalconPr",
        published: "2026-01-26",
        lastVerified: "2026-12-07",
        scope: "Falcon signatures for the Solana SDK, from liboqs.",
        limitations: "Open, not merged, when last verified.",
      },
      {
        type: "code",
        label: "Falcon verification in Firedancer (closed pull request)",
        url: "https://github.com/firedancer-io/firedancer/pull/9446",
        sourceId: "firedancerFalconPr",
        published: "2026-04-22",
        lastVerified: "2026-12-07",
        scope: "Falcon signature verification for the Firedancer client.",
        limitations: "Closed without merging when last verified.",
      },
      {
        type: "testResult",
        label: "Prototype cluster run, December 1, 2026",
        url: "https://www.anza.xyz/blog/solanas-post-quantum-path-in-the-ai-era",
        sourceId: "anzaPostQuantumPath",
        published: "2026-12-03",
        occurred: "2026-12-01",
        lastVerified: "2026-12-07",
        environment: "prototype",
        outcome: "passed",
        scope:
          "About 18,400 TPS of simple transfers over a 6-hour run, each signed with Falcon-512.",
        limitations:
          "Ten machines: eight validators and two load generators. Not a mainnet performance projection.",
      },
    ],
    lastUpdated: "2026-12-08",
    lastVerified: "2026-12-07",
  },
  {
    id: "pq-key-registry",
    track: "assets",
    title: "Wallet migration",
    summary:
      "Recovery keys: a new native program, the PQ Key Registry, lets wallets pre-register post-quantum keys under several schemes. If one scheme breaks, the network stops accepting it and moves to a key the holder still has.",
    owner: {
      status: "confirmed",
      value: "Anza",
      sourceIds: ["anzaPostQuantumPath"],
    },
    target: {
      status: "confirmed",
      value: { label: "March 2027", lastDay: "2027-03-31" },
      sourceIds: ["foundationPostQuantum"],
    },
    stage: {
      status: "confirmed",
      value: "implementation",
      sourceIds: ["anzaPostQuantumPath"],
    },
    stageNote:
      "Anza says it is implementing the program. Its code and a test environment have not been published.",
    nextStep: {
      status: "unconfirmed",
      note: "No dated next deliverable has been announced.",
    },
    protects:
      "The link between each registered account and its post-quantum keys. A wallet registers a 32-byte commitment to keys it derives from the existing seed phrase. After a switch, the account keeps its address.",
    doesNotCover:
      "Accounts that have not registered, and keys imported without a seed phrase until their separate migration path is published.",
    completionConditions: [
      "A dated primary source confirms the program is active on mainnet.",
      "Registration instructions for wallets are published.",
    ],
    evidence: [
      {
        type: "specification",
        label: "PQ Key Registry design",
        url: "https://www.anza.xyz/blog/solanas-post-quantum-path-in-the-ai-era",
        sourceId: "anzaPostQuantumPath",
        published: "2026-12-03",
        lastVerified: "2026-12-07",
        scope: "How wallets derive, register and switch to post-quantum keys.",
      },
      {
        type: "code",
        label: "Ed25519-PoKoS",
        url: "https://github.com/anza-xyz/cryptography/tree/master/experimental/ed25519-pokos",
        sourceId: "pokosCode",
        lastVerified: "2026-12-07",
        scope:
          "Experimental zero-knowledge proof that a seed-derived Ed25519 key is yours without revealing the key or seed.",
        limitations:
          "Marked experimental. This is the ownership proof, not the registry program.",
      },
    ],
    lastUpdated: "2026-12-08",
    lastVerified: "2026-12-07",
  },
  {
    id: "quantumglow",
    track: "consensus",
    title: "Consensus",
    summary:
      "Quantumglow: Anza is replacing the elliptic-curve (BLS12-381) signatures in consensus with Ax, a hash-based scheme modeled on XMSS.",
    owner: {
      status: "confirmed",
      value: "Anza",
      sourceIds: ["anzaQuantumglow", "anzaPostQuantumPath"],
    },
    target: {
      status: "confirmed",
      value: CONSENSUS_TARGET,
      sourceIds: ["foundationPostQuantum", "anzaPostQuantumPath"],
    },
    stage: {
      status: "confirmed",
      value: "research",
      sourceIds: ["anzaQuantumglow"],
    },
    stageNote:
      "The design is published as research. The prototype cluster already signs votes with Ax; that tests the scheme, not the full upgrade.",
    nextStep: {
      status: "unconfirmed",
      note: "No implementation milestone has been announced.",
    },
    protects:
      "Validator votes and consensus certificates. Anza says Quantumglow finalizes blocks with the same latency as Alpenglow under normal operation.",
    doesNotCover:
      "Account signatures. Assets are covered by the Phase 1 work, not by this upgrade.",
    completionConditions: [
      "A dated primary source confirms Quantumglow is active on mainnet.",
    ],
    evidence: [
      {
        type: "specification",
        label: "Quantumglow research post",
        url: "https://www.anza.xyz/blog/quantumglow-will-solana%E2%80%99s-performance-survive-quantum-computing",
        sourceId: "anzaQuantumglow",
        published: "2026-07-30",
        lastVerified: "2026-12-07",
        scope:
          "Design summary; full details are in section 5 of the Alpenglow whitepaper v1.2.",
      },
      {
        type: "testResult",
        label: "Ax-signed votes on the prototype cluster",
        url: "https://www.anza.xyz/blog/solanas-post-quantum-path-in-the-ai-era",
        sourceId: "anzaPostQuantumPath",
        published: "2026-12-03",
        occurred: "2026-12-01",
        lastVerified: "2026-12-07",
        environment: "prototype",
        outcome: "passed",
        scope: "Eight validators reached consensus with Ax-signed votes.",
        limitations:
          "Tests the signature scheme, not the full Quantumglow upgrade. Eight validators cannot show how consensus traffic grows with validator count.",
      },
    ],
    lastUpdated: "2026-12-08",
    lastVerified: "2026-12-07",
  },
  {
    id: "networking-applications",
    track: "consensus",
    title: "Networking and applications",
    summary:
      "Post-quantum signatures for validator networking (gossip, block propagation, connections) and cheaper verification for onchain programs.",
    owner: {
      status: "unconfirmed",
      note: "Anza runs the prototype; SIMD-0579 lists David Rubin (Jump) and two other authors.",
    },
    target: {
      status: "confirmed",
      value: { label: "Q1 2027 for SIMD-0579", lastDay: "2027-03-31" },
      sourceIds: ["foundationPostQuantum"],
    },
    stage: {
      status: "confirmed",
      value: "research",
      sourceIds: ["simd0579"],
    },
    stageNote:
      "SIMD-0579, a Keccak-p[1600] syscall to cut the cost of onchain post-quantum verification, has status Idea.",
    nextStep: {
      status: "confirmed",
      value:
        "Replace the QUIC key exchange and test workloads closer to real traffic.",
      sourceIds: ["anzaPostQuantumPath"],
    },
    protects:
      "Messages between validators, and programs that verify post-quantum signatures onchain.",
    doesNotCover:
      "Bridges and other programs that check signatures themselves; they need their own upgrade path.",
    completionConditions: [
      "Dated primary sources confirm post-quantum networking and SIMD-0579 are active on mainnet.",
    ],
    evidence: [
      {
        type: "specification",
        label: "SIMD-0579: Keccak-p[1600] syscall",
        url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0579-keccak-p1600-syscall.md",
        sourceId: "simd0579",
        published: "2026-07-08",
        lastVerified: "2026-12-07",
        scope: "Proposed syscall. Status: Idea.",
      },
      {
        type: "specification",
        label: "Falcon verification preprint (Firedancer)",
        url: "https://eprint.iacr.org/2026/1539",
        sourceId: "firedancerFalconPreprint",
        published: "2026-07-30",
        lastVerified: "2026-12-07",
        scope: "Fast Falcon signature verification.",
      },
      {
        type: "testResult",
        label: "Post-quantum networking on the prototype cluster",
        url: "https://www.anza.xyz/blog/solanas-post-quantum-path-in-the-ai-era",
        sourceId: "anzaPostQuantumPath",
        published: "2026-12-03",
        occurred: "2026-12-01",
        lastVerified: "2026-12-07",
        environment: "prototype",
        outcome: "passed",
        scope:
          "Gossip and block propagation signed with Falcon-512; validator connections used ML-KEM key exchange.",
        limitations:
          "Private ten-machine prototype. QUIC key exchange not yet replaced.",
      },
    ],
    lastUpdated: "2026-12-08",
    lastVerified: "2026-12-07",
  },
  {
    id: "ecosystem-adoption",
    track: "ecosystem",
    title: "Wallet and app support",
    summary:
      "Each wallet, app, exchange and custodian adds support on its own schedule. Protocol activation does not mean a given product supports registration.",
    owner: {
      status: "confirmed",
      value: "Each product team",
      sourceIds: ["foundationPostQuantum"],
    },
    target: {
      status: "unconfirmed",
      note: "No ecosystem-wide date has been set.",
    },
    stage: {
      status: "unconfirmed",
      note: "Varies by product. See the directory for each capability.",
    },
    nextStep: {
      status: "unconfirmed",
      note: "Depends on published registry integration documentation.",
    },
    protects:
      "Users of a product, once that product supports registration for the accounts it manages.",
    doesNotCover:
      "Products with no recorded evidence. Their status is unknown, not unsupported.",
    completionConditions: [
      "Reported per product and capability. There is no single completion point.",
    ],
    evidence: [],
    lastUpdated: "2026-12-07",
    lastVerified: "2026-12-07",
  },
] as const satisfies readonly Milestone<S>[];

export type QuantumMilestoneId = (typeof QUANTUM_MILESTONES)[number]["id"];

/* ── Planned changes ───────────────────────────────────────────────────── */

/** The two protocol changes, as the Foundation announcement describes them. */
export const QUANTUM_PLANNED_CHANGES = [
  {
    title: "Recovery keys",
    description:
      "Users will be able to pre-register recovery keys under several post-quantum signature schemes. If one scheme breaks, the network will stop accepting it and move to a key the user still holds.",
    milestoneId: "pq-key-registry",
    sourceIds: ["foundationPostQuantum"],
  },
  {
    title: "Quantumglow",
    description:
      "Anza is developing Quantumglow, which replaces the elliptic-curve signatures in consensus with hash-based ones.",
    milestoneId: "quantumglow",
    sourceIds: ["foundationPostQuantum"],
  },
] as const satisfies readonly PlannedChange[];

/* ── Ecosystem directory ───────────────────────────────────────────────── */

export const QUANTUM_DIRECTORY = [
  {
    id: "squads",
    name: "Squads",
    companyId: "squads",
    category: "wallet",
    url: "https://squads.xyz/",
    capabilities: [
      {
        id: "squads-falcon-voting",
        name: "Falcon-512 signing for multisig voting members",
        scope:
          "Post-quantum signatures for the members who vote on Squads multisig transactions.",
        audiences: ["holders", "custodians"],
        track: "ecosystem",
        milestoneId: "ecosystem-adoption",
        implementation: "implemented",
        environment: "mainnet",
        environmentNote: "Reported as a test on mainnet.",
        stage: {
          status: "confirmed",
          value: "testing",
          sourceIds: ["squadsTest"],
        },
        nextStep: {
          status: "unconfirmed",
          note: "No release to users has been announced.",
        },
        protects:
          "Multisig approvals, for members who sign with Falcon-512 keys.",
        reportedBy: {
          sourceId: "squadsTest",
          statement:
            "“Tested and working on Solana mainnet. Post-quantum signing for voting members of your Squads multisig using Falcon-512.”",
        },
        evidence: [
          {
            type: "testResult",
            label: "Mainnet test reported on X",
            url: "https://x.com/gansersol/status/2110056332023714037",
            sourceId: "squadsTest",
            lastVerified: "2026-12-07",
            environment: "mainnet",
            outcome: "passed",
            scope: "A successful test of Falcon-512 signing by voting members.",
            limitations:
              "A test report, not a release. No transaction or program ID is cited.",
          },
        ],
        lastUpdated: "2026-12-07",
        lastVerified: "2026-12-07",
      },
    ],
  },
  {
    id: "blueshift",
    name: "Blueshift",
    companyId: "blueshift",
    category: "infrastructure",
    url: "https://blueshift.gg/",
    capabilities: [
      {
        id: "blueshift-winternitz-vault",
        name: "Winternitz vault",
        scope:
          "A program that holds SOL behind a hash-based one-time signature instead of Ed25519.",
        audiences: ["holders", "developers"],
        track: "ecosystem",
        milestoneId: "ecosystem-adoption",
        implementation: "implemented",
        environment: "unspecified",
        environmentNote:
          "The Foundation described it as shipped and in use. No program ID or cluster is recorded here yet.",
        stage: {
          status: "unconfirmed",
          note: "No deployment record has been checked.",
        },
        nextStep: {
          status: "unconfirmed",
        },
        protects: "SOL deposited in the vault.",
        reportedBy: {
          sourceId: "foundationQuantumReadiness",
          statement:
            "“One of the few quantum-resistant primitives shipped and in use on any major blockchain today.”",
        },
        evidence: [
          {
            type: "code",
            label: "solana-winternitz-vault",
            url: "https://github.com/blueshift-gg/solana-winternitz-vault",
            sourceId: "blueshiftWinternitz",
            lastVerified: "2026-12-07",
            scope: "Source code for the vault program.",
          },
        ],
        lastUpdated: "2026-12-07",
        lastVerified: "2026-12-07",
      },
      {
        id: "blueshift-falcon512",
        name: "Falcon-512 verification for onchain programs",
        scope:
          "A Falcon-512 implementation built for the SVM, for programs such as post-quantum vaults.",
        audiences: ["developers"],
        track: "ecosystem",
        implementation: "implemented",
        environment: "unspecified",
        stage: {
          status: "confirmed",
          value: "implementation",
          sourceIds: ["blueshiftFalcon"],
        },
        nextStep: { status: "unconfirmed" },
        protects:
          "Nothing on its own. Programs that use it can require Falcon-512 signatures.",
        reportedBy: {
          sourceId: "foundationPostQuantum",
          statement:
            "Blueshift published a Falcon implementation for onchain programs on May 2, 2026.",
        },
        evidence: [
          {
            type: "code",
            label: "solana-falcon512",
            url: "https://github.com/blueshift-gg/solana-falcon512",
            sourceId: "blueshiftFalcon",
            lastVerified: "2026-12-07",
            scope: "Library source code.",
          },
        ],
        lastUpdated: "2026-12-07",
        lastVerified: "2026-12-07",
      },
      {
        id: "blueshift-vector-pq",
        name: "Vector: ML-DSA-44 and Winternitz/XMSS rotation",
        scope:
          "Post-quantum signer support in Vector, a program that lets keys other than Ed25519 control Solana accounts.",
        audiences: ["developers", "custodians"],
        track: "ecosystem",
        milestoneId: "ecosystem-adoption",
        implementation: "implemented",
        environment: "mainnet",
        environmentNote:
          "Blueshift lists a canonical Vector program on mainnet.",
        stage: {
          status: "confirmed",
          value: "implementation",
          sourceIds: ["vectorPqPr"],
        },
        nextStep: { status: "unconfirmed" },
        protects:
          "Accounts controlled through Vector by an ML-DSA-44 or Winternitz/XMSS key.",
        reportedBy: {
          sourceId: "foundationPostQuantum",
          statement: "Blueshift added ML-DSA to Vector on September 13, 2026.",
        },
        evidence: [
          {
            type: "code",
            label: "vector #13 (merged)",
            url: "https://github.com/blueshift-gg/vector/pull/13",
            sourceId: "vectorPqPr",
            published: "2026-10-09",
            lastVerified: "2026-12-07",
            scope: "Adds Winternitz/XMSS rotation and ML-DSA-44 signers.",
          },
        ],
        lastUpdated: "2026-12-07",
        lastVerified: "2026-12-07",
        conflict: {
          note: "The Foundation post dates this work September 13, 2026. GitHub shows the pull request opened September 11 and merged October 9.",
          sourceIds: ["foundationPostQuantum", "vectorPqPr"],
        },
      },
    ],
  },
] as const satisfies readonly DirectoryEntry<S>[];

/* ── Audience guidance ─────────────────────────────────────────────────── */

const NOT_PUBLISHED = "not published, and no date has been confirmed.";

export const QUANTUM_AUDIENCE_GUIDANCE = [
  {
    audience: "holders",
    title: "Asset holders",
    actionToday: {
      text: `No action is needed today. ${CURRENT_SAFETY_STATEMENT}`,
      sourceIds: ["foundationPostQuantum"],
    },
    prepareFor: {
      text: "Once the PQ Key Registry is live, your wallet will derive post-quantum keys from the seed phrase you already have and register them. Anza’s design uses a refundable deposit of about 0.0014 SOL, and your address stays the same. If you imported a private key without a seed phrase, a separate migration path is still to be published.",
      sourceIds: ["anzaPostQuantumPath", "foundationPostQuantum"],
    },
    instructions: {
      status: "unpublished",
      note: `Wallet instructions are ${NOT_PUBLISHED}`,
      sourceIds: ["foundationPostQuantum"],
    },
    milestoneIds: ["asset-security-mainnet", "pq-key-registry"],
  },
  {
    audience: "developers",
    title: "Wallets and app developers",
    actionToday: {
      text: "Plan to support backup-key registration and Ed25519-PoKoS proofs. Transaction v1 already fits Falcon, XMSS and the smallest ML-DSA signatures. If your program checks signatures itself, as a bridge does, plan its own upgrade path.",
      sourceIds: ["foundationPostQuantum", "anzaPostQuantumPath"],
    },
    prepareFor: {
      text: "Registration: derive post-quantum keys from the user’s seed phrase, then record a 32-byte commitment to them, signed by the current key. Programs that only check whether an account signed should not notice a switch.",
      sourceIds: ["anzaPostQuantumPath"],
    },
    instructions: {
      status: "unpublished",
      note: `Registry integration docs and a public test cluster are ${NOT_PUBLISHED}`,
      sourceIds: ["anzaPostQuantumPath"],
    },
    resources: [
      {
        label: "Ed25519-PoKoS code",
        url: "https://github.com/anza-xyz/cryptography/tree/master/experimental/ed25519-pokos",
      },
      {
        label: "SIMD-0385: Transaction v1",
        url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0385-transaction-v1.md",
      },
      {
        label: "Blueshift Falcon-512 for programs",
        url: "https://github.com/blueshift-gg/solana-falcon512",
      },
    ],
    milestoneIds: [
      "pq-key-registry",
      "transaction-v1",
      "networking-applications",
    ],
  },
  {
    audience: "exchanges",
    title: "Exchanges",
    actionToday: {
      text: "Plan backup-key registration for the accounts you manage.",
      sourceIds: ["foundationPostQuantum"],
    },
    prepareFor: {
      text: "Registering post-quantum keys for managed accounts once the registry is live, including any keys that were not derived from a seed phrase.",
      sourceIds: ["foundationPostQuantum", "anzaPostQuantumPath"],
    },
    instructions: {
      status: "unpublished",
      note: `Migration guidance for managed accounts is ${NOT_PUBLISHED}`,
    },
    milestoneIds: ["pq-key-registry", "ecosystem-adoption"],
  },
  {
    audience: "custodians",
    title: "Custodians",
    actionToday: {
      text: "Plan backup-key registration for the accounts you manage.",
      sourceIds: ["foundationPostQuantum"],
    },
    prepareFor: {
      text: "Registering post-quantum keys for client accounts once the registry is live. Guidance for keys not derived from a seed phrase is still to be published.",
      sourceIds: ["foundationPostQuantum"],
    },
    instructions: {
      status: "unpublished",
      note: `Migration guidance for managed accounts is ${NOT_PUBLISHED}`,
    },
    milestoneIds: ["pq-key-registry", "ecosystem-adoption"],
  },
  {
    audience: "validators",
    title: "Validators",
    actionToday: {
      text: "No validator action has been announced.",
      sourceIds: ["foundationPostQuantum"],
    },
    prepareFor: {
      text: "Quantumglow replaces BLS12-381 in consensus with a hash-based scheme, targeted for the end of 2027. Anza says post-quantum builds go through the same security program and adversarial test cluster as other Agave releases.",
      sourceIds: ["foundationPostQuantum", "anzaPostQuantumPath"],
    },
    instructions: {
      status: "unpublished",
      note: `Testing and upgrade instructions are ${NOT_PUBLISHED}`,
    },
    resources: [
      {
        label: "Quantumglow research post",
        url: "https://www.anza.xyz/blog/quantumglow-will-solana%E2%80%99s-performance-survive-quantum-computing",
      },
    ],
    milestoneIds: ["quantumglow"],
  },
] as const satisfies readonly AudienceGuidance<S>[];

/* ── Coverage and exceptions ───────────────────────────────────────────── */

export const QUANTUM_COVERAGE = [
  {
    id: "seed-derived",
    title: "Wallets created from a seed phrase",
    status: "designCovered",
    detail:
      "The registry derives post-quantum keys from the existing seed phrase. Ed25519-PoKoS lets holders prove ownership of seed-derived keys even after a curve break.",
    sourceIds: ["anzaPostQuantumPath", "foundationPostQuantum"],
  },
  {
    id: "imported-keys",
    title: "Keys imported without a seed phrase",
    status: "unresolved",
    detail:
      "A separate migration path has been announced but not published. Seed-based proofs do not apply to these keys.",
    sourceIds: ["foundationPostQuantum"],
  },
  {
    id: "programs-checking-signers",
    title: "Programs that only check whether an account signed",
    status: "designCovered",
    detail:
      "Programs see whether an account signed, not the signature, so most should not notice a switch.",
    sourceIds: ["anzaPostQuantumPath"],
  },
  {
    id: "self-verifying",
    title: "Apps and bridges that verify signatures themselves",
    status: "unresolved",
    detail:
      "Not covered by the protocol work. Anza says these will need their own upgrade path and is still working through which programs are affected.",
    sourceIds: ["anzaPostQuantumPath"],
  },
  {
    id: "multisigs",
    title: "Multisigs",
    status: "providerDependent",
    detail:
      "Depends on the multisig program. Squads reports a successful mainnet test of Falcon-512 signing for voting members. No protocol-level multisig guidance has been published.",
    sourceIds: ["squadsTest"],
  },
  {
    id: "hardware-wallets",
    title: "Hardware wallets",
    status: "unresolved",
    detail: "No guidance has been published.",
    sourceIds: [],
  },
  {
    id: "custodial-accounts",
    title: "Custodial and exchange accounts",
    status: "providerDependent",
    detail:
      "Your provider registers keys for the accounts it manages. Ask your provider about its plans; migration guidance for providers is not yet published.",
    sourceIds: ["foundationPostQuantum"],
  },
] as const satisfies readonly CoverageItem<S>[];

/* ── FAQ ───────────────────────────────────────────────────────────────── */

export const QUANTUM_FAQ = [
  {
    id: "safe-today",
    question: "Are my assets safe today?",
    answer: `${CURRENT_SAFETY_STATEMENT} The post-quantum work prepares for a future break in the elliptic-curve cryptography Solana uses now.`,
    sourceIds: ["foundationPostQuantum"],
  },
  {
    id: "action-now",
    question: "Do I need to do anything now?",
    answer:
      "No. Registration is not available yet. When it is, your wallet will handle it, and this page will link the instructions.",
    sourceIds: ["foundationPostQuantum"],
  },
  {
    id: "address-change",
    question: "Will my address change?",
    answer:
      "No, under Anza’s published design. After a switch, the account signs with a registered post-quantum key, keeps its address, and its funds stay where they are.",
    sourceIds: ["anzaPostQuantumPath"],
  },
  {
    id: "registration-cost",
    question: "Will registration cost anything?",
    answer:
      "Anza’s design takes a refundable deposit of about 0.0014 SOL. You can replace or remove the registration at any time.",
    sourceIds: ["anzaPostQuantumPath"],
  },
  {
    id: "missed-registration",
    question: "What if I miss registration?",
    answer:
      "No registration deadline has been announced. If your wallet uses a seed phrase, Ed25519-PoKoS lets you prove ownership even after a curve break. Guidance for other cases is under development.",
    underDevelopment: true,
    sourceIds: ["foundationPostQuantum"],
  },
  {
    id: "scheme-breaks",
    question: "What happens if a signature scheme breaks?",
    answer:
      "The network stops accepting that scheme and moves to another, in the worst case after a coordinated halt. Validators use the registry to match each account to its registered keys. Registering keys under several schemes means an account does not depend on one.",
    sourceIds: ["anzaPostQuantumPath", "foundationPostQuantum"],
  },
  {
    id: "quantumglow",
    question: "What is Quantumglow?",
    answer:
      "Anza’s design for post-quantum consensus. It replaces the BLS12-381 signatures validators use to vote with Ax, a hash-based scheme. It protects consensus, not individual accounts.",
    sourceIds: ["anzaQuantumglow"],
  },
  {
    id: "dates",
    question: "When will this be live?",
    answer:
      "The targets are March 31, 2027 for post-quantum asset security on mainnet and the end of 2027 for post-quantum consensus. These are development targets, not guarantees, and not deadlines for holders.",
    sourceIds: ["foundationPostQuantum", "anzaPostQuantumPath"],
  },
  {
    id: "performance",
    question: "Will post-quantum signatures slow Solana down?",
    answer:
      "Early results are encouraging but limited. A 10-machine private prototype averaged about 18,400 TPS of simple transfers with Falcon-512. That is not a mainnet projection: larger and hash-based schemes cost more, and the test could not show how consensus costs grow with validator count.",
    sourceIds: ["anzaPostQuantumPath"],
  },
  {
    id: "open-questions",
    question: "Which answers are still under development?",
    answer:
      "The migration path for keys imported without a seed phrase, guidance for hardware wallets and multisigs, registry integration docs for wallets, migration guidance for exchanges and custodians, and validator upgrade instructions.",
    underDevelopment: true,
    sourceIds: ["foundationPostQuantum", "anzaPostQuantumPath"],
  },
  {
    id: "scams",
    question:
      "Someone asked for my seed phrase to “quantum-proof” my wallet. Is that real?",
    answer:
      "No. Never share your seed phrase or private key. Registration happens inside your wallet, and no one from Solana will ask for your keys. This page never connects to a wallet.",
    sourceIds: [],
  },
] as const satisfies readonly FaqItem<S>[];

/* ── Updates ───────────────────────────────────────────────────────────── */

export const QUANTUM_UPDATES = [
  {
    date: "2026-12-03",
    title: "Solana shares its plan for post-quantum readiness by March 2027",
    kind: "official",
    sourceId: "foundationPostQuantum",
  },
  {
    date: "2026-12-03",
    title: "Anza details the PQ Key Registry and prototype cluster results",
    kind: "coreDeveloper",
    sourceId: "anzaPostQuantumPath",
  },
  {
    date: "2026-10-13",
    title:
      "Squads, Solana’s largest multisig provider, adds post-quantum signatures in a test",
    kind: "ecosystem",
    sourceId: "foundationPostQuantum",
    url: "https://x.com/gansersol/status/2110056332023714037",
  },
  {
    date: "2026-10-11",
    title:
      "The first prototype Solana cluster runs with post-quantum signatures at 18.5k TPS",
    kind: "coreDeveloper",
    sourceId: "foundationPostQuantum",
  },
  {
    date: "2026-09-15",
    title:
      "Transaction v1 goes live, raising the maximum transaction size from 1,232 B to 4,096 B",
    kind: "official",
    sourceId: "foundationPostQuantum",
    url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0385-transaction-v1.md",
  },
  {
    date: "2026-09-13",
    title: "Blueshift adds ML-DSA to Vector to help secure funds on Solana",
    kind: "ecosystem",
    sourceId: "foundationPostQuantum",
    url: "https://github.com/blueshift-gg/vector/pull/13",
  },
  {
    date: "2026-07-30",
    title: "Firedancer publishes a preprint on efficient Falcon verification",
    kind: "coreDeveloper",
    sourceId: "foundationPostQuantum",
    url: "https://eprint.iacr.org/2026/1539",
  },
  {
    date: "2026-07-30",
    title:
      "Anza publishes Quantumglow, an upgrade to Alpenglow that makes consensus quantum secure",
    kind: "coreDeveloper",
    sourceId: "anzaQuantumglow",
  },
  {
    date: "2026-07-09",
    title:
      "SIMD-0579 proposes a Keccak-p1600 syscall to cut the cost of onchain post-quantum signatures",
    kind: "coreDeveloper",
    sourceId: "foundationPostQuantum",
    url: "https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0579-keccak-p1600-syscall.md",
  },
  {
    date: "2026-05-02",
    title:
      "Blueshift publishes a Falcon implementation for onchain programs, such as a post-quantum vault",
    kind: "ecosystem",
    sourceId: "foundationPostQuantum",
    url: "https://github.com/blueshift-gg/solana-falcon512",
  },
  {
    date: "2026-04-27",
    title: "Solana’s Quantum Readiness",
    kind: "official",
    sourceId: "foundationQuantumReadiness",
  },
  {
    date: "2026-04-08",
    title:
      "Anza creates Ed25519-PoKoS, a zero-knowledge proof of key ownership usable even after a curve break",
    kind: "coreDeveloper",
    sourceId: "foundationPostQuantum",
    url: "https://github.com/anza-xyz/cryptography/tree/master/experimental/ed25519-pokos",
  },
] as const satisfies readonly UpdateItem<S>[];

/* ── Ecosystem spotlight ───────────────────────────────────────────────── */

export const QUANTUM_SPOTLIGHT = {
  eyebrow: "From the ecosystem",
  title: "Check any address with qday",
  description:
    "qday, from Blueshift, checks a Solana address and maps every key that could take control of it, then shows which of those keys a quantum computer could break. It also explains which onchain cryptography stops working on Q-day and how to move funds and authorities behind a post-quantum key with Vector.",
  points: [
    "Paste an address to run a read-only check. No wallet connection.",
    "Covers wallets, multisigs, token mint and freeze authorities, and program upgrade keys.",
    "Vector signers: Falcon-512, ML-DSA-44, MAYO-2, Winternitz and XMSS.",
  ],
  caveat:
    "qday reflects Blueshift’s own analysis and proposals, including a rollback-based recovery plan that is separate from Anza’s PQ Key Registry.",
  cta: {
    label: "Check an address on qday",
    url: "https://quantum.blueshift.gg/",
  },
  sourceId: "blueshiftQday",
} as const satisfies Spotlight<S>;

/* ── Learn and take part ─────────────────────────────────────────────────── */

/** DevRel and cryptographer videos. Empty until published ones are supplied. */
export const QUANTUM_VIDEOS: readonly LearnLink[] = [];

/** Hackathons and campaigns. Add each one when it launches. */
export const QUANTUM_CAMPAIGNS: readonly LearnLink[] = [];

/* ── Links ─────────────────────────────────────────────────────────────── */

/** Existing official channels. No new subscription service. */
export const QUANTUM_UPDATE_CHANNELS = {
  news: "/news",
  newsletter: "/newsletter",
} as const;

export const QUANTUM_TECHNICAL_RESOURCES = [
  "anzaPostQuantumPath",
  "anzaQuantumglow",
  "anzaQuantumAdversary",
  "jumpMigrationPaths",
  "firedancerFalconPreprint",
  "blueshiftQuantumResearch",
  "pokosCode",
  "simd0385",
  "simd0579",
] as const satisfies readonly S[];
