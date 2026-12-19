import type { CompanyRecord } from "../../types";
import updownGoMark from "../../../assets/companies/updowngo/mark.svg";

export const updownGo = {
  id: "updowngo",
  slug: "updowngo",
  name: "UpDownGo",
  profile: {
    tagline: "Perpetual markets for price feeds",
    summary: "UpDownGo is a perpetual futures trading platform on Solana.",
    description:
      "Traders can open long or short positions on markets that use price feeds. In markets with Stake enabled, unpaid profit converts into non-transferable shares that earn a portion of future trading fees. Claiming those fees burns the shares and forfeits the unpaid profit.",
    sector: "DeFi",
    type: "Platform",
    links: {
      website: "https://updowngo.app/",
      app: "https://app.updowngo.app/",
    },
    socials: {
      x: "https://x.com/updowngo_app",
    },
  },
  defaultLogoId: "mark",
  logos: [
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: updownGoMark,
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
