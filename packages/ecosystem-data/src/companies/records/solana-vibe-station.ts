import type { CompanyRecord } from "../../types";
import solanaVibeStationMarkPng from "../../../assets/companies/solana-vibe-station/mark.png";

export const solanaVibeStation = {
  id: "solana-vibe-station",
  slug: "solana-vibe-station",
  name: "Solana Vibe Station",
  profile: {
    tagline: "We own the metal. You get the performance.",
    summary:
      "Solana Vibe Station provides flat-rate Solana RPC, gRPC streaming and transaction landing on hardware it owns and operates.",
    description:
      "Solana Vibe Station runs Solana-only infrastructure on company-owned hardware co-located in data centers in Atlanta and Amsterdam. Its services include RPC with unlimited requests on paid tiers, gRPC streaming, the Lightspeed transaction landing service, dedicated nodes, co-located VPS and validator hosting. It also operates a validator and publishes open-source tools for gRPC and transaction submission.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://solanavibestation.com",
    },
    socials: {
      x: "https://x.com/solvibestation",
      github: "https://github.com/Solana-Vibe-Station",
      discord: "https://discord.gg/solanavibestation",
      youtube: "https://www.youtube.com/@solanavibestation",
    },
  },
  defaultLogoId: "mark-png",
  logos: [
    {
      id: "mark-png",
      fileName: "mark.png",
      format: "png",
      source: solanaVibeStationMarkPng,
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
