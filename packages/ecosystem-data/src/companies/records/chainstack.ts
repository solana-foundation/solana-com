import type { CompanyRecord } from "../../types";
import chainstackLogoLight from "../../../assets/companies/chainstack/logo-light.svg";
import chainstackLogo from "../../../assets/companies/chainstack/logo.svg";
import chainstackMarkLight from "../../../assets/companies/chainstack/mark-light.svg";
import chainstackMark from "../../../assets/companies/chainstack/mark.svg";

export const chainstack = {
  id: "chainstack",
  slug: "chainstack",
  name: "Chainstack",
  profile: {
    tagline: "Enterprise-grade reliability at predictable costs.",
    summary:
      "Chainstack is a blockchain infrastructure provider offering Solana RPC endpoints, dedicated nodes and Yellowstone gRPC streaming.",
    description:
      "Chainstack provides RPC infrastructure for more than 70 chains, with geo-balanced global nodes, managed dedicated nodes and self-hosted node tooling. For Solana it offers HTTPS and WebSocket RPC endpoints, Yellowstone gRPC streaming, archive data and transaction-landing services. The company publishes open-source SDKs and developer tooling on GitHub.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://chainstack.com",
    },
    socials: {
      x: "https://x.com/ChainstackHQ",
      linkedin: "https://www.linkedin.com/company/chainstack/",
      github: "https://github.com/chainstacklabs",
      discord: "https://discord.gg/Cymtg2f7pX",
      telegram: "https://t.me/chainstack",
      youtube: "https://www.youtube.com/c/Chainstack",
    },
  },
  defaultLogoId: "logo",
  logos: [
    {
      id: "logo",
      fileName: "logo.svg",
      format: "svg",
      source: chainstackLogo,
      kind: "logo",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: chainstackLogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: chainstackMark,
      kind: "mark",
    },
    {
      id: "mark-light",
      fileName: "mark-light.svg",
      format: "svg",
      source: chainstackMarkLight,
      theme: "dark",
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
