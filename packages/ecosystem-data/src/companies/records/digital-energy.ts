import type { CompanyRecord } from "../../types";
import digitalEnergyLogoLight from "../../../assets/companies/digital-energy/logo-light.svg";
import digitalEnergyMark from "../../../assets/companies/digital-energy/mark.svg";

export const digitalEnergy = {
  id: "digital-energy",
  slug: "digital-energy",
  name: "Digital Energy",
  profile: {
    tagline: "Solana RPC infrastructure for production applications",
    summary:
      "Digital Energy is an independent Solana validator operator that also runs a subscription Solana JSON-RPC service for production applications.",
    description:
      "Digital Energy runs a Solana validator on dedicated bare-metal servers and issues the digitalSOL liquid staking token through Sanctum. Its RPC service provides Solana JSON-RPC and WebSocket access behind a single API key, with IP allowlisting, domain allowlisting and key revocation. Plans range from a free tier to enterprise subscriptions, and AI agents can pay per request in USDC over x402 or MPP without an account.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://rpc-landing.digital-energy.io",
    },
    socials: {
      x: "https://x.com/DigitalEnergyX",
      github: "https://github.com/Digitalenergyllc",
      telegram: "https://t.me/Digital_Energy_LLC",
    },
  },
  defaultLogoId: "mark",
  logos: [
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: digitalEnergyMark,
      kind: "mark",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: digitalEnergyLogoLight,
      theme: "dark",
      kind: "logo",
    },
  ],
} satisfies CompanyRecord;
