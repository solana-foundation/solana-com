import { createSolanaRpc } from "@solana/kit";
import { describe, expect, it } from "vitest";
import { RPC_URL } from "../../../test/fixtures/fund";
import { runExample } from "../../../test/record";

describe("cookbook/tokens/transfer-hook-to-new-wallet/kit", () => {
  it("sends a transfer-hook token to a wallet with no token account in one transaction", async () => {
    const { calls, succeeded } = await runExample(() => import("./kit"), {
      output: new URL("./kit.output.txt", import.meta.url),
    });
    expect(calls).toContainEqual(["Recipient balance:", 2_500n]);

    const [transfer] = succeeded;
    expect(transfer).toBeDefined();

    const tx = await createSolanaRpc(RPC_URL)
      .getTransaction(transfer!, {
        commitment: "confirmed",
        encoding: "json",
        maxSupportedTransactionVersion: 1,
      })
      .send();
    expect(tx?.meta?.logMessages).toContain(
      "Program TokenHookExampLe8smaVNrxTBezWTRbEwxwb1Zykrb invoke [2]",
    );
  });
});
