import type { CompanyRecord } from "../../types";
import blueshiftMark from "../../../assets/companies/blueshift/mark.svg";

export const blueshift = {
  id: "blueshift",
  slug: "blueshift",
  name: "Blueshift",
  profile: null,
  defaultLogoId: "mark",
  logos: [
    {
      id: "mark",
      fileName: "mark.svg",
      format: "svg",
      source: blueshiftMark,
      kind: "mark",
    },
  ],
} satisfies CompanyRecord;
