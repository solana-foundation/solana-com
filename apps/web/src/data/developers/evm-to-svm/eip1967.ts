import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";

export const RESOURCE_CARD_URLS = [
  `${DOCS}/core/programs/program-deployment`,
  `${DOCS}/programs/verified-builds`,
  `${DOCS}/programs/deploying`,
  "/developers",
] as const;

const UPGRADE = `# Deploy a new build to the same program ID
solana program deploy ./target/deploy/my_program.so --program-id <PROGRAM_ID>

# Hand the upgrade authority to another keypair
solana program set-upgrade-authority <PROGRAM_ID> --new-upgrade-authority <NEW_AUTHORITY_KEYPAIR>

# Make the program immutable
solana program set-upgrade-authority <PROGRAM_ID> --final`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-eip1967.sections.<id>.<key>`.
export const EIP1967_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-eip1967-defines",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
    ],
  },
  {
    id: "upgrades-on-solana",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "fanout", key: "program" },
      { type: "compare", key: "models" },
    ],
  },
  {
    id: "upgrade-a-program",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "bash", code: UPGRADE },
      { type: "callout", key: "authority", tone: "warning" },
    ],
  },
  {
    id: "state-migrations",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "steps", key: "steps" },
    ],
  },
  {
    id: "comparison",
    blocks: [{ type: "table", key: "table" }],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${DOCS}/core/programs/program-deployment`,
          `${DOCS}/programs/verified-builds`,
          `${MIGRATE}/complete-guide#patterns`,
        ],
      },
    ],
  },
];
