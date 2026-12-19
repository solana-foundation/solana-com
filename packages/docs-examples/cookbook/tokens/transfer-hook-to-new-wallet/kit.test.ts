import { createSolanaRpc } from "@solana/kit";
import { describe, expect, it } from "vitest";
import { RPC_URL } from "../../../test/fixtures/fund";
import { runExample } from "../../../test/record";

describe("cookbook/tokens/transfer-hook-to-new-wallet/kit", () => {
  it("sends a transfer-hook token to a new wallet, then to its existing ATA", async () => {
    const { calls, succeeded } = await runExample(() => import("./kit"), {
      output: new URL("./kit.output.txt", import.meta.url),
    });
    expect(calls).toContainEqual(["Recipient balance:", 5_000n]);

    expect(succeeded).toHaveLength(2);

    const rpc = createSolanaRpc(RPC_URL);
    for (const signature of succeeded) {
      const tx = await rpc
        .getTransaction(signature, {
          commitment: "confirmed",
          encoding: "json",
          maxSupportedTransactionVersion: 1,
        })
        .send();
      expect(tx?.meta?.logMessages).toContain(
        "Program TokenHookExampLe8smaVNrxTBezWTRbEwxwb1Zykrb invoke [2]",
      );
    }
  });
});
