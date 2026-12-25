import type { CompanyRecord } from "../../types";
import heliusLogoDark from "../../../assets/companies/helius/logo-dark.svg";
import heliusLogoLight from "../../../assets/companies/helius/logo-light.svg";
import heliusLogo from "../../../assets/companies/helius/logo.svg";
import heliusMark from "../../../assets/companies/helius/mark.svg";

export const helius = {
  id: "helius",
  slug: "helius",
  name: "Helius",
  profile: {
    tagline: "The engine behind Solana's best teams, traders, and tinkerers.",
    summary:
      "Helius builds Solana developer tools and infrastructure, including RPC nodes, data APIs, gRPC streaming and transaction-sending services.",
    description:
      "Helius builds only on Solana. Its platform includes RPC nodes, LaserStream gRPC streaming, webhooks and WebSockets, the Digital Asset Standard (DAS) API for token and NFT data, historical transaction queries, and the Sender service for landing transactions. Helius also operates a validator, offers validator-as-a-service and runs the Orb block explorer.",
    founded: "2022",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://www.helius.dev",
    },
    socials: {
      x: "https://x.com/helius",
      linkedin: "https://www.linkedin.com/company/heliusapi",
      github: "https://github.com/helius-labs",
      discord: "https://discord.com/invite/6GXdee3gBj",
      youtube: "https://www.youtube.com/@helius_labs",
    },
  },
  defaultLogoId: "logo",
  logos: [
    {
      id: "logo",
      fileName: "logo.svg",
      format: "svg",
      source: heliusLogo,
      kind: "logo",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: heliusLogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "logo-dark",
      fileName: "logo-dark.svg",
      format: "svg",
      source: heliusLogoDark,
      theme: "light",
      kind: "logo",
    },
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: heliusMark,
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
