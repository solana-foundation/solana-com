import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const TOKENS = "/developers/docs/tokens";

export const RESOURCE_CARD_URLS = [
  `${TOKENS}/quickstart`,
  `${TOKENS}/extensions`,
  "/developers/docs/core",
  "/developers",
] as const;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc-standards.sections.<id>.<key>`.
export const ERC_STANDARDS_SECTIONS: readonly GuideSection[] = [
  {
    id: "how-standards-differ",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "models" },
      { type: "fanout", key: "tokenProgram" },
    ],
  },
  {
    id: "standards-with-guides",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "table" },
    ],
  },
  {
    id: "more-standards",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "patterns", key: "map" },
    ],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/complete-guide`,
          `${MIGRATE}/erc20`,
          `${TOKENS}/quickstart`,
        ],
      },
    ],
  },
];
