import type { GuideSection } from "@/app/[locale]/developers/migrate-to-solana/components/migration-guide-blocks";

const MIGRATE = "/developers/migrate-to-solana";

export const NEXT_GUIDE_URL = `${MIGRATE}/starknet/privacy`;

export const RESOURCE_CARD_URLS = [
  "/developers/docs/quickstart",
  "/developers/docs/core",
  "/developers/docs/programs/anchor",
  "/developers",
] as const;

const CAIRO_COUNTER = `#[starknet::interface]
trait ICounter<TContractState> {
    fn increment(ref self: TContractState);
    fn get(self: @TContractState) -> u128;
}

#[starknet::contract]
mod Counter {
    use starknet::storage::{
        StoragePointerReadAccess, StoragePointerWriteAccess,
    };

    #[storage]
    struct Storage {
        count: u128,
    }

    #[abi(embed_v0)]
    impl CounterImpl of super::ICounter<ContractState> {
        fn increment(ref self: ContractState) {
            self.count.write(self.count.read() + 1);
        }
        fn get(self: @ContractState) -> u128 {
            self.count.read()
        }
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

const CAIRO_MAP = `#[storage]
struct Storage {
    balances: Map<ContractAddress, u256>,
}

// write
self.balances.entry(get_caller_address()).write(amount);
// read
self.balances.entry(address).read()`;

const ANCHOR_PDA = `#[account(
    init,
    payer = signer,
    space = 8 + Balance::INIT_SPACE,
    seeds = [b"balance", signer.key().as_ref()],
    bump
)]
pub balance: Account<'info, Balance>,`;

const CAIRO_DISPATCHER = `let token = IERC20Dispatcher { contract_address: token_address };
token.transfer_from(get_caller_address(), recipient, amount);`;

const ANCHOR_CPI = `let cpi_accounts = TransferChecked {
    from: ctx.accounts.from.to_account_info(),
    mint: ctx.accounts.mint.to_account_info(),
    to: ctx.accounts.to.to_account_info(),
    authority: ctx.accounts.owner.to_account_info(),
};
let cpi_ctx = CpiContext::new(ctx.accounts.token_program.key(), cpi_accounts);
token_interface::transfer_checked(cpi_ctx, amount, ctx.accounts.mint.decimals)?;`;

const STARKNET_DEPLOY = `scarb build

# Declare the class, then deploy an instance of it
sncast --account my_account declare \\
  --network sepolia \\
  --contract-name Counter
sncast --account my_account deploy \\
  --network sepolia \\
  --class-hash <CLASS_HASH>`;

const SOLANA_DEPLOY = `anchor build

# Deploy the program once
anchor program deploy --provider.cluster devnet`;

const KIT_SPONSORED = `// The fee payer signs and pays for every transaction this client sends
const client = await createClient()
  .use(payer(feePayer))
  .use(solanaRpc({ rpcUrl, rpcSubscriptionsUrl }))
  .use(tokenProgram());

// Two instructions in one atomic transaction: create a mint, then mint to the sender
const createMintIx = await client.token.instructions.createMint({
  newMint: mint,
  decimals: 2,
  mintAuthority: sender.address,
});
const mintToSenderIx = await client.token.instructions.mintToATA({
  mint: mint.address,
  owner: sender.address,
  mintAuthority: sender,
  amount: 100n,
  decimals: 2,
});

await client.sendTransaction([createMintIx, mintToSenderIx]);`;

const CAIRO_VOTING = `#[starknet::interface]
trait IVoting<TContractState> {
    fn add_candidate(ref self: TContractState, name: felt252);
    fn vote(ref self: TContractState, name: felt252);
    fn votes(self: @TContractState, name: felt252) -> u64;
}

#[starknet::contract]
mod Voting {
    use starknet::storage::{
        Map, StoragePathEntry, StoragePointerReadAccess,
        StoragePointerWriteAccess,
    };
    use starknet::{ContractAddress, get_caller_address};

    #[storage]
    struct Storage {
        owner: ContractAddress,
        is_candidate: Map<felt252, bool>,
        votes: Map<felt252, u64>,
    }

    #[constructor]
    fn constructor(ref self: ContractState, owner: ContractAddress) {
        self.owner.write(owner);
    }

    #[abi(embed_v0)]
    impl VotingImpl of super::IVoting<ContractState> {
        fn add_candidate(ref self: ContractState, name: felt252) {
            assert(get_caller_address() == self.owner.read(), 'Only owner');
            self.is_candidate.entry(name).write(true);
        }

        fn vote(ref self: ContractState, name: felt252) {
            assert(self.is_candidate.entry(name).read(), 'Unknown candidate');
            let count = self.votes.entry(name).read();
            self.votes.entry(name).write(count + 1);
        }

        fn votes(self: @ContractState, name: felt252) -> u64 {
            self.votes.entry(name).read()
        }
    }
}`;

const VOTING_INSTRUCTIONS = `#[program]
pub mod voting {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        ctx.accounts.config.owner = ctx.accounts.owner.key();
        Ok(())
    }

    pub fn add_candidate(_ctx: Context<AddCandidate>, _name: String) -> Result<()> {
        Ok(())
    }

    pub fn vote(ctx: Context<Vote>, _name: String) -> Result<()> {
        let candidate = &mut ctx.accounts.candidate;
        candidate.votes = candidate.votes.checked_add(1).unwrap();
        Ok(())
    }
}`;

const VOTING_STATE = `#[account]
#[derive(InitSpace)]
pub struct Config {
    pub owner: Pubkey,
}

#[account]
#[derive(InitSpace)]
pub struct Candidate {
    pub votes: u64,
}`;

const VOTING_INITIALIZE = `#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        init,
        payer = owner,
        space = 8 + Config::INIT_SPACE,
        seeds = [b"config"],
        bump
    )]
    pub config: Account<'info, Config>,
    pub system_program: Program<'info, System>,
}`;

const VOTING_ADD_CANDIDATE = `#[derive(Accounts)]
#[instruction(name: String)]
pub struct AddCandidate<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(seeds = [b"config"], bump, has_one = owner)]
    pub config: Account<'info, Config>,

    #[account(
        init,
        payer = owner,
        space = 8 + Candidate::INIT_SPACE,
        seeds = [b"candidate", name.as_bytes()],
        bump
    )]
    pub candidate: Account<'info, Candidate>,
    pub system_program: Program<'info, System>,
}`;

const VOTING_VOTE = `#[derive(Accounts)]
#[instruction(name: String)]
pub struct Vote<'info> {
    #[account(mut, seeds = [b"candidate", name.as_bytes()], bump)]
    pub candidate: Account<'info, Candidate>,
}`;

const VOTING_TEST = `anchor build
anchor test`;

const SNFORGE_TEST = `use snforge_std::{
    ContractClassTrait, DeclareResultTrait, declare, start_cheat_caller_address,
    stop_cheat_caller_address,
};
use starknet::ContractAddress;
use voting::{IVotingDispatcher, IVotingDispatcherTrait};

#[test]
fn owner_adds_a_candidate_and_anyone_votes() {
    let owner: ContractAddress = 'owner'.try_into().unwrap();
    let contract = declare("Voting").unwrap().contract_class();
    let (address, _) = contract.deploy(@array![owner.into()]).unwrap();
    let voting = IVotingDispatcher { contract_address: address };

    // Pretend the next calls come from the owner
    start_cheat_caller_address(address, owner);
    voting.add_candidate('alice');
    stop_cheat_caller_address(address);

    voting.vote('alice');
    assert(voting.votes('alice') == 1, 'wrong count');
}`;

const LITESVM_TEST = `use {
    anchor_lang::{
        prelude::*, solana_program::instruction::Instruction, system_program,
        InstructionData, ToAccountMetas,
    },
    litesvm::LiteSVM,
    solana_keypair::Keypair,
    solana_message::{Message, VersionedMessage},
    solana_signer::Signer,
    solana_transaction::versioned::VersionedTransaction,
};

// Build one instruction, sign it, and send it
fn send(svm: &mut LiteSVM, signer: &Keypair, data: Vec<u8>, accounts: Vec<AccountMeta>) {
    let ix = Instruction::new_with_bytes(voting::id(), &data, accounts);
    let msg = Message::new_with_blockhash(&[ix], Some(&signer.pubkey()), &svm.latest_blockhash());
    let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &[signer]).unwrap();
    svm.send_transaction(tx).unwrap();
}

#[test]
fn owner_adds_a_candidate_and_anyone_votes() {
    let owner = Keypair::new();
    let voter = Keypair::new();
    let name = "alice".to_string();
    let config = Pubkey::find_program_address(&[b"config"], &voting::id()).0;
    let candidate =
        Pubkey::find_program_address(&[b"candidate", name.as_bytes()], &voting::id()).0;

    let mut svm = LiteSVM::new();
    svm.add_program_from_file(voting::id(), "../../target/deploy/voting.so").unwrap();
    svm.airdrop(&owner.pubkey(), 1_000_000_000).unwrap();
    svm.airdrop(&voter.pubkey(), 1_000_000_000).unwrap();

    // Any keypair can sign in a test, so no caller cheatcode is needed
    send(
        &mut svm,
        &owner,
        voting::instruction::Initialize {}.data(),
        voting::accounts::Initialize {
            owner: owner.pubkey(),
            config,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );
    send(
        &mut svm,
        &owner,
        voting::instruction::AddCandidate { _name: name.clone() }.data(),
        voting::accounts::AddCandidate {
            owner: owner.pubkey(),
            config,
            candidate,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );
    send(
        &mut svm,
        &voter,
        voting::instruction::Vote { _name: name }.data(),
        voting::accounts::Vote { candidate }.to_account_metas(None),
    );

    // Read the account directly: there is no view function to call
    let account = svm.get_account(&candidate).unwrap();
    let state = voting::Candidate::try_deserialize(&mut account.data.as_slice()).unwrap();
    assert_eq!(state.votes, 1);
}`;

// Copy lives in the i18n catalog under
// `developers-chain-migration-starknet.sections.<id>.<key>`.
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
      {
        type: "codeCompare",
        key: "counterCode",
        samples: [
          { language: "cairo", code: CAIRO_COUNTER },
          { language: "rust", code: ANCHOR_COUNTER },
        ],
      },
      { type: "callout", key: "classes" },
    ],
  },
  {
    id: "language",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "carryOver" },
      { type: "table", key: "types" },
    ],
  },
  {
    id: "accounts",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "map" },
      { type: "prose", key: "sponsored" },
      { type: "code", language: "typescript", code: KIT_SPONSORED },
      { type: "callout", key: "keys", tone: "warning" },
    ],
  },
  {
    id: "programs",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "flow", key: "execution" },
      { type: "prose", key: "deploying" },
      {
        type: "codeCompare",
        key: "deployCode",
        samples: [
          { language: "bash", code: STARKNET_DEPLOY },
          { language: "bash", code: SOLANA_DEPLOY },
        ],
      },
      { type: "prose", key: "upgrading" },
      {
        type: "code",
        language: "bash",
        code: "solana program set-upgrade-authority <PROGRAM_ADDRESS> --final",
      },
      { type: "prose", key: "factories" },
    ],
  },
  {
    id: "state",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "differences" },
      { type: "stats", key: "caps" },
      { type: "prose", key: "design" },
    ],
  },
  {
    id: "transactions",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "differences" },
      { type: "stats", key: "fees" },
      { type: "prose", key: "limitsIntro" },
      { type: "stats", key: "caps" },
      { type: "prose", key: "compute" },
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
          { language: "cairo", code: CAIRO_MAP },
          { language: "rust", code: ANCHOR_PDA },
        ],
      },
      { type: "prose", key: "cpi" },
      {
        type: "codeCompare",
        key: "cpiCode",
        samples: [
          { language: "cairo", code: CAIRO_DISPATCHER },
          { language: "rust", code: ANCHOR_CPI },
        ],
      },
    ],
  },
  {
    id: "port-a-contract",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "code", language: "cairo", code: CAIRO_VOTING },
      {
        type: "steps",
        key: "steps",
        code: {
          0: { language: "rust", code: VOTING_INSTRUCTIONS },
          1: { language: "rust", code: VOTING_STATE },
          2: { language: "rust", code: VOTING_INITIALIZE },
          3: { language: "rust", code: VOTING_ADD_CANDIDATE },
          4: { language: "rust", code: VOTING_VOTE },
          5: { language: "bash", code: VOTING_TEST },
        },
      },
      { type: "callout", key: "viewFunctions" },
    ],
  },
  {
    id: "testing",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "map" },
      { type: "prose", key: "example" },
      {
        type: "codeCompare",
        key: "testCode",
        samples: [
          { language: "cairo", code: SNFORGE_TEST },
          { language: "rust", code: LITESVM_TEST },
        ],
      },
    ],
  },
  {
    id: "tokens",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/erc20`,
          `${MIGRATE}/erc721`,
          `${MIGRATE}/erc1155`,
          `${MIGRATE}/erc4626`,
          `${MIGRATE}/erc4337`,
          `${MIGRATE}/eip712`,
        ],
      },
      { type: "callout", key: "decimals", tone: "warning" },
    ],
  },
  {
    id: "tooling",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "tools" },
    ],
  },
  {
    id: "ecosystem",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "table", key: "map" },
      { type: "prose", key: "gaming" },
    ],
  },
  {
    id: "privacy",
    blocks: [
      { type: "prose", key: "intro" },
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/starknet/privacy`,
          `${MIGRATE}/starknet/cryptography`,
        ],
      },
    ],
  },
  {
    id: "move-token-and-users",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "steps", key: "steps" },
    ],
  },
  {
    id: "security",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "checklist", key: "checks" },
    ],
  },
  // Like the Ethereum guide, network and finality close the guide.
  {
    id: "network",
    blocks: [
      { type: "prose", key: "intro" },
      { type: "compare", key: "differences" },
      { type: "callout", key: "commitment" },
    ],
  },
  {
    id: "next-steps",
    blocks: [
      {
        type: "cards",
        key: "cards",
        urls: [
          `${MIGRATE}/starknet/privacy`,
          `${MIGRATE}/starknet/cryptography`,
          "/developers/docs/quickstart",
        ],
      },
    ],
  },
];
