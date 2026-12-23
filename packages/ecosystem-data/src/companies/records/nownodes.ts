import type { CompanyRecord } from "../../types";
import nownodesLogoDark from "../../../assets/companies/nownodes/logo-dark.svg";
import nownodesLogoLight from "../../../assets/companies/nownodes/logo-light.svg";
import nownodesMarkPng from "../../../assets/companies/nownodes/mark.png";
import nownodesMark from "../../../assets/companies/nownodes/mark.svg";

export const nownodes = {
  id: "nownodes",
  slug: "nownodes",
  name: "NOWNodes",
  profile: {
    tagline: "Blockchain nodes and RPC API for 120+ networks",
    summary:
      "NOWNodes is a multichain node and API provider that offers shared and dedicated Solana RPC and WebSocket endpoints.",
    description:
      "NOWNodes provides managed blockchain node access through API keys, covering Solana alongside more than 120 other networks. Its Solana service includes JSON-RPC and WebSocket endpoints for sending transactions, reading block and account data, and monitoring on-chain activity. Plans range from shared access with a free starter tier to dedicated nodes.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://nownodes.io",
    },
    socials: {
      x: "https://x.com/NowNodes",
      linkedin: "https://www.linkedin.com/company/nownodesio",
      github: "https://github.com/NOWNodes",
      discord: "https://discord.gg/2bdaPmG2R3",
      telegram: "https://t.me/nownodes",
    },
  },
  defaultLogoId: "logo-dark",
  logos: [
    {
      id: "logo-dark",
      fileName: "logo-dark.svg",
      format: "svg",
      source: nownodesLogoDark,
      theme: "light",
      kind: "logo",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: nownodesLogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      // "Nodes" is near-black outside the file's own dark-scheme rule.
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: nownodesMark,
      theme: "light",
      kind: "mark",
    },
    {
      id: "mark-png",
      fileName: "mark.png",
      format: "png",
      source: nownodesMarkPng,
      kind: "mark",
      background: "light",
    },
  ],
} satisfies CompanyRecord;
