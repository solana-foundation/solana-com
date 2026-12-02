import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";

export const RESOURCE_CARD_URLS = [
  `${DOCS}/core/pda`,
  `${DOCS}/core/cpi`,
  `${DOCS}/tokens/advanced/cpi`,
  "/developers",
] as const;

const ACCOUNTS = `#[derive(Accounts)]
pub struct Execute<'info> {
    pub holder: Signer<'info>,

    // Only an NFT qualifies: one unit, no decimals.
    #[account(
        constraint = nft_mint.supply == 1 && nft_mint.decimals == 0 @ WalletError::NotAnNft,
    )]
    pub nft_mint: InterfaceAccount<'info, Mint>,

    // Proves that the signer holds the NFT right now.
    #[account(
        token::mint = nft_mint,
        token::authority = holder,
        constraint = nft_token_account.amount == 1 @ WalletError::NotHolder,
    )]
    pub nft_token_account: InterfaceAccount<'info, TokenAccount>,

    /// CHECK: The NFT's wallet. Only this program can sign for it.
    #[account(seeds = [b"nft-wallet", nft_mint.key().as_ref()], bump)]
    pub nft_wallet: UncheckedAccount<'info>,
}`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc6551.sections.<id>.<key>`.
export const ERC6551_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-erc6551-defines",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
    ],
  },
  {
    id: "pda-per-nft",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "fanout", key: "wallet" },
      { type: "table", key: "pieces" },
    ],
  },
  {
    id: "authorize-the-holder",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "rust", code: ACCOUNTS },
      { type: "prose", key: "signing" },
    ],
  },
  {
    id: "comparison",
    blocks: [{ type: "compare", key: "models" }],
  },
  {
    id: "pitfalls",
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
        urls: [`${DOCS}/core/pda`, `${MIGRATE}/erc721`, `${MIGRATE}/erc4337`],
      },
    ],
  },
];
