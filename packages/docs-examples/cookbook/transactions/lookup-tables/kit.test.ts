import {
  createSolanaRpc,
  fetchEncodedAccount,
  generateKeyPairSigner,
  getBase16Decoder,
  getU64Encoder,
} from "@solana/kit";
import { fetchAddressLookupTable } from "@solana-program/address-lookup-table";
import { beforeAll, describe, expect, it } from "vitest";
import { runExample, type RunExampleResult } from "../../../test/record";

const RPC_URL = process.env.SOLANA_RPC_URL ?? "http://127.0.0.1:8899";

async function rpcCall(method: string, params: unknown[]) {
  const response = await fetch(RPC_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return (await response.json()) as {
    result?: unknown;
    error?: { code: number; message: string };
  };
}

describe("cookbook/transactions/lookup-tables/kit", () => {
  let example: RunExampleResult<typeof import("./kit")>;

  beforeAll(async () => {
    // The example waits for the next slot. An idle embedded surfnet can take over
    // a minute to produce one, so send airdrops to keep slots moving.
    const { address } = await generateKeyPairSigner();
    const ticker = setInterval(() => {
      rpcCall("requestAirdrop", [address, 1_000_000]).catch(() => {});
    }, 250);
    try {
      example = await runExample(() => import("./kit"));
    } finally {
      clearInterval(ticker);
    }
  });

  it("loads 20 addresses from the table and shrinks the transaction", () => {
    const bytes = (label: string) =>
      Number(new RegExp(`${label}: (\\d+)`).exec(example.text)?.[1]);
    expect(bytes("Bytes with the table")).toBeLessThan(
      bytes("Bytes without the table"),
    );
    expect(example.text).toContain("Loaded: 20");
  });

  it("closes only after the cool-down", async () => {
    const { lookupTableAddress } = example.value;
    const rpc = createSolanaRpc(RPC_URL);

    const table = await fetchAddressLookupTable(rpc, lookupTableAddress, {
      commitment: "confirmed",
    });
    const deactivationSlot = table.data.deactivationSlot;
    expect(deactivationSlot).toBeLessThan(2n ** 64n - 1n);

    await expect(import("./close-kit")).rejects.toThrow();

    // End the cool-down for this table only: warping the shared surfnet's clock
    // would expire the blockhashes of examples running in parallel.
    const account = await fetchEncodedAccount(rpc, lookupTableAddress, {
      commitment: "confirmed",
    });
    if (!account.exists) throw new Error("lookup table not found");
    const data = new Uint8Array(account.data);
    data.set(getU64Encoder().encode(deactivationSlot - 10_000n), 4);
    const { error } = await rpcCall("surfnet_setAccount", [
      lookupTableAddress,
      { data: getBase16Decoder().decode(data) },
    ]);
    expect(error).toBeUndefined();

    // A failed module import is cached, so load a fresh copy.
    const retry = "./close-kit?after-cool-down";
    await runExample(() => import(/* @vite-ignore */ retry));
    const closed = await fetchEncodedAccount(rpc, lookupTableAddress, {
      commitment: "confirmed",
    });
    expect(closed.exists).toBe(false);
  });
});
