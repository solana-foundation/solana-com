import type { CompanyRecord } from "../../types";
import orbitflareBreakpoint2026White from "../../../assets/companies/orbitflare/breakpoint-2026-white.svg";
import orbitflareLogoLight from "../../../assets/companies/orbitflare/logo-light.svg";
import orbitflareMark from "../../../assets/companies/orbitflare/mark.svg";

export const orbitflare = {
  id: "orbitflare",
  slug: "orbitflare",
  name: "OrbitFlare",
  profile: {
    tagline: "Enterprise-grade Solana RPC infrastructure",
    summary:
      "OrbitFlare provides Solana RPC nodes, gRPC data streaming and transaction landing infrastructure for applications, trading bots and analytics.",
    description:
      "OrbitFlare operates managed Solana JSON-RPC over HTTP and WebSocket across global regions, with paid plans priced by capacity rather than request credits. Its data products include Jetstream and Yellowstone gRPC streaming, Shredstream for raw shreds, and Solana APIs for tokens, NFTs and asset proofs. The company also offers a dedicated transaction delivery route, dedicated infrastructure and staking with its validator.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://orbitflare.com",
    },
    socials: {
      x: "https://x.com/orbitflarenodes",
      linkedin: "https://www.linkedin.com/company/orbitflare",
      github: "https://github.com/orbitflare",
      discord: "https://discord.gg/orbitflare",
      telegram: "https://t.me/orbitflare",
    },
  },
  defaultLogoId: "breakpoint-2026-white",
  logos: [
    {
      id: "breakpoint-2026-white",
      fileName: "breakpoint-2026-white.svg",
      format: "svg",
      source: orbitflareBreakpoint2026White,
      theme: "dark",
      treatment: "monotone",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: orbitflareLogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: orbitflareMark,
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
