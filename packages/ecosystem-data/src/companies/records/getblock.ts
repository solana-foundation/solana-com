import type { CompanyRecord } from "../../types";
import getblockLogoDark from "../../../assets/companies/getblock/logo-dark.svg";
import getblockLogoLight from "../../../assets/companies/getblock/logo-light.svg";
import getblockMark from "../../../assets/companies/getblock/mark.svg";

export const getblock = {
  id: "getblock",
  slug: "getblock",
  name: "GetBlock",
  profile: {
    tagline: "The infrastructure layer for crypto",
    summary:
      "GetBlock provides RPC node access and blockchain data APIs for more than 130 networks, including Solana.",
    description:
      "GetBlock offers shared, fixed-throughput and dedicated blockchain nodes over JSON-RPC, WebSocket, REST, GraphQL and gRPC. Its Solana products include RPC endpoints, Yellowstone gRPC, shred streams and market data. It also provides real-time and historical data APIs, webhooks, and risk and AML checks.",
    founded: "2019",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://getblock.io",
    },
    socials: {
      x: "https://x.com/getblockio",
      linkedin: "https://www.linkedin.com/company/getblock/",
      github: "https://github.com/GetBlock-io",
      discord: "https://discord.com/invite/getblock-686478398884675584",
      telegram: "https://t.me/getblockio_eng",
      youtube: "https://www.youtube.com/c/GetBlock",
    },
  },
  defaultLogoId: "logo-dark",
  logos: [
    {
      id: "logo-dark",
      fileName: "logo-dark.svg",
      format: "svg",
      source: getblockLogoDark,
      theme: "light",
      kind: "logo",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: getblockLogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: getblockMark,
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
