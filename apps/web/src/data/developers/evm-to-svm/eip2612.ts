import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";
const DOCS = "/developers/docs";

export const RESOURCE_CARD_URLS = [
  `${DOCS}/tokens/basics/approve-delegate`,
  `${DOCS}/core/fees/fee-sponsorship`,
  `${DOCS}/core/transactions/partial-signing`,
  "/developers",
] as const;

const APPROVE_AND_ACT = `const instructions = [
  // Lets the vault's PDA pull up to 1 token from the user's token account.
  getApproveCheckedInstruction({
    source: userTokenAccount,
    mint,
    delegate: vaultAuthority,
    owner: user,
    amount: 1_000_000n,
    decimals: 6,
  }),
  // Your program's instruction, which spends the allowance in the same transaction.
  depositInstruction,
];`;

const SPONSORED = `const message = pipe(
  createTransactionMessage({ version: 0 }),
  // The sponsor pays the fee. The user only authorizes the instructions.
  (m) => setTransactionMessageFeePayerSigner(sponsor, m),
  (m) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, m),
  (m) => appendTransactionMessageInstructions(instructions, m),
);

// Signs with every signer attached to the message: the user and the sponsor.
const transaction = await signTransactionMessageWithSigners(message);`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-eip2612.sections.<id>.<key>`.
export const EIP2612_SECTIONS: readonly GuideSection[] = [
  {
    id: "what-permit-solves",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "flows" },
    ],
  },
  {
    id: "solana-equivalents",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${DOCS}/core/transactions`,
          `${DOCS}/core/fees/fee-sponsorship`,
          `${DOCS}/tokens/basics/approve-delegate`,
        ],
      },
      { type: "table", key: "table" },
    ],
  },
  {
    id: "approve-and-act",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "typescript", code: APPROVE_AND_ACT },
      { type: "callout", key: "skipApproval" },
    ],
  },
  {
    id: "sponsored-transactions",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "flow" },
      { type: "code", language: "typescript", code: SPONSORED },
    ],
  },
  {
    id: "offchain-signatures",
    blocks: [{ type: "prose", key: "intro" }],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/erc20#approvals`,
          `${MIGRATE}/erc4337`,
          `${DOCS}/core/fees/fee-sponsorship`,
        ],
      },
    ],
  },
];
