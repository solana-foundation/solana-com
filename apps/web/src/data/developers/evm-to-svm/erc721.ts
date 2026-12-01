import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const TOKENS = "/developers/docs/tokens";
const METAPLEX = "https://www.metaplex.com/docs";

export const RESOURCE_CARD_URLS = [
  `${TOKENS}/metaplex`,
  `${METAPLEX}/smart-contracts/core`,
  `${TOKENS}/extensions/dynamic-metadata-nft`,
  "/developers",
] as const;

const READ_NFT = `import { address, createSolanaRpc } from "@solana/kit";
import { fetchToken } from "@solana-program/token";
import { fetchMetadataFromSeeds } from "@metaplex-foundation/mpl-token-metadata-kit";

const rpc = createSolanaRpc("<RPC_PROVIDER_URL>");
const mint = address("<NFT_MINT_ADDRESS>");

// name(), symbol(), and tokenURI()
const metadata = await fetchMetadataFromSeeds(rpc, { mint });
console.log(metadata.data.name, metadata.data.symbol, metadata.data.uri);

// ownerOf(): the owner of the token account that holds the single unit
const { value } = await rpc.getTokenLargestAccounts(mint).send();
const [largest] = value;
if (largest?.amount !== "1") throw new Error("No token account holds this NFT");
const tokenAccount = await fetchToken(rpc, largest.address);
console.log(tokenAccount.data.owner);`;

const TRANSFER_NFT = `getTransferCheckedInstruction({
  source, // the current holder's token account
  mint,
  destination, // the recipient's token account
  authority: holder,
  amount: 1n,
  decimals: 0,
});`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc721.sections.<id>.<key>`.
export const ERC721_SECTIONS: readonly GuideSection[] = [
  {
    id: "how-nfts-work",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "pieces" },
    ],
  },
  {
    id: "standards",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${TOKENS}/metaplex`,
          `${METAPLEX}/smart-contracts/core`,
          `${METAPLEX}/smart-contracts/bubblegum-v2`,
          `${TOKENS}/extensions/dynamic-metadata-nft`,
        ],
      },
      { type: "prose", key: "scope" },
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
    id: "mint-an-nft",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "steps", key: "steps" },
    ],
  },
  {
    id: "read-nft-data",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "typescript", code: READ_NFT },
      { type: "callout", key: "indexing" },
    ],
  },
  {
    id: "transfer",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "typescript", code: TRANSFER_NFT },
      { type: "callout", key: "programmable", tone: "warning" },
      { type: "prose", key: "approvals" },
    ],
  },
  {
    id: "tradeoffs",
    blocks: [{ type: "compare", key: "models" }],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/erc20`,
          `${TOKENS}/metaplex`,
          `${MIGRATE}/complete-guide`,
        ],
      },
    ],
  },
];
