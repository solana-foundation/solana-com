import { describe, expect, it } from "vitest";
import { explorerHref } from "@/components/docs/ask/ask-search.client";

describe("explorerHref", () => {
  it("links an address and a transaction signature to Solana Explorer", () => {
    const address = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";
    const signature = "5".repeat(88);
    expect(explorerHref(address)).toBe(
      `https://explorer.solana.com/address/${address}`,
    );
    expect(explorerHref(signature)).toBe(
      `https://explorer.solana.com/tx/${signature}`,
    );
  });

  it("ignores ordinary queries and non-base58 text", () => {
    expect(explorerHref("pda")).toBeNull();
    expect(explorerHref("0".repeat(44))).toBeNull();
    expect(explorerHref("a".repeat(60))).toBeNull();
  });
});
