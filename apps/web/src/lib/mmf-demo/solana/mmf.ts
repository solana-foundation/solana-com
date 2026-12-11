/**
 * The guided run: six stages of a tokenized money-market fund's life, each a
 * function over a `DemoEnv`. The page runs them against a chain in the tab
 * (LiteSVM compiled to WebAssembly, see src/lib/mmf-demo/svm);
 * src/__tests__/lib/mmf-demo-lifecycle.test.ts runs the same functions on the
 * same WebAssembly chain in Node, so CI exercises exactly what visitors see. Nothing here depends on that chain:
 * it is plain @solana/kit over JSON-RPC, and would run against a cluster.
 *
 * Every stage also triggers the rule it demonstrates, on purpose, and records
 * the refusal: a frozen account, an unlisted wallet, the rate cap, an early
 * timelock execution and a paused mint.
 */
import {
  appendTransactionMessageInstructions,
  createTransactionMessage,
  generateKeyPairSigner,
  getAddressEncoder,
  getBase64EncodedWireTransaction,
  getSignatureFromTransaction,
  isSolanaError,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
  SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE,
  address,
  type Address,
  type Instruction,
  type KeyPairSigner,
  type Rpc,
  type SolanaRpcApi,
} from "@solana/kit";
import {
  getCreateTimelockProposalInstructionAsync,
  getForceTransferInstructionAsync,
  getInitializeInstructionAsync,
  getMintMmfInstructionAsync,
  getRespondTimelockProposalInstructionAsync,
  getSetPausedInstructionAsync,
  TimeLockOperation,
} from "../generated/mmf-admin";
import {
  getInitializeExtraAccountMetaListIxInstructionAsync,
  getInitializeRateConfigIxInstructionAsync,
  getInitializeRateLimitIxInstructionAsync,
} from "../generated/mmf-transfer-hook";
import { MMF_ADMIN, MMF_HOOK, PRESET } from "../config";
import { decodeError, type DecodedError } from "./errors";
import {
  aclCreateConfig,
  aclThawPermissionless,
  aclTogglePermissionless,
  createAta,
  gateAddWallet,
  gateCreateList,
  gateSetupExtraMetas,
  transferChecked,
} from "./instructions";
import { pdas } from "./pdas";
import { confirmSignature } from "./rpc";

// ---- environment -----------------------------------------------------------------

export interface DemoEnv {
  rpc: Rpc<SolanaRpcApi>;
  /** Give each address SOL for rent and fees (an airdrop on the demo chain). */
  fund(addresses: Address[]): Promise<void>;
  /** Move the validator clock forward; returns chain unix time before and after. */
  timeTravel(seconds: number): Promise<{ from: number; to: number }>;
}

export type StepEvent =
  | { kind: "tx"; label: string; signature: string }
  | { kind: "refused"; label: string; signature: string; error: DecodedError }
  | { kind: "clock"; label: string; from: number; to: number };

export interface Parties {
  issuer: KeyPairSigner;
  checker: KeyPairSigner;
  investorA: KeyPairSigner;
  investorB: KeyPairSigner;
  /** A wallet that never gets onboarded, used to show the allow list at work. */
  outsider: KeyPairSigner;
  mint: KeyPairSigner;
}

export interface Run {
  parties: Parties;
  listSeed: Uint8Array;
  listConfig: Address;
  proposalSeed: bigint;
}

export async function newRun(): Promise<Run> {
  const [issuer, checker, investorA, investorB, outsider, mint] =
    await Promise.all(Array.from({ length: 6 }, () => generateKeyPairSigner()));
  const listSeed = crypto.getRandomValues(new Uint8Array(32));
  return {
    parties: { issuer, checker, investorA, investorB, outsider, mint },
    listSeed,
    listConfig: await pdas.listConfig(issuer.address, listSeed),
    proposalSeed: BigInt(Date.now()),
  };
}

// ---- sending -----------------------------------------------------------------------

/** A transaction the validator refused in preflight, with its decoded error. */
export class RefusedError extends Error {
  constructor(
    readonly decoded: DecodedError,
    readonly logs: readonly string[],
    readonly signature: string,
  ) {
    super(`${decoded.name}: ${decoded.message}`);
  }
}

const COMPUTE_BUDGET = address("ComputeBudget111111111111111111111111111111");
function computeUnitLimit(units: number): Instruction {
  const data = new Uint8Array(5);
  data[0] = 2;
  new DataView(data.buffer).setUint32(1, units, true);
  return { programAddress: COMPUTE_BUDGET, accounts: [], data };
}

async function submit(
  env: DemoEnv,
  feePayer: KeyPairSigner,
  ixs: Instruction[],
): Promise<string> {
  const { value: blockhash } = await env.rpc
    .getLatestBlockhash({ commitment: "confirmed" })
    .send();
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayerSigner(feePayer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
    (m) =>
      appendTransactionMessageInstructions(
        [computeUnitLimit(400_000), ...ixs],
        m,
      ),
  );
  const signed = await signTransactionMessageWithSigners(message);
  const signature = getSignatureFromTransaction(signed);
  try {
    await env.rpc
      .sendTransaction(getBase64EncodedWireTransaction(signed), {
        encoding: "base64",
        preflightCommitment: "confirmed",
      })
      .send();
  } catch (e) {
    const logs = isSolanaError(
      e,
      SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE,
    )
      ? ((e.context as { logs?: readonly string[] }).logs ?? [])
      : [];
    throw new RefusedError(
      decodeError(logs, e instanceof Error ? e.message : String(e)),
      logs,
      signature,
    );
  }
  await confirmSignature(env.rpc, signature);
  return signature;
}

/** Records what an action does, for the page and the smoke test. */
class Recorder {
  readonly events: StepEvent[] = [];
  constructor(
    private env: DemoEnv,
    private onEvent?: (e: StepEvent) => void,
  ) {}

  private push(e: StepEvent) {
    this.events.push(e);
    this.onEvent?.(e);
  }

  async tx(label: string, feePayer: KeyPairSigner, ixs: Instruction[]) {
    this.push({
      kind: "tx",
      label,
      signature: await submit(this.env, feePayer, ixs),
    });
  }

  /** Sends a transaction that must be refused with one of `expected`. */
  async refused(
    label: string,
    feePayer: KeyPairSigner,
    ixs: Instruction[],
    expected: string[],
  ) {
    try {
      await submit(this.env, feePayer, ixs);
    } catch (e) {
      if (e instanceof RefusedError && expected.includes(e.decoded.name)) {
        this.push({
          kind: "refused",
          label,
          signature: e.signature,
          error: e.decoded,
        });
        return;
      }
      throw e;
    }
    throw new Error(
      `${label}: expected ${expected.join(" or ")}, but the transaction succeeded`,
    );
  }

  async clock(label: string, seconds: number) {
    const { from, to } = await this.env.timeTravel(seconds);
    this.push({ kind: "clock", label, from, to });
  }
}

/**
 * One click in step-by-step mode. A stage is a short list of actions, run in
 * order: the ones that should land, and (`expect: "refusal"`) the attempt that
 * breaks the stage's rule on purpose.
 */
export interface StageAction {
  label: string;
  expect: "success" | "refusal";
  run: (r: Recorder, env: DemoEnv, run: Run) => Promise<void>;
}

// ---- the six stages ------------------------------------------------------------------

/** 01. The issuer creates the fund: mint, Config and roles, hook policy, Token ACL and the allow list. */
const launch: StageAction[] = [
  {
    label: "Launch the fund",
    expect: "success",
    run: async (r, env, run) => {
      const { issuer, checker, investorA, investorB, outsider, mint } =
        run.parties;
      await env.fund(
        [issuer, checker, investorA, investorB, outsider].map((p) => p.address),
      );
      await r.tx("Create the mint, Config and genesis roles", issuer, [
        await getInitializeInstructionAsync({
          admin: issuer,
          mint,
          responder: checker.address,
          mmfTransferHookProgram: MMF_HOOK,
        }),
      ]);
      await r.tx("Configure the transfer hook and its rate cap", issuer, [
        await getInitializeExtraAccountMetaListIxInstructionAsync({
          payer: issuer,
          mint: mint.address,
        }),
        await getInitializeRateConfigIxInstructionAsync({
          authority: issuer,
          mint: mint.address,
        }),
      ]);
      await r.tx("Hand the freeze authority to Token ACL", issuer, [
        await aclCreateConfig(issuer, mint.address),
        await aclTogglePermissionless(issuer, mint.address, false, true),
      ]);
      await r.tx("Create the allow list and bind it to the mint", issuer, [
        await gateCreateList(issuer, run.listSeed),
        await gateSetupExtraMetas(issuer, mint.address, run.listConfig),
      ]);
    },
  },
];

/** 02. Investors are allowlisted, open their (frozen) accounts and thaw them through Token ACL. */
const onboard: StageAction[] = [
  {
    label: "Try an unlisted wallet thawing itself",
    expect: "refusal",
    run: async (r, _env, run) => {
      const { outsider, mint } = run.parties;
      await r.refused(
        "An unlisted wallet tries to thaw its own account",
        outsider,
        [
          await createAta(outsider, outsider.address, mint.address),
          await aclThawPermissionless(
            outsider,
            mint.address,
            outsider.address,
            run.listConfig,
          ),
        ],
        ["GateRejected"],
      );
    },
  },
  {
    label: "Onboard the investors and the treasury",
    expect: "success",
    run: async (r, _env, run) => {
      const { issuer, investorA, investorB, mint } = run.parties;
      const holders: Array<[string, KeyPairSigner, boolean]> = [
        ["Investor A", investorA, true],
        ["Investor B", investorB, true],
        ["the issuer treasury", issuer, false],
      ];
      for (const [label, holder, rateLimited] of holders) {
        const ixs = [
          await gateAddWallet(issuer, run.listConfig, holder.address),
          await createAta(holder, holder.address, mint.address),
          await aclThawPermissionless(
            holder,
            mint.address,
            holder.address,
            run.listConfig,
          ),
        ];
        if (rateLimited) {
          ixs.push(
            await getInitializeRateLimitIxInstructionAsync({
              payer: holder,
              owner: holder.address,
              mint: mint.address,
            }),
          );
        }
        await r.tx(`Onboard ${label}`, holder, ixs);
      }
    },
  },
];

/** 03. The issuer mints shares to Investor A. Minting to anyone not onboarded fails. */
const subscribe: StageAction[] = [
  {
    label: "Try minting to a wallet never onboarded",
    expect: "refusal",
    run: async (r, _env, run) => {
      const { issuer, outsider, mint } = run.parties;
      await r.refused(
        "Mint to a wallet that was never onboarded",
        issuer,
        [
          await getMintMmfInstructionAsync({
            minter: issuer,
            payer: issuer,
            mint: mint.address,
            recipient: outsider.address,
            amount: PRESET.pausedTransfer,
          }),
        ],
        ["AccountFrozen"],
      );
    },
  },
  {
    label: "Mint 200 MMF to Investor A",
    expect: "success",
    run: async (r, _env, run) => {
      const { issuer, investorA, mint } = run.parties;
      await r.tx("Mint 200 MMF to Investor A", issuer, [
        await getMintMmfInstructionAsync({
          minter: issuer,
          payer: issuer,
          mint: mint.address,
          recipient: investorA.address,
          amount: PRESET.subscription,
        }),
      ]);
    },
  },
];

/** 04. Investor A transfers to Investor B; the hook meters every transfer against the window cap. */
const transfer: StageAction[] = [
  {
    label: "Send 60 MMF to Investor B",
    expect: "success",
    run: async (r, _env, run) => {
      const { investorA, investorB, mint } = run.parties;
      await r.tx("Investor A sends 60 MMF to Investor B", investorA, [
        await transferChecked(
          investorA,
          mint.address,
          investorB.address,
          PRESET.firstTransfer,
        ),
      ]);
    },
  },
  {
    label: "Try sending 50 MMF more",
    expect: "refusal",
    run: async (r, _env, run) => {
      const { investorA, investorB, mint } = run.parties;
      await r.refused(
        "Investor A sends 50 MMF more, past the 100 MMF hourly cap",
        investorA,
        [
          await transferChecked(
            investorA,
            mint.address,
            investorB.address,
            PRESET.overCapTransfer,
          ),
        ],
        ["RateLimitExceeded"],
      );
    },
  },
];

/** The accounts of the force transfer, derived from the run so each action can rebuild them. */
async function forceTransferPlan(run: Run) {
  const { issuer, investorA, mint } = run.parties;
  const enc = getAddressEncoder();
  const fromAta = await pdas.ata(investorA.address, mint.address);
  const toAta = await pdas.ata(issuer.address, mint.address);
  const timelock = await pdas.timelock(run.proposalSeed, issuer.address);
  const compliance = await pdas.role("COMPLIANCE_DELEGATE", issuer.address);
  // Canonical encoding the program recomputes at execution: from, to, amount (u64 LE).
  const actionData = new Uint8Array(72);
  actionData.set(enc.encode(fromAta), 0);
  actionData.set(enc.encode(toAta), 32);
  new DataView(actionData.buffer).setBigUint64(64, PRESET.seizure, true);
  const execute = async () =>
    getForceTransferInstructionAsync({
      delegate: issuer,
      role: compliance,
      timelock,
      mint: mint.address,
      fromAta,
      toAta,
      transferHookProgram: MMF_HOOK,
      hookExtraAccountMetaList: await pdas.extraMetas(mint.address),
      hookRateConfig: await pdas.rateConfig(mint.address),
      // Keyed on the permanent delegate (the Config PDA). The hook sees the
      // delegate as authority and skips the rate limit, so it never exists.
      hookRateLimit: await pdas.rateLimit(mint.address, await pdas.config()),
      eventAuthority: await pdas.eventAuthority(),
      program: MMF_ADMIN,
      amount: PRESET.seizure,
    });
  return { timelock, compliance, actionData, execute };
}

/** 05. A timelocked force transfer: the issuer proposes, the checker approves, the delay must pass. */
const enforce: StageAction[] = [
  {
    label: "Propose and approve the force transfer",
    expect: "success",
    run: async (r, _env, run) => {
      const { issuer, checker } = run.parties;
      const plan = await forceTransferPlan(run);
      await r.tx(
        "Issuer proposes moving 120 MMF from Investor A to the treasury",
        issuer,
        [
          await getCreateTimelockProposalInstructionAsync({
            proposer: issuer,
            role: plan.compliance,
            seed: run.proposalSeed,
            operation: TimeLockOperation.ForceTransfer,
            actionData: plan.actionData,
          }),
        ],
      );
      await r.tx("Compliance checker approves the proposal", checker, [
        await getRespondTimelockProposalInstructionAsync({
          responder: checker,
          timelock: plan.timelock,
        }),
      ]);
    },
  },
  {
    label: "Try executing before the delay",
    expect: "refusal",
    run: async (r, _env, run) => {
      const plan = await forceTransferPlan(run);
      await r.refused(
        "Execute before the 24-hour delay has passed",
        run.parties.issuer,
        [await plan.execute()],
        ["TimelockNotReady"],
      );
    },
  },
  {
    label: "Fast-forward 24 h and execute",
    expect: "success",
    run: async (r, _env, run) => {
      const plan = await forceTransferPlan(run);
      await r.clock(
        "Fast-forward the chain clock 24 hours",
        PRESET.forceActionDelaySeconds + 60,
      );
      await r.tx(
        "Execute the force transfer, above the rate cap",
        run.parties.issuer,
        [await plan.execute()],
      );
    },
  },
];

/** 06. The circuit breaker: pausing stops every transfer at the token-program level. */
async function setPaused(run: Run, paused: boolean) {
  const { issuer, mint } = run.parties;
  return getSetPausedInstructionAsync({
    pauser: issuer,
    role: await pdas.role("PAUSER", issuer.address),
    mint: mint.address,
    paused,
  });
}

const pause: StageAction[] = [
  {
    label: "Pause the fund",
    expect: "success",
    run: async (r, _env, run) =>
      r.tx("Issuer pauses the fund", run.parties.issuer, [
        await setPaused(run, true),
      ]),
  },
  {
    label: "Try a transfer while paused",
    expect: "refusal",
    run: async (r, _env, run) => {
      const { investorA, investorB, mint } = run.parties;
      await r.refused(
        "Investor B tries to send 10 MMF while paused",
        investorB,
        [
          await transferChecked(
            investorB,
            mint.address,
            investorA.address,
            PRESET.pausedTransfer,
          ),
        ],
        ["MintPaused"],
      );
    },
  },
  {
    label: "Resume the fund",
    expect: "success",
    run: async (r, _env, run) =>
      r.tx("Issuer resumes the fund", run.parties.issuer, [
        await setPaused(run, false),
      ]),
  },
];

export const STAGE_ACTIONS = {
  launch,
  onboard,
  subscribe,
  transfer,
  enforce,
  pause,
} as const;
export type StageKey = keyof typeof STAGE_ACTIONS;
export const STAGE_ORDER: StageKey[] = [
  "launch",
  "onboard",
  "subscribe",
  "transfer",
  "enforce",
  "pause",
];

/** Runs one action of a stage and returns what it did. */
export async function runAction(
  key: StageKey,
  index: number,
  env: DemoEnv,
  run: Run,
  onEvent?: (e: StepEvent) => void,
): Promise<StepEvent[]> {
  const r = new Recorder(env, onEvent);
  await STAGE_ACTIONS[key][index].run(r, env, run);
  return r.events;
}

type StageFn = (
  env: DemoEnv,
  run: Run,
  onEvent?: (e: StepEvent) => void,
) => Promise<StepEvent[]>;

/** Each stage with all its actions in order: what "Run the demo" and the smoke test use. */
export const STAGE_FNS = Object.fromEntries(
  STAGE_ORDER.map((key): [StageKey, StageFn] => [
    key,
    async (env, run, onEvent) => {
      const events: StepEvent[] = [];
      for (let i = 0; i < STAGE_ACTIONS[key].length; i++)
        events.push(...(await runAction(key, i, env, run, onEvent)));
      return events;
    },
  ]),
) as Record<StageKey, StageFn>;
