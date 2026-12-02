import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";

export const NEXT_GUIDE_URL = `${MIGRATE}/starknet/cryptography`;

export const RESOURCE_CARD_URLS = [
  "/developers/docs/tokens/extensions/confidential-transfer",
  "https://www.helius.dev/docs/privacy",
  "https://github.com/solana-foundation/noir-examples",
] as const;

const SUNSPOT_FLOW = `# Compile the circuit and solve a witness with Noir
nargo compile
nargo execute

# Convert the circuit, then generate proving and verifying keys
sunspot compile target/my_circuit.json
sunspot setup target/my_circuit.ccs

# Prove, then check the proof locally
sunspot prove target/my_circuit.json target/my_circuit.gz \\
  target/my_circuit.ccs target/my_circuit.pk
sunspot verify target/my_circuit.vk target/my_circuit.proof \\
  target/my_circuit.pw

# Build the verifier program and deploy it
sunspot deploy target/my_circuit.vk
solana program deploy target/my_circuit.so`;

// Copy lives in the i18n catalog under
// `developers-chain-migration-starknet-privacy.sections.<id>.<key>`.
export const PRIVACY_SECTIONS: readonly GuideSection[] = [
  {
    id: "at-a-glance",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "map" },
    ],
  },
  {
    id: "encrypted-balances",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "compare" },
      { type: "flow", key: "flow" },
      { type: "prose", key: "links" },
    ],
  },
  {
    id: "shielded-pools",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "options" },
      { type: "callout", key: "trust", tone: "warning" },
      { type: "prose", key: "rings" },
      { type: "compare", key: "compare" },
      { type: "prose", key: "shadow" },
      { type: "prose", key: "build" },
    ],
  },
  {
    id: "noir",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "compare" },
      { type: "code", language: "bash", code: SUNSPOT_FLOW },
      { type: "callout", key: "setup", tone: "warning" },
    ],
  },
  {
    id: "stark-proofs",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          "https://github.com/Lightprotocol/groth16-solana",
          "/developers/docs/core/programs/syscall-reference",
        ],
      },
    ],
  },
  {
    id: "checklist",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "checklist", key: "checks" },
    ],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/starknet/cryptography`,
          `${MIGRATE}/starknet`,
          "/developers/docs/tokens/extensions/confidential-transfer",
        ],
      },
    ],
  },
];
