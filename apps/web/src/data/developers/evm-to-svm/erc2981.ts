import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";
const METAPLEX = "https://www.metaplex.com/docs";

export const RESOURCE_CARD_URLS = [
  `${DOCS}/tokens/metaplex`,
  `${METAPLEX}/smart-contracts/token-metadata/pnfts`,
  `${METAPLEX}/smart-contracts/core`,
  "/developers",
] as const;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc2981.sections.<id>.<key>`.
export const ERC2981_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-erc2981-defines",
    blocks: [{ type: "prose", key: "intro" }],
  },
  {
    id: "royalty-data",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "fields" },
    ],
  },
  {
    id: "enforcement",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${DOCS}/tokens/metaplex`,
          `${METAPLEX}/smart-contracts/token-metadata/pnfts`,
          `${METAPLEX}/smart-contracts/core`,
          `${DOCS}/tokens/extensions/transfer-hook`,
        ],
      },
      { type: "callout", key: "fees", tone: "warning" },
    ],
  },
  {
    id: "payment-flow",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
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
          `${MIGRATE}/erc721`,
          `${DOCS}/tokens/metaplex`,
          `${MIGRATE}/erc-standards`,
        ],
      },
    ],
  },
];
