import type { CompanyRecord } from "../../types";
import spectrumNodesLogoLight from "../../../assets/companies/spectrum-nodes/logo-light.png";
import spectrumNodesMark from "../../../assets/companies/spectrum-nodes/mark.png";

export const spectrumNodes = {
  id: "spectrum-nodes",
  slug: "spectrum-nodes",
  name: "Spectrum Nodes",
  legalName: "Simply VC Limited",
  profile: {
    tagline: "Blockchain RPC infrastructure and data APIs",
    summary:
      "Spectrum Nodes provides hosted Solana RPC and APIs for wallet portfolios and token metadata.",
    description:
      "Spectrum Nodes operates RPC infrastructure across Solana and other blockchains. It offers dedicated Solana RPC nodes in the Netherlands and Canada. Its Solana data API exposes wallet holdings, SPL and Token-2022 metadata, and Jupiter swap quotes.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://spectrumnodes.com/",
      docs: "https://spectrumnodes.com/docs/chains/solana",
      blog: "https://spectrumnodes.com/blog",
    },
    socials: {
      x: "https://x.com/SpectrumNodes",
      github: "https://github.com/Spectrum-Nodes",
      linkedin: "https://www.linkedin.com/company/spectrumnodes/",
      telegram: "https://t.me/spectrumnodes",
    },
  },
  defaultLogoId: "logo-light",
  logos: [
    {
      id: "logo-light",
      fileName: "logo-light.png",
      format: "png",
      source: spectrumNodesLogoLight,
      theme: "light",
      kind: "logo",
    },
    {
      id: "mark",
      fileName: "mark.png",
      format: "png",
      source: spectrumNodesMark,
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
