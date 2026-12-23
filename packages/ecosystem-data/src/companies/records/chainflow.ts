import type { CompanyRecord } from "../../types";
import chainflowLogoDarkPng from "../../../assets/companies/chainflow/logo-dark.png";
import chainflowMarkPng from "../../../assets/companies/chainflow/mark.png";

export const chainflow = {
  id: "chainflow",
  slug: "chainflow",
  name: "Chainflow",
  profile: {
    tagline: "We keep stake decentralized.",
    summary:
      "Chainflow is an independent validator operator that runs a Solana validator and offers RPC nodes, liquid staking and validator tooling.",
    description:
      "Chainflow has operated proof-of-stake validators since 2017 and runs non-custodial staking on more than 10 networks, including Solana. On Solana it offers validator-grade RPC nodes to community-focused projects on request, the chainSOL liquid staking token, an x402 payment facilitator and an offline signing toolkit. It also publishes Nakaflow, a Nakamoto Coefficient tracker.",
    founded: "2017",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://chainflow.io",
    },
    socials: {
      x: "https://x.com/ChainflowPOS",
      linkedin: "https://www.linkedin.com/company/100003970/",
      github: "https://github.com/Chainflow",
      youtube: "https://www.youtube.com/@ChainflowPOS",
    },
  },
  defaultLogoId: "logo-dark-png",
  logos: [
    {
      id: "logo-dark-png",
      fileName: "logo-dark.png",
      format: "png",
      source: chainflowLogoDarkPng,
      theme: "light",
      kind: "logo",
    },
    {
      // Black artwork with a transparent centre: needs a light surface.
      id: "mark-png",
      fileName: "mark.png",
      format: "png",
      source: chainflowMarkPng,
      theme: "light",
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
