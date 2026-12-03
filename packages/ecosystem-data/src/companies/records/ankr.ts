import type { CompanyRecord } from "../../types";
import ankrLogoDark from "../../../assets/companies/ankr/logo-dark.svg";
import ankrLogoLight from "../../../assets/companies/ankr/logo-light.svg";
import ankrLogo from "../../../assets/companies/ankr/logo.svg";
import ankrMarkLight from "../../../assets/companies/ankr/mark-light.svg";
import ankrMark from "../../../assets/companies/ankr/mark.svg";

export const ankr = {
  id: "ankr",
  slug: "ankr",
  name: "Ankr",
  profile: {
    tagline: "Build any Web3 project with leading performance.",
    summary:
      "Ankr provides multichain RPC infrastructure, including public and premium Solana RPC endpoints through its Web3 API platform.",
    description:
      "Ankr runs a distributed network of bare-metal nodes across multiple regions, serving JSON-RPC access to more than 70 blockchains through its Web3 API platform. Solana is supported with HTTPS and WebSocket endpoints. Ankr also offers liquid staking, rollup and sidechain services, and enterprise infrastructure engineering.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://www.ankr.com",
    },
    socials: {
      x: "https://x.com/ankr",
      github: "https://github.com/Ankr-network",
      discord: "https://discord.ankr.com/",
      telegram: "https://t.me/ankrnetwork",
    },
  },
  defaultLogoId: "logo",
  logos: [
    {
      id: "logo",
      fileName: "logo.svg",
      format: "svg",
      source: ankrLogo,
      kind: "logo",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: ankrLogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "logo-dark",
      fileName: "logo-dark.svg",
      format: "svg",
      source: ankrLogoDark,
      theme: "light",
      kind: "logo",
    },
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: ankrMark,
      kind: "mark",
    },
    {
      id: "mark-light",
      fileName: "mark-light.svg",
      format: "svg",
      source: ankrMarkLight,
      theme: "dark",
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
