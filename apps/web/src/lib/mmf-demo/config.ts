/**
 * Public, non-secret configuration shared by client and server. Program
 * addresses come from the generated clients, which come from the IDLs synced
 * from solana-enterprise-training (see programs.lock.json).
 */
import { address } from "@solana/kit";
import { MMF_ADMIN_PROGRAM_ADDRESS } from "./generated/mmf-admin";
import { MMF_TRANSFER_HOOK_PROGRAM_ADDRESS } from "./generated/mmf-transfer-hook";

export const MMF_ADMIN = MMF_ADMIN_PROGRAM_ADDRESS;
export const MMF_HOOK = MMF_TRANSFER_HOOK_PROGRAM_ADDRESS;
/** External sRFC-37 programs. The in-browser chain loads their builds from public/tokenized-fund/programs. */
export const TOKEN_ACL = address("TACLkU6CiCdkQN2MjoyDkVg2yAH9zkxiHDsiztQ52TP");
export const ABL_GATE = address("GATEzzqxhJnsWF6vHRsgtixxSB8PaQdcqGEVTEHWiULz");
export const TOKEN_2022 = address(
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
);
export const ATA_PROGRAM = address(
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
);
export const SYSTEM_PROGRAM = address("11111111111111111111111111111111");
export const CLOCK_SYSVAR = address(
  "SysvarC1ock11111111111111111111111111111111",
);

export const PROGRAM_NAMES: Record<string, string> = {
  [MMF_ADMIN]: "mmf_admin",
  [MMF_HOOK]: "mmf_transfer_hook",
  [TOKEN_ACL]: "Token ACL",
  [ABL_GATE]: "ABL gate",
  [TOKEN_2022]: "Token-2022",
  [ATA_PROGRAM]: "Associated Token",
  [SYSTEM_PROGRAM]: "System",
  ComputeBudget111111111111111111111111111111: "Compute Budget",
};

// ---- the fund ----------------------------------------------------------------

export const SHARE = {
  symbol: "MMF",
  name: "Money-market fund share",
  decimals: 4,
} as const;
export const units = (whole: number) =>
  BigInt(Math.round(whole * 10 ** SHARE.decimals));

/** The amounts the guided run uses, in base units. Rate cap is the hook's default. */
export const PRESET = {
  subscription: units(200),
  firstTransfer: units(60),
  overCapTransfer: units(50),
  rateCap: units(100),
  rateWindowSeconds: 60 * 60,
  seizure: units(120),
  pausedTransfer: units(10),
  /** `TIMELOCK_FORCE_ACTION` in the program's constants.rs. */
  forceActionDelaySeconds: 24 * 60 * 60,
};

/** Role identifiers, byte-identical to `programs/anchor-mmf/src/state/role.rs`. */
const ROLE_STRINGS = {
  MINTER: "MMF__MINTER_ROLE________________",
  BURNER: "MMF__BURNER_ROLE________________",
  PAUSER: "MMF__PAUSER_ROLE________________",
  COMPLIANCE_DELEGATE: "MMF__COMPLIANCE_DELEGATE_ROLE___",
  RESPONDER: "MMF__RESPONDER_ROLE_____________",
} as const;
export type RoleName = keyof typeof ROLE_STRINGS;
export const ROLE_IDS = Object.fromEntries(
  Object.entries(ROLE_STRINGS).map(([k, s]) => {
    const bytes = new TextEncoder().encode(s);
    if (bytes.length !== 32) throw new Error(`role ${k} must be 32 bytes`);
    return [k, bytes];
  }),
) as Record<RoleName, Uint8Array>;

// ---- the parties ---------------------------------------------------------------

export type PartyKey = "issuer" | "checker" | "investorA" | "investorB";
export const PARTY_KEYS: PartyKey[] = [
  "issuer",
  "checker",
  "investorA",
  "investorB",
];
