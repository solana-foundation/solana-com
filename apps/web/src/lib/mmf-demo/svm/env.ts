import type { Address } from "@solana/kit";
import type { DemoEnv } from "../solana/mmf";
import type { LocalChain } from "./chain";
import { createLocalRpc } from "./transport";

/** The demo environment on an in-browser chain: RPC, airdrops and the clock, all local. */
export function localEnv(chain: LocalChain): DemoEnv {
  return {
    rpc: createLocalRpc(chain),
    fund: async (addresses: Address[]) => {
      for (const a of addresses) chain.airdrop(a, 5_000_000_000n);
    },
    timeTravel: async (seconds: number) => chain.warp(seconds),
  };
}
