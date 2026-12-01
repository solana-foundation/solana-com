import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";

const EXTENSIONS = `${DOCS}/tokens/extensions`;

export const RESOURCE_CARD_URLS = [
  `${EXTENSIONS}/non-transferrable-tokens`,
  `${EXTENSIONS}/permanent-delegate`,
  `${EXTENSIONS}/metadata`,
  "/developers",
] as const;

const CREATE = `spl-token --program-id TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb create-token \\
  --decimals 0 \\
  --enable-non-transferable`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc5192.sections.<id>.<key>`.
export const ERC5192_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-erc5192-defines",
    blocks: [{ type: "prose", key: "intro" }],
  },
  {
    id: "non-transferable-extension",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "models" },
      { type: "code", language: "bash", code: CREATE },
    ],
  },
  {
    id: "lifecycle",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
      { type: "table", key: "actions" },
    ],
  },
  {
    id: "design-choices",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${EXTENSIONS}/permanent-delegate`,
          `${EXTENSIONS}/metadata`,
          `${EXTENSIONS}/default-state`,
        ],
      },
      { type: "callout", key: "fixed", tone: "warning" },
    ],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${EXTENSIONS}/non-transferrable-tokens`,
          `${MIGRATE}/erc721`,
          `${MIGRATE}/erc3643`,
        ],
      },
    ],
  },
];
