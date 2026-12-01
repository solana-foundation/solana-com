import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";

export const RESOURCE_CARD_URLS = [
  `${DOCS}/core/fees/fee-sponsorship`,
  `${DOCS}/tools/kora`,
  `${DOCS}/core/pda`,
  "/developers",
] as const;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc4337.sections.<id>.<key>`.
export const ERC4337_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-erc4337-adds",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
    ],
  },
  {
    id: "solana-equivalents",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "patterns", key: "map" },
    ],
  },
  {
    id: "sponsor-fees",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
      { type: "callout", key: "checks", tone: "warning" },
    ],
  },
  {
    id: "smart-wallets",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "fanout", key: "wallet" },
      { type: "prose", key: "rules" },
      { type: "callout", key: "limit" },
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
          `${MIGRATE}/complete-guide#accounts`,
          `${DOCS}/core/fees/fee-sponsorship`,
          `${MIGRATE}/eip2612`,
        ],
      },
    ],
  },
];
