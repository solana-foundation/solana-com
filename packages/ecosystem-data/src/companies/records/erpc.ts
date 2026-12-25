import type { CompanyRecord } from "../../types";
import erpcLogoDark from "../../../assets/companies/erpc/logo-dark.svg";
import erpcLogoLight from "../../../assets/companies/erpc/logo-light.svg";
import erpcMarkDark from "../../../assets/companies/erpc/mark-dark.svg";
import erpcMarkLight from "../../../assets/companies/erpc/mark-light.svg";

export const erpc = {
  id: "erpc",
  slug: "erpc",
  name: "ERPC",
  profile: {
    tagline: "Zero-distance infrastructure for Solana",
    summary:
      "ERPC is a zero-distance platform for Solana: run your app on ERPC VPS or bare metal in the same data center as its RPC, Yellowstone gRPC and Shreds nodes.",
    description:
      "ERPC runs both sides of the connection: the Solana RPC and streaming nodes, and the servers your app runs on. At supported sites, an app on ERPC VPS or bare metal reaches RPC, Yellowstone Geyser gRPC and Shreds inside the same data center, without crossing the public internet. ERPC also offers stake-weighted transaction sending and dedicated RPC nodes. Its Solana nodes run in Frankfurt, Amsterdam, New York, Tokyo and Singapore. ERPC is operated by ELSOUL LABO B.V.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://erpc.global/en/",
      docs: "https://erpc.global/en/doc/",
    },
    socials: {
      x: "https://x.com/ERPCglobal",
      github: "https://github.com/elsoul",
      youtube: "https://www.youtube.com/@ERPCglobal",
    },
  },
  defaultLogoId: "logo-dark",
  logos: [
    {
      id: "logo-dark",
      fileName: "logo-dark.svg",
      format: "svg",
      source: erpcLogoDark,
      theme: "light",
      kind: "logo",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: erpcLogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "mark-dark",
      fileName: "mark-dark.svg",
      format: "svg",
      source: erpcMarkDark,
      theme: "light",
      kind: "mark",
    },
    {
      id: "mark-light",
      fileName: "mark-light.svg",
      format: "svg",
      source: erpcMarkLight,
      theme: "dark",
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
