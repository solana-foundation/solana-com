import { describe, expect, it } from "vitest";

import {
  getProviderLinks,
  providerLinks,
} from "@/app/[locale]/data/provider-links";

describe("getProviderLinks", () => {
  it("lists only providers with a link, in display order", () => {
    expect(getProviderLinks("network").map((link) => link.name)).toEqual([
      "Allium",
      "Blockworks",
      "Solscan",
      "Stakewiz",
      "Token Terminal",
      "Validators App",
    ]);
    expect(getProviderLinks("stablecoins").map((link) => link.name)).toEqual([
      "Allium",
      "Birdeye",
      "Blockworks",
      "DeFiLlama",
      "Dune",
      "RWA",
      "Token Terminal",
      "Top Ledger",
    ]);
  });

  it("has no links on RPC or Tx Senders", () => {
    expect(getProviderLinks("rpc")).toEqual([]);
    expect(getProviderLinks("senders")).toEqual([]);
  });

  it("only links to https URLs", () => {
    for (const links of Object.values(providerLinks)) {
      for (const href of Object.values(links)) {
        expect(new URL(href).protocol).toBe("https:");
      }
    }
  });

  it("uses the requested DefiLlama pages", () => {
    expect(providerLinks.stablecoins.DeFiLlama).toBe(
      "https://defillama.com/stablecoins/solana",
    );
    expect(providerLinks.defi.DeFiLlama).toBe(
      "https://defillama.com/chain/solana?dexsVolume=true&tvl=false",
    );
  });

  it("uses the requested Token Terminal pages", () => {
    expect(providerLinks.overview["Token Terminal"]).toBe(
      "https://tokenterminal.com/explorer/projects/solana",
    );
    expect(providerLinks.network["Token Terminal"]).toBe(
      "https://tokenterminal.com/explorer/projects/solana/metrics/all?tab=network",
    );
    expect(providerLinks.stablecoins["Token Terminal"]).toBe(
      "https://tokenterminal.com/explorer/tokenized-assets/stablecoins?chains=solana&stablecoinsBridged=true",
    );
    expect(providerLinks.defi["Token Terminal"]).toBe(
      "https://tokenterminal.com/explorer/projects/solana/ecosystem/projects",
    );
    expect(providerLinks.lending["Token Terminal"]).toBe(
      "https://tokenterminal.com/explorer/projects/solana/ecosystem/projects",
    );
  });
});
