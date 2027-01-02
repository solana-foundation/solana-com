import type { CompanyRecord } from "../../types";
import node101LogoDark from "../../../assets/companies/node101/logo-dark.svg";
import node101LogoLight from "../../../assets/companies/node101/logo-light.svg";
import node101MarkDark from "../../../assets/companies/node101/mark-dark.svg";
import node101MarkLight from "../../../assets/companies/node101/mark-light.svg";

export const node101 = {
  id: "node101",
  slug: "node101",
  name: "node101",
  profile: {
    tagline: "Infra provider of digital assets.",
    summary:
      "node101 runs shared and dedicated RPC nodes on 101+ networks, including Solana, and staking services on 60+ networks.",
    description:
      "node101 is a blockchain infrastructure company. On Solana it offers private RPC endpoints over JSON-RPC, WebSocket and Yellowstone gRPC, in flat monthly packages or as dedicated nodes. It also runs RPC and staking infrastructure on 101+ networks for exchanges, custodians and developers, and is ISO 27001 certified.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://node101.io",
      docs: "https://node101.io/en/rpc/docs/network/solana",
    },
    socials: {
      x: "https://x.com/node_101",
      linkedin: "https://www.linkedin.com/company/node101/",
      github: "https://github.com/node101-io",
      youtube: "https://www.youtube.com/@node101",
    },
  },
  defaultLogoId: "logo-dark",
  logos: [
    {
      id: "logo-dark",
      fileName: "logo-dark.svg",
      format: "svg",
      source: node101LogoDark,
      theme: "light",
      kind: "logo",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: node101LogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "mark-dark",
      fileName: "mark-dark.svg",
      format: "svg",
      source: node101MarkDark,
      theme: "light",
      kind: "mark",
    },
    {
      id: "mark-light",
      fileName: "mark-light.svg",
      format: "svg",
      source: node101MarkLight,
      theme: "dark",
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
