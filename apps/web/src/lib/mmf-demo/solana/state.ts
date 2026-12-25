import {
  getBase64Encoder,
  type Address,
  type Rpc,
  type SolanaRpcApi,
} from "@solana/kit";
import {
  getRateLimitConfigDecoder,
  getRateLimitDecoder,
} from "../generated/mmf-transfer-hook";
import { CLOCK_SYSVAR } from "../config";
import type { Run } from "./mmf";
import { pdas } from "./pdas";

export interface HolderView {
  address: Address;
  ata: Address;
  ataExists: boolean;
  frozen: boolean;
  balance: bigint;
  allowlisted: boolean;
}

export interface FundView {
  chainTime: number;
  mintExists: boolean;
  supply: bigint;
  paused: boolean;
  rateCap: bigint | null;
  rateWindow: number | null;
  /** Investor A's spend in the current window, accounting for a lapsed window. */
  investorAUsed: bigint;
  holders: Record<"issuer" | "investorA" | "investorB", HolderView>;
}

const EXT_PAUSABLE = 26;

/** Token-2022 TLV: base mint padded to 165 bytes, account type byte, then (u16 type, u16 len, value). */
function extension(data: Uint8Array, type: number): Uint8Array | null {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  for (let i = 166; i + 4 <= data.length;) {
    const t = view.getUint16(i, true);
    const len = view.getUint16(i + 2, true);
    if (t === type) return data.subarray(i + 4, i + 4 + len);
    if (t === 0 && len === 0) break;
    i += 4 + len;
  }
  return null;
}

/** Reads everything the dashboard shows in one getMultipleAccounts call. */
export async function readFund(
  rpc: Rpc<SolanaRpcApi>,
  run: Run,
): Promise<FundView> {
  const { issuer, investorA, investorB, mint } = run.parties;
  const keys = ["issuer", "investorA", "investorB"] as const;
  const wallets = [issuer.address, investorA.address, investorB.address];
  const atas = await Promise.all(wallets.map((w) => pdas.ata(w, mint.address)));
  const entries = await Promise.all(
    wallets.map((w) => pdas.walletEntry(run.listConfig, w)),
  );
  const rateConfig = await pdas.rateConfig(mint.address);
  const rateLimitA = await pdas.rateLimit(mint.address, investorA.address);

  const addresses = [
    CLOCK_SYSVAR,
    mint.address,
    rateConfig,
    rateLimitA,
    ...atas,
    ...entries,
  ];
  const { value } = await rpc
    .getMultipleAccounts(addresses, {
      encoding: "base64",
      commitment: "confirmed",
    })
    .send();
  const b64 = getBase64Encoder();
  const data = value.map((a) =>
    a ? (b64.encode(a.data[0]) as Uint8Array) : null,
  );

  const clock = data[0]!;
  const chainTime = Number(
    new DataView(clock.buffer, clock.byteOffset).getBigInt64(32, true),
  );
  const mintData = data[1];
  const rc = data[2] ? getRateLimitConfigDecoder().decode(data[2]) : null;
  const rl = data[3] ? getRateLimitDecoder().decode(data[3]) : null;

  const holders = {} as FundView["holders"];
  keys.forEach((k, i) => {
    const acct = data[4 + i];
    const view = acct ? new DataView(acct.buffer, acct.byteOffset) : null;
    holders[k] = {
      address: wallets[i],
      ata: atas[i],
      ataExists: !!acct,
      balance: view ? view.getBigUint64(64, true) : 0n,
      frozen: acct ? acct[108] === 2 : false,
      allowlisted: !!data[4 + keys.length + i],
    };
  });

  const windowLapsed =
    rl && rc ? chainTime >= Number(rl.lastUpdated) + Number(rc.window) : true;
  return {
    chainTime,
    mintExists: !!mintData,
    supply: mintData
      ? new DataView(mintData.buffer, mintData.byteOffset).getBigUint64(
          36,
          true,
        )
      : 0n,
    paused: mintData ? extension(mintData, EXT_PAUSABLE)?.[32] === 1 : false,
    rateCap: rc ? rc.maxAmount : null,
    rateWindow: rc ? Number(rc.window) : null,
    investorAUsed: rl && !windowLapsed ? rl.amountTransferred : 0n,
    holders,
  };
}
