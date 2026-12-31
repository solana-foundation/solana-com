import type { CompanyRecord } from "../../types";
import holosolMark from "../../../assets/companies/holosol/mark.svg";

export const holosol = {
  id: "holosol",
  slug: "holosol",
  name: "Holosol",
  profile: {
    tagline: "Zero-signup 14-chain x402 v2 SuperRPC gateway",
    summary:
      "Holosol provides pay-per-call Solana Mainnet and 13-chain EVM JSON-RPC, WebSocket, Yellowstone gRPC, and 10G compact snapshots over x402 v2 with no API keys.",
    description:
      "Holosol is a zero-signup RPC gateway for Solana Mainnet and 13 EVM chains paid per call in USDC or SOL over HTTP 402 (x402 v2). It supports WebSocket subscriptions, Yellowstone gRPC streaming, auto-chunked batch limits (10k getMultipleAccounts, 500k eth_getLogs), Streamable HTTP MCP, and A2A discovery.",
    sector: "Infrastructure",
    type: "Platform",
    links: {
      website: "https://holosol.xyz",
      app: "https://ftl.holosol.xyz",
      docs: "https://holosol.xyz/llms.txt",
    },
    socials: {
      github: "https://github.com/staccDOTsol/holosol-iaas",
    },
  },
  defaultLogoId: "mark",
  logos: [
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: holosolMark,
      theme: "dark",
      kind: "mark",
      background: "dark",
    },
  ],
} satisfies CompanyRecord;
