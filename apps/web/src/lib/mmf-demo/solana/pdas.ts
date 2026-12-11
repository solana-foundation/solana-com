import {
  getAddressEncoder,
  getProgramDerivedAddress,
  type Address,
} from "@solana/kit";
import {
  findConfigPda,
  findRoleAccountPda,
  findTimelockPda,
} from "../generated/mmf-admin";
import {
  findExtraAccountMetaListPda,
  findRateConfigPda,
  findRateLimitPda,
} from "../generated/mmf-transfer-hook";
import {
  ABL_GATE,
  ATA_PROGRAM,
  MMF_ADMIN,
  ROLE_IDS,
  TOKEN_2022,
  TOKEN_ACL,
  type RoleName,
} from "../config";

const enc = getAddressEncoder();
const text = (s: string) => new TextEncoder().encode(s);

async function pda(
  programAddress: Address,
  seeds: Uint8Array[],
): Promise<Address> {
  const [addr] = await getProgramDerivedAddress({ programAddress, seeds });
  return addr;
}

/**
 * Every address the demo derives. mmf_admin and hook PDAs come from the
 * generated clients; Token ACL, the ABL gate and the ATA are derived here.
 */
export const pdas = {
  config: async () => (await findConfigPda())[0],
  role: async (role: RoleName, grantee: Address) =>
    (await findRoleAccountPda({ role: ROLE_IDS[role], grantee }))[0],
  timelock: async (seed: bigint, proposer: Address) =>
    (await findTimelockPda({ seed, proposer }))[0],
  eventAuthority: () => pda(MMF_ADMIN, [text("__event_authority")]),

  rateConfig: async (mint: Address) => (await findRateConfigPda({ mint }))[0],
  rateLimit: async (mint: Address, owner: Address) =>
    (await findRateLimitPda({ mint, owner }))[0],
  extraMetas: async (mint: Address) =>
    (await findExtraAccountMetaListPda({ mint }))[0],

  mintConfig: (mint: Address) =>
    pda(TOKEN_ACL, [text("MINT_CONFIG"), enc.encode(mint) as Uint8Array]),
  flag: (tokenAccount: Address) =>
    pda(TOKEN_ACL, [
      text("FLAG_ACCOUNT"),
      enc.encode(tokenAccount) as Uint8Array,
    ]),
  thawExtraMetas: (mint: Address) =>
    pda(ABL_GATE, [
      text("thaw_extra_account_metas"),
      enc.encode(mint) as Uint8Array,
    ]),
  listConfig: (authority: Address, seed: Uint8Array) =>
    pda(ABL_GATE, [
      text("list_config"),
      enc.encode(authority) as Uint8Array,
      seed,
    ]),
  walletEntry: (listConfig: Address, wallet: Address) =>
    pda(ABL_GATE, [
      text("wallet_entry"),
      enc.encode(listConfig) as Uint8Array,
      enc.encode(wallet) as Uint8Array,
    ]),

  /** Token-2022 associated token account. */
  ata: (owner: Address, mint: Address) =>
    pda(ATA_PROGRAM, [
      enc.encode(owner) as Uint8Array,
      enc.encode(TOKEN_2022) as Uint8Array,
      enc.encode(mint) as Uint8Array,
    ]),
};
