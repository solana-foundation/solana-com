import {
  getCompanyLogos,
  resolveImportedAssetSrc,
  type CompanyLogoAsset,
} from "@workspace/ecosystem-data";
import { RPC_PROVIDERS } from "@workspace/ecosystem-data/rpc";

/** A square brand mark; `plate` marks artwork that needs a light surface. */
export type RpcProviderMark = { src: string; plate: boolean };

/** Provider id → brand mark for the directory's dark surface. */
export type RpcProviderLogos = Readonly<
  Partial<Record<string, RpcProviderMark>>
>;

// Brand colour first, then artwork made for dark UIs, then light-only artwork.
const themeRank = (logo: CompanyLogoAsset) =>
  logo.theme === undefined ? 0 : logo.theme === "dark" ? 1 : 2;
const formatRank = (logo: CompanyLogoAsset) => (logo.format === "svg" ? 0 : 1);

/** Resolved on the server so the client bundle never pulls in the company registry. */
export function getRpcProviderLogos(): RpcProviderLogos {
  const logos: Record<string, RpcProviderMark> = {};
  for (const provider of RPC_PROVIDERS) {
    if (!provider.companyId) continue;
    const [mark] = getCompanyLogos(provider.companyId)
      .filter((logo) => logo.kind === "mark")
      .sort(
        (a, b) => themeRank(a) - themeRank(b) || formatRank(a) - formatRank(b),
      );
    if (!mark) continue;
    logos[provider.id] = {
      src: resolveImportedAssetSrc(mark.source),
      plate: mark.theme === "light",
    };
  }
  return logos;
}
