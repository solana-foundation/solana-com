import { createSolanaRpc, fetchEncodedAccount } from "@solana/kit";
import { describe, expect, it } from "vitest";
import { runExample } from "../../../test/record";

describe("cookbook/programs/zk-elgamal-proof/kit", () => {
  it("verifies a proof, stores its context, and reclaims the rent", async () => {
    const { value, text } = await runExample(() => import("./kit"));
    expect(text).toContain("Proof type: PubkeyValidity");

    const rpc = createSolanaRpc(
      process.env.SOLANA_RPC_URL ?? "http://127.0.0.1:8899",
    );
    const account = await fetchEncodedAccount(
      rpc,
      value.contextAccount.address,
      { commitment: "confirmed" },
    );
    expect(account.exists).toBe(false);
  });
});
