import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";

export const RESOURCE_CARD_URLS = [
  `${DOCS}/core/pda`,
  `${DOCS}/tokens/advanced/cpi`,
  `${DOCS}/tokens/basics`,
  "/developers",
] as const;

const DEPOSIT = `pub fn deposit(ctx: Context<Deposit>, assets: u64) -> Result<()> {
    require!(assets > 0, VaultError::ZeroAmount);

    // Use the total the vault tracks, not the live token balance, so tokens
    // sent straight to the vault cannot change the share price.
    let supply = ctx.accounts.share_mint.supply as u128;
    let total_assets = ctx.accounts.vault_state.total_assets as u128;
    let shares = if supply == 0 {
        assets
    } else {
        // Integer division rounds down, in the vault's favor.
        (assets as u128)
            .checked_mul(supply)
            .and_then(|value| value.checked_div(total_assets))
            .and_then(|value| u64::try_from(value).ok())
            .ok_or(VaultError::MathOverflow)?
    };
    require!(shares > 0, VaultError::ZeroShares);

    // Move the assets in. The depositor's signature authorizes the transfer.
    transfer_checked(
        CpiContext::new(
            ctx.accounts.token_program.key(),
            TransferChecked {
                from: ctx.accounts.depositor_token_account.to_account_info(),
                mint: ctx.accounts.asset_mint.to_account_info(),
                to: ctx.accounts.vault_token_account.to_account_info(),
                authority: ctx.accounts.depositor.to_account_info(),
            },
        ),
        assets,
        ctx.accounts.asset_mint.decimals,
    )?;

    // Mint shares. This vault's PDA signs as the share mint's authority.
    let vault_key = ctx.accounts.vault_state.key();
    let signer_seeds: &[&[&[u8]]] = &[&[
        b"vault-authority",
        vault_key.as_ref(),
        &[ctx.accounts.vault_state.authority_bump],
    ]];
    mint_to(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.key(),
            MintTo {
                mint: ctx.accounts.share_mint.to_account_info(),
                to: ctx.accounts.depositor_share_account.to_account_info(),
                authority: ctx.accounts.vault_authority.to_account_info(),
            },
            signer_seeds,
        ),
        shares,
    )?;

    let vault_state = &mut ctx.accounts.vault_state;
    vault_state.total_assets = vault_state
        .total_assets
        .checked_add(assets)
        .ok_or(VaultError::MathOverflow)?;
    Ok(())
}`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc4626.sections.<id>.<key>`.
export const ERC4626_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-erc4626-defines",
    blocks: [{ type: "prose", key: "intro" }],
  },
  {
    id: "vault-accounts",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "fanout", key: "vault" },
      { type: "table", key: "pieces" },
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
    id: "deposit-and-redeem",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "depositFlow" },
      { type: "code", language: "rust", code: DEPOSIT },
      { type: "prose", key: "redeem" },
      { type: "flow", key: "redeemFlow" },
    ],
  },
  {
    id: "design-differences",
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
        urls: [
          `${MIGRATE}/erc20`,
          `${DOCS}/tokens/advanced/cpi`,
          `${MIGRATE}/complete-guide#security`,
        ],
      },
    ],
  },
];
