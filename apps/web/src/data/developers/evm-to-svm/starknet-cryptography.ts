import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";

export const NEXT_GUIDE_URL = `${MIGRATE}/starknet`;

export const RESOURCE_CARD_URLS = [
  "/developers/docs/core/programs/precompiles",
  "/developers/docs/core/programs/syscall-reference",
  "/developers/docs/frontend/messages-and-auth",
] as const;

// Copy lives in the i18n catalog under
// `developers-chain-migration-starknet-cryptography.sections.<id>.<key>`.
export const CRYPTOGRAPHY_SECTIONS: readonly GuideSection[] = [
  {
    id: "at-a-glance",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "map" },
    ],
  },
  {
    id: "signing-model",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "compare" },
      { type: "callout", key: "wallets" },
    ],
  },
  {
    id: "verify-in-program",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
      { type: "table", key: "precompiles" },
      { type: "callout", key: "checks", tone: "warning" },
    ],
  },
  {
    id: "messages",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "compare" },
    ],
  },
  {
    id: "starknet-signatures",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "callout", key: "attest" },
    ],
  },
  {
    id: "hashes",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "map" },
      { type: "callout", key: "recompute", tone: "warning" },
    ],
  },
  {
    id: "curves",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "map" },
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
          `${MIGRATE}/starknet`,
          `${MIGRATE}/starknet/privacy`,
          `${MIGRATE}/eip712`,
        ],
      },
    ],
  },
];
