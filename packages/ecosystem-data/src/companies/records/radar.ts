import type { CompanyRecord } from "../../types";
import radarLogo from "../../../assets/companies/radar/logo.png";

export const radar = {
  id: "radar",
  slug: "radar",
  name: "Radar",
  profile: {
    tagline: "62-chain token screener and Solana launch forensics platform.",
    summary:
      "62-chain token screener and Solana launch forensics platform with rug-risk scoring, sniper and bundle detection, deployer history, and a free public MCP server. No wallet required.",
    sector: "Developer Tools",
    type: "Platform",
    links: {
      website: "https://radarscreener.xyz",
    },
    socials: {
      x: "https://x.com/RadarDexHQ",
      github: "https://github.com/RadarDexHQ",
      telegram: "https://t.me/Radardexhq",
    },
  },
  defaultLogoId: "logo",
  logos: [
    {
      id: "logo",
      fileName: "logo.png",
      format: "png",
      source: radarLogo,
      kind: "logo",
    },
  ],
} satisfies CompanyRecord;
