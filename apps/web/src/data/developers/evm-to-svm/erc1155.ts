import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";

export const RESOURCE_CARD_URLS = [
  `${DOCS}/tokens/basics`,
  `${DOCS}/tokens/extensions/group-member`,
  `${DOCS}/tokens/metaplex`,
  "/developers",
] as const;

const BATCH = `const instructions = [
  // Token ID 1: a stackable item with 0 decimals
  getTransferCheckedInstruction({
    source: potionSource,
    mint: potionMint,
    destination: potionDestination,
    authority: sender,
    amount: 50n,
    decimals: 0,
  }),
  // Token ID 2: a unique item
  getTransferCheckedInstruction({
    source: swordSource,
    mint: swordMint,
    destination: swordDestination,
    authority: sender,
    amount: 1n,
    decimals: 0,
  }),
];`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc1155.sections.<id>.<key>`.
export const ERC1155_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-erc1155-defines",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "models" },
    ],
  },
  {
    id: "token-ids-as-mints",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "fanout", key: "mints" },
      { type: "table", key: "kinds" },
    ],
  },
  {
    id: "function-map",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "patterns", key: "map" },
    ],
  },
  {
    id: "batch-transfers",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "typescript", code: BATCH },
      { type: "callout", key: "accounts" },
    ],
  },
  {
    id: "collections-and-metadata",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${DOCS}/tokens/metaplex`,
          `${DOCS}/tokens/extensions/metadata`,
          `${DOCS}/tokens/extensions/group-member`,
        ],
      },
    ],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/erc20`,
          `${MIGRATE}/erc721`,
          `${DOCS}/tokens/basics/transfer-tokens`,
        ],
      },
    ],
  },
];
