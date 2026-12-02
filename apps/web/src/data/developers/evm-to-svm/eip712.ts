import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";

export const RESOURCE_CARD_URLS = [
  `${DOCS}/frontend/messages-and-auth`,
  `${DOCS}/core/instructions/instruction-introspection`,
  `${DOCS}/core/transactions/durable-nonces`,
  "/developers",
] as const;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-eip712.sections.<id>.<key>`.
export const EIP712_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-eip712-defines",
    blocks: [{ type: "prose", key: "intro" }],
  },
  {
    id: "signing-on-solana",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "models" },
      { type: "table", key: "table" },
    ],
  },
  {
    id: "verify-offchain",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
    ],
  },
  {
    id: "verify-onchain",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
      { type: "callout", key: "program", tone: "warning" },
    ],
  },
  {
    id: "message-design",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "checklist", key: "checks" },
    ],
  },
  {
    id: "contract-signatures",
    blocks: [{ type: "prose", key: "intro" }],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${DOCS}/frontend/messages-and-auth`,
          `${MIGRATE}/eip2612`,
          `${MIGRATE}/erc4337`,
        ],
      },
    ],
  },
];
