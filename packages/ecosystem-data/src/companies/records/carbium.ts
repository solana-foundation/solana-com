import type { CompanyRecord } from "../../types";
import carbiumLogoDark from "../../../assets/companies/carbium/logo-dark.svg";
import carbiumLogoLight from "../../../assets/companies/carbium/logo-light.svg";
import carbiumMarkDark from "../../../assets/companies/carbium/mark-dark.svg";
import carbiumMarkLight from "../../../assets/companies/carbium/mark-light.svg";

// Company profile and original brand assets: https://www.carbium.io/press
export const carbium = {
  id: "carbium",
  slug: "carbium",
  name: "Carbium",
  profile: {
    tagline: "Solana RPC, streaming and APIs for developers",
    summary:
      "Carbium provides Solana RPC, data streaming, swap APIs and token data on hardware it owns and operates in Switzerland.",
    description:
      "Carbium is a Solana infrastructure company operating in Switzerland. Its services include JSON-RPC and WebSocket access, Carbon Stream Yellowstone gRPC, and asset and token data APIs. Carbium Swap API returns swap quotes and unsigned transactions for applications to sign, alongside its non-custodial swap application.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://carbium.sh/",
      docs: "https://carbium.sh/docs",
    },
    socials: {
      x: "https://x.com/carbiumio",
      discord: "https://discord.gg/82y3FXCqWw",
      github: "https://github.com/carbium-sh",
    },
  },
  defaultLogoId: "logo-light",
  logos: [
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: carbiumLogoLight,
      theme: "light",
      kind: "logo",
    },
    {
      id: "logo-dark",
      fileName: "logo-dark.svg",
      format: "svg",
      source: carbiumLogoDark,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "mark-light",
      fileName: "mark-light.svg",
      format: "svg",
      source: carbiumMarkLight,
      theme: "light",
      kind: "mark",
    },
    {
      id: "mark-dark",
      fileName: "mark-dark.svg",
      format: "svg",
      source: carbiumMarkDark,
      theme: "dark",
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
