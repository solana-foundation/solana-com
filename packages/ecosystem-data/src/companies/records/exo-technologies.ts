import type { CompanyRecord } from "../../types";
import exoTechnologiesLogoLight from "../../../assets/companies/exo-technologies/logo-light.svg";

export const exoTechnologies = {
  id: "exo-technologies",
  slug: "exo-technologies",
  name: "Exo Technologies",
  profile: null,
  defaultLogoId: "logo-light",
  logos: [
    {
      id: "logo-light",
      fileName: "logo-light.svg",
      format: "svg",
      source: exoTechnologiesLogoLight,
      theme: "dark",
    },
  ],
} satisfies CompanyRecord;
