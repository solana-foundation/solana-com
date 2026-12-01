/**
 * Hand-built instructions for the programs without a kit-8 client: Token ACL
 * and the ABL gate (their published SDKs pin @solana/kit 6, and two kit
 * instances break each other's nominal types), plus the two Token-2022 / ATA
 * calls the demo needs. Discriminators and account orders match
 * test_e2e_token_acl.rs in solana-enterprise-training and the generated
 * clients in solana-foundation/token-acl and token-acl-gate.
 */
import {
  AccountRole,
  getAddressEncoder,
  type AccountMeta,
  type AccountSignerMeta,
  type Address,
  type Instruction,
  type TransactionSigner,
} from "@solana/kit";
import {
  ABL_GATE,
  ATA_PROGRAM,
  MMF_HOOK,
  SHARE,
  SYSTEM_PROGRAM,
  TOKEN_2022,
  TOKEN_ACL,
} from "../config";
import { pdas } from "./pdas";

type Meta = AccountMeta | AccountSignerMeta;
const enc = getAddressEncoder();
const w = (address: Address): Meta => ({ address, role: AccountRole.WRITABLE });
const r = (address: Address): Meta => ({ address, role: AccountRole.READONLY });
const ws = (signer: TransactionSigner): Meta => ({
  address: signer.address,
  role: AccountRole.WRITABLE_SIGNER,
  signer,
});
const rs = (signer: TransactionSigner): Meta => ({
  address: signer.address,
  role: AccountRole.READONLY_SIGNER,
  signer,
});

function ix(
  programAddress: Address,
  accounts: Meta[],
  data: number[],
): Instruction {
  return { programAddress, accounts, data: Uint8Array.from(data) };
}

function u64(n: bigint): number[] {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setBigUint64(0, n, true);
  return [...b];
}

// ---- Token-2022 and the ATA program ---------------------------------------------

/** CreateIdempotent. On this mint the new account starts frozen (DefaultAccountState). */
export async function createAta(
  payer: TransactionSigner,
  owner: Address,
  mint: Address,
): Promise<Instruction> {
  return ix(
    ATA_PROGRAM,
    [
      ws(payer),
      w(await pdas.ata(owner, mint)),
      r(owner),
      r(mint),
      r(SYSTEM_PROGRAM),
      r(TOKEN_2022),
    ],
    [1],
  );
}

/** TransferChecked with the hook's extra accounts, in the order its extra-account-meta list resolves them. */
export async function transferChecked(
  owner: TransactionSigner,
  mint: Address,
  destOwner: Address,
  amount: bigint,
): Promise<Instruction> {
  return ix(
    TOKEN_2022,
    [
      w(await pdas.ata(owner.address, mint)),
      r(mint),
      w(await pdas.ata(destOwner, mint)),
      rs(owner),
      r(await pdas.rateConfig(mint)),
      w(await pdas.rateLimit(mint, owner.address)),
      r(MMF_HOOK),
      r(await pdas.extraMetas(mint)),
    ],
    [12, ...u64(amount), SHARE.decimals],
  );
}

// ---- Token ACL (sRFC-37) ---------------------------------------------------------

/** Hands the mint's freeze authority to the Token ACL MintConfig PDA, gated by the ABL gate. */
export async function aclCreateConfig(
  authority: TransactionSigner,
  mint: Address,
): Promise<Instruction> {
  return ix(
    TOKEN_ACL,
    [
      ws(authority),
      rs(authority),
      w(mint),
      w(await pdas.mintConfig(mint)),
      r(SYSTEM_PROGRAM),
      r(TOKEN_2022),
    ],
    [0, ...enc.encode(ABL_GATE)],
  );
}

export async function aclTogglePermissionless(
  authority: TransactionSigner,
  mint: Address,
  freeze: boolean,
  thaw: boolean,
): Promise<Instruction> {
  return ix(
    TOKEN_ACL,
    [rs(authority), w(await pdas.mintConfig(mint))],
    [8, freeze ? 1 : 0, thaw ? 1 : 0],
  );
}

/** Anyone may call it; Token ACL asks the gate whether `owner` is on the allow list. */
export async function aclThawPermissionless(
  caller: TransactionSigner,
  mint: Address,
  owner: Address,
  listConfig: Address,
): Promise<Instruction> {
  const tokenAccount = await pdas.ata(owner, mint);
  return ix(
    TOKEN_ACL,
    [
      ws(caller),
      r(mint),
      w(tokenAccount),
      w(await pdas.flag(tokenAccount)),
      r(owner),
      r(await pdas.mintConfig(mint)),
      r(TOKEN_2022),
      r(SYSTEM_PROGRAM),
      r(ABL_GATE),
      r(await pdas.thawExtraMetas(mint)),
      r(listConfig),
      r(await pdas.walletEntry(listConfig, owner)),
    ],
    [6],
  );
}

// ---- ABL gate ----------------------------------------------------------------------

/** Creates an Allow-mode list owned by `authority`. */
export async function gateCreateList(
  authority: TransactionSigner,
  seed: Uint8Array,
): Promise<Instruction> {
  return ix(
    ABL_GATE,
    [
      rs(authority),
      ws(authority),
      w(await pdas.listConfig(authority.address, seed)),
      r(SYSTEM_PROGRAM),
    ],
    [1, 0 /* mode = Allow */, ...seed],
  );
}

/** Binds the list to the mint, so Token ACL's permissionless thaw consults it. */
export async function gateSetupExtraMetas(
  authority: TransactionSigner,
  mint: Address,
  listConfig: Address,
): Promise<Instruction> {
  return ix(
    ABL_GATE,
    [
      rs(authority),
      ws(authority),
      r(await pdas.mintConfig(mint)),
      r(mint),
      w(await pdas.thawExtraMetas(mint)),
      r(SYSTEM_PROGRAM),
      r(listConfig),
    ],
    [4],
  );
}

export async function gateAddWallet(
  authority: TransactionSigner,
  listConfig: Address,
  wallet: Address,
): Promise<Instruction> {
  return ix(
    ABL_GATE,
    [
      rs(authority),
      ws(authority),
      w(listConfig),
      r(wallet),
      w(await pdas.walletEntry(listConfig, wallet)),
      r(SYSTEM_PROGRAM),
    ],
    [2],
  );
}
