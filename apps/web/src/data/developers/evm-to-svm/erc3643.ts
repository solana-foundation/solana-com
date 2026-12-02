import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";
const EXTENSIONS = `${DOCS}/tokens/extensions`;

export const RESOURCE_CARD_URLS = [
  `${EXTENSIONS}/transfer-hook`,
  `${DOCS}/tokenization/token-acl`,
  `${DOCS}/tokenization/compliance`,
  "/developers",
] as const;

const CREATE_MINT = `spl-token --program-id TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb create-token \\
  --transfer-hook <HOOK_PROGRAM_ID> \\
  --enable-permanent-delegate \\
  --enable-freeze`;

const HOOK_EXECUTE = `// The token program calls this instruction on every transfer of the mint.
#[instruction(discriminator = ExecuteInstruction::SPL_DISCRIMINATOR_SLICE)]
pub fn transfer_hook(ctx: Context<TransferHook>, _amount: u64) -> Result<()> {
    // Reject direct calls: the flag is set only while a transfer is running.
    assert_is_transferring(&ctx)?;

    let allowlist = &ctx.accounts.allowlist;
    let sender = ctx.accounts.source_token.owner;
    let recipient = ctx.accounts.destination_token.owner;

    require!(allowlist.allowed.contains(&sender), HookError::SenderNotAllowed);
    require!(allowlist.allowed.contains(&recipient), HookError::RecipientNotAllowed);
    Ok(())
}`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-erc3643.sections.<id>.<key>`.
export const ERC3643_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-erc3643-defines",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "cards", key: "pillars", urls: [] },
    ],
  },
  {
    id: "feature-map",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "patterns", key: "map" },
    ],
  },
  {
    id: "transfer-flow",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
    ],
  },
  {
    id: "choose-an-approach",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${EXTENSIONS}/default-state`,
          `${EXTENSIONS}/transfer-hook`,
          `${DOCS}/tokenization/token-acl`,
          `${DOCS}/tokenization/compliance/attestation-based-compliance`,
        ],
      },
    ],
  },
  {
    id: "build-it",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "steps",
        key: "steps",
        code: {
          0: { language: "rust", code: HOOK_EXECUTE },
          1: { language: "bash", code: CREATE_MINT },
        },
      },
      { type: "callout", key: "scale", tone: "warning" },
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
          `${MIGRATE}/erc20#token-extensions`,
          `${EXTENSIONS}/transfer-hook`,
          `${DOCS}/tokenization/token-acl`,
        ],
      },
    ],
  },
];
