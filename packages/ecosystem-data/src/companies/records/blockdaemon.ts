import type { CompanyRecord } from "../../types";
import blockdaemonLogoDark from "../../../assets/companies/blockdaemon/logo-dark.svg";
import blockdaemonLogoLight from "../../../assets/companies/blockdaemon/logo-light.svg";
import blockdaemonLogo from "../../../assets/companies/blockdaemon/logo.svg";
import blockdaemonMarkLight from "../../../assets/companies/blockdaemon/mark-light.svg";
import blockdaemonMark from "../../../assets/companies/blockdaemon/mark.svg";

export const blockdaemon = {
  id: "blockdaemon",
  slug: "blockdaemon",
  name: "Blockdaemon",
  profile: {
    tagline: "Helping financial institutions scale digital ecosystems.",
    summary:
      "Blockdaemon provides institutional blockchain infrastructure, including dedicated Solana nodes, RPC access and validator operations.",
    description:
      "Blockdaemon offers transaction, data and infrastructure services across more than 50 networks for financial institutions. On Solana it provides dedicated nodes, RPC access, validator management and wallet connectivity. Its platform also includes MPC key management, institutional staking, event streaming and historical data APIs.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://www.blockdaemon.com",
    },
    socials: {
      x: "https://x.com/BlockdaemonHQ",
      linkedin: "https://www.linkedin.com/company/blockdaemon/",
      youtube: "https://www.youtube.com/@Blockdaemon",
    },
  },
  defaultLogoId: "logo",
  logos: [
    {
      id: "logo",
      fileName: "logo.svg",
      format: "svg",
      source: blockdaemonLogo,
      theme: "light",
      kind: "logo",
    },
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: blockdaemonLogoLight,
      theme: "dark",
      kind: "logo",
    },
    {
      id: "logo-dark",
      fileName: "logo-dark.svg",
      format: "svg",
      source: blockdaemonLogoDark,
      theme: "light",
      kind: "logo",
    },
    {
      // Brand purple is low contrast on near-black; mark-light covers dark UIs.
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: blockdaemonMark,
      theme: "light",
      kind: "mark",
    },
    {
      id: "mark-light",
      fileName: "mark-light.svg",
      format: "svg",
      source: blockdaemonMarkLight,
      theme: "dark",
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
