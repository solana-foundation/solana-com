import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";

export const NEXT_GUIDE_URL = `${MIGRATE}/erc-standards`;

export const RESOURCE_CARD_URLS = [
  "/developers/docs/quickstart",
  "/developers/docs/core",
  "https://youtu.be/0P8JeL3TURU?feature=shared",
  "/developers",
] as const;

const SOLIDITY_COUNTER = `contract Counter {
    uint256 public count;

    function increment() public {
        count += 1;
    }
}`;

const ANCHOR_COUNTER = `#[program]
pub mod counter {
    use super::*;

    pub fn increment(ctx: Context<Increment>) -> Result<()> {
        let counter = &mut ctx.accounts.counter;
        counter.count = counter.count.checked_add(1).unwrap();
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Increment<'info> {
    #[account(mut)]
    pub counter: Account<'info, Counter>,
}

#[account]
pub struct Counter {
    pub count: u64,
}`;

const SOLIDITY_MAPPING = `mapping(address => uint256) public balances;`;

const ANCHOR_PDA = `#[account(
    init,
    payer = signer,
    space = 8 + Balance::INIT_SPACE,
    seeds = [b"balance", signer.key().as_ref()],
    bump
)]
pub balance: Account<'info, Balance>,`;

const SOLIDITY_VOTING = `contract Voting {
    mapping(bytes32 => uint256) public votesReceived;
    bytes32[] public candidateList;

    constructor(bytes32[] memory candidateNames) {
        candidateList = candidateNames;
    }

    function voteForCandidate(bytes32 candidate) public {
        require(validCandidate(candidate));
        votesReceived[candidate] += 1;
    }

    function validCandidate(bytes32 candidate) public view returns (bool) {
        for (uint256 i = 0; i < candidateList.length; i++) {
            if (candidateList[i] == candidate) return true;
        }
        return false;
    }
}`;

const VOTING_INSTRUCTIONS = `#[program]
pub mod voting {
    use super::*;

    #[access_control(check(&ctx))]
    pub fn init_candidate(
        ctx: Context<InitializeCandidate>,
        _candidate_name: String,
    ) -> Result<()> {
        Ok(())
    }

    pub fn vote_for_candidate(
        ctx: Context<VoteCandidate>,
        _candidate_name: String,
    ) -> Result<()> {
        let candidate = &mut ctx.accounts.candidate;
        candidate.votes_received = candidate.votes_received.checked_add(1).unwrap();
        Ok(())
    }
}`;

const VOTING_ACCOUNT = `#[account]
#[derive(InitSpace)]
pub struct Candidate {
    pub votes_received: u64,
}`;

const VOTING_PDA = `#[derive(Accounts)]
#[instruction(_candidate_name: String)]
pub struct InitializeCandidate<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        init,
        space = 8 + Candidate::INIT_SPACE,
        payer = payer,
        seeds = [_candidate_name.as_bytes().as_ref()],
        bump,
    )]
    pub candidate: Account<'info, Candidate>,
    pub system_program: Program<'info, System>,
}`;

const VOTING_OWNER_CHECK = `const OWNER: &str = "8os8PKYmeVjU1mmwHZZNTEv5hpBXi5VvEKGzykduZAik";

fn check(ctx: &Context<InitializeCandidate>) -> Result<()> {
    require_keys_eq!(
        ctx.accounts.payer.key(),
        OWNER.parse::<Pubkey>().unwrap(),
        OnlyOwnerError::NotOwner
    );
    Ok(())
}`;

// Copy lives in the i18n catalog under
// `developers-evm-to-svm-complete-guide.sections.<id>.<key>`.
export const COMPLETE_GUIDE_SECTIONS: readonly GuideSection[] = [
  {
    id: "at-a-glance",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "map" },
    ],
  },
  {
    id: "mental-model",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "accountModel", key: "model" },
      { type: "prose", key: "counter" },
      {
        type: "codeCompare",
        key: "counterCode",
        samples: [
          { language: "solidity", code: SOLIDITY_COUNTER },
          { language: "rust", code: ANCHOR_COUNTER },
        ],
      },
      { type: "prose", key: "reuse" },
      { type: "fanout", key: "tokenProgram" },
      { type: "code", language: "bash", code: "spl-token create-token" },
    ],
  },
  // Section ids from here to "programs" are redirect targets for the old
  // accounts and smart-contracts guides.
  {
    id: "accounts",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "ethereumTypes" },
      { type: "table", key: "ethereumFields" },
      { type: "prose", key: "solana" },
      { type: "table", key: "solanaFields" },
      { type: "prose", key: "rules" },
      { type: "prose", key: "fieldMapIntro" },
      { type: "table", key: "fieldMap" },
      { type: "prose", key: "abstraction" },
      {
        type: "cards",
        key: "abstractionCards",
        urls: [
          "/developers/docs/core/fees/fee-sponsorship",
          "/developers/docs/core/transactions",
          "/developers/docs/core/pda",
        ],
      },
      { type: "callout", key: "abstractionLimit" },
    ],
  },
  {
    id: "programs",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "execution" },
      { type: "prose", key: "properties" },
      { type: "prose", key: "native" },
      { type: "prose", key: "writing" },
      { type: "table", key: "layout" },
      { type: "prose", key: "deploying" },
      { type: "table", key: "clusters" },
      {
        type: "code",
        language: "bash",
        code: "solana program deploy <PROGRAM_FILEPATH>",
      },
      { type: "prose", key: "upgrading" },
      {
        type: "code",
        language: "bash",
        code: "solana program set-upgrade-authority <PROGRAM_ADDRESS> --final",
      },
    ],
  },
  {
    id: "transactions",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "transaction", key: "anatomy" },
      { type: "compare", key: "differences" },
      { type: "prose", key: "lifecycle" },
      { type: "flow", key: "lifecycleFlow" },
      { type: "callout", key: "commitment" },
      { type: "prose", key: "cpi" },
    ],
  },
  {
    id: "fees",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "stats", key: "parts" },
      { type: "prose", key: "localMarkets" },
    ],
  },
  {
    id: "limits",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "stats", key: "caps" },
      { type: "prose", key: "reentrancy" },
    ],
  },
  {
    id: "tooling",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "tools" },
      { type: "prose", key: "languages" },
      { type: "table", key: "sdks" },
      { type: "prose", key: "source" },
    ],
  },
  {
    id: "patterns",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "patterns", key: "map" },
      { type: "prose", key: "pda" },
      {
        type: "codeCompare",
        key: "pdaCode",
        samples: [
          { language: "solidity", code: SOLIDITY_MAPPING },
          { language: "rust", code: ANCHOR_PDA },
        ],
      },
    ],
  },
  {
    id: "port-a-contract",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "solidity", code: SOLIDITY_VOTING },
      {
        type: "steps",
        key: "steps",
        code: {
          0: { language: "rust", code: VOTING_INSTRUCTIONS },
          1: { language: "rust", code: VOTING_ACCOUNT },
          2: { language: "rust", code: VOTING_PDA },
          3: { language: "rust", code: VOTING_OWNER_CHECK },
        },
      },
      { type: "callout", key: "viewFunctions" },
    ],
  },
  {
    id: "security",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "checklist", key: "checks" },
    ],
  },
  // The old consensus and client-differences guides redirect to these two.
  {
    id: "consensus",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "stats", key: "finality" },
      { type: "prose", key: "ethereum" },
      { type: "prose", key: "solana" },
      { type: "flow", key: "votor" },
      { type: "prose", key: "history" },
      { type: "callout", key: "commitment" },
      { type: "table", key: "comparison" },
    ],
  },
  {
    id: "clients-and-nodes",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "clientModel" },
      { type: "prose", key: "clients" },
      { type: "table", key: "clientList" },
      { type: "prose", key: "nodes" },
      { type: "table", key: "nodeTypes" },
      { type: "prose", key: "rpc" },
    ],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/erc-standards`,
          `${MIGRATE}/erc20`,
          "/developers/docs/quickstart",
        ],
      },
    ],
  },
];
