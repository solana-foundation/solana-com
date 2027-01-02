import type { CompanyRecord } from "../../types";
import supanodeMark from "../../../assets/companies/supanode/mark.png";

export const supanode = {
  id: "supanode",
  slug: "supanode",
  name: "Supanode",
  profile: {
    summary:
      "Supanode provides Solana RPC, WebSocket and Yellowstone gRPC streaming, and dedicated nodes.",
    sector: "Infrastructure",
    type: "Company",
    links: {
      website: "https://supanode.xyz",
      docs: "https://supanode.xyz/docs/solana/rpc/overview",
    },
    socials: {
      x: "https://x.com/SupanodeXYZ",
      telegram: "https://telegram.me/supanode_tgs",
    },
  },
  defaultLogoId: "mark",
  logos: [
    {
      id: "mark",
      fileName: "mark.png",
      format: "png",
      source: supanodeMark,
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
