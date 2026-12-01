import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const TOKENS = "/developers/docs/tokens";

export const RESOURCE_CARD_URLS = [
  `${TOKENS}/quickstart`,
  `${TOKENS}/basics`,
  `${TOKENS}/extensions`,
  "/developers",
] as const;

const CREATE_TOKEN = `spl-token create-token
spl-token create-account <MINT_ADDRESS>
spl-token mint <MINT_ADDRESS> 100`;

const READ_TOKEN = `import { address, createSolanaRpc } from "@solana/kit";
import {
  fetchMint,
  findAssociatedTokenPda,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

const rpc = createSolanaRpc("https://api.devnet.solana.com");
const mint = address("<MINT_ADDRESS>");
const owner = address("<WALLET_ADDRESS>");

// decimals() and totalSupply()
const { data } = await fetchMint(rpc, mint);
console.log(data.decimals, data.supply);

// balanceOf(owner)
const [tokenAccount] = await findAssociatedTokenPda({
  owner,
  mint,
  tokenProgram: TOKEN_PROGRAM_ADDRESS,
});
const { value } = await rpc.getTokenAccountBalance(tokenAccount).send();
console.log(value.amount);`;

const READ_METADATA = `import { fetchMetadataFromSeeds } from "@metaplex-foundation/mpl-token-metadata-kit";

// name() and symbol()
const metadata = await fetchMetadataFromSeeds(rpc, { mint });
console.log(metadata.data.name, metadata.data.symbol);`;

const TRANSFER = `const [source] = await findAssociatedTokenPda({
  owner: sender.address,
  mint,
  tokenProgram: TOKEN_PROGRAM_ADDRESS,
});
const [destination] = await findAssociatedTokenPda({
  owner: recipient,
  mint,
  tokenProgram: TOKEN_PROGRAM_ADDRESS,
});

const instructions = [
  // Creates the recipient's token account only if it does not exist yet.
  getCreateAssociatedTokenIdempotentInstruction({
    payer: sender,
    ata: destination,
    owner: recipient,
    mint,
  }),
  getTransferCheckedInstruction({
    source,
    mint,
    destination,
    authority: sender,
    amount: 1_000_000n, // 1 token with 6 decimals
    decimals: 6,
  }),
];`;

const APPROVE = `const approve = getApproveCheckedInstruction({
  source, // the sender's token account
  mint,
  delegate, // address allowed to spend
  owner: sender, // the token account owner signs the approval
  amount: 1_000_000n,
  decimals: 6,
});`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc20.sections.<id>.<key>`.
export const ERC20_SECTIONS: readonly GuideSection[] = [
  {
    id: "how-tokens-work",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "accountModel", key: "model" },
      { type: "prose", key: "accounts" },
    ],
  },
  {
    id: "create-a-token",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "bash", code: CREATE_TOKEN },
      { type: "table", key: "steps" },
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
    id: "read-token-data",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "typescript", code: READ_TOKEN },
      { type: "prose", key: "metadata" },
      { type: "code", language: "typescript", code: READ_METADATA },
    ],
  },
  {
    id: "transfer",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
      { type: "code", language: "typescript", code: TRANSFER },
      { type: "callout", key: "amounts" },
    ],
  },
  {
    id: "approvals",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "models" },
      { type: "code", language: "typescript", code: APPROVE },
      { type: "prose", key: "revoke" },
    ],
  },
  {
    id: "token-extensions",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${TOKENS}/extensions/metadata`,
          `${TOKENS}/extensions/transfer-fees`,
          `${TOKENS}/extensions/transfer-hook`,
          `${TOKENS}/extensions/permanent-delegate`,
          `${TOKENS}/extensions/pausable`,
          `${TOKENS}/extensions/non-transferrable-tokens`,
        ],
      },
      { type: "callout", key: "choose", tone: "warning" },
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
          `${TOKENS}/quickstart`,
          `${MIGRATE}/erc721`,
          `${MIGRATE}/erc3643`,
        ],
      },
    ],
  },
];
