import {
  getCompany,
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

/** Company channels shown as icons on each provider card, in display order. */
export const RPC_PROVIDER_LINK_KINDS = [
  "website",
  "docs",
  "x",
  "github",
  "discord",
  "telegram",
  "linkedin",
  "youtube",
  "medium",
] as const;

export type RpcProviderLinkKind = (typeof RPC_PROVIDER_LINK_KINDS)[number];

export type RpcProviderLink = { kind: RpcProviderLinkKind; href: string };

/** Provider id → company links and socials from the shared registry. */
export type RpcProviderLinks = Readonly<
  Partial<Record<string, readonly RpcProviderLink[]>>
>;

const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
};

const sameUrl = (a: string, b: string) =>
  a.replace(/\/+$/, "") === b.replace(/\/+$/, "");

/**
 * Resolved on the server with the logos. The website icon always carries the
 * card's own URL (cards no longer print it as text); other channels that
 * repeat that URL are skipped.
 */
export function getRpcProviderLinks(): RpcProviderLinks {
  const links: Record<string, RpcProviderLink[]> = {};
  for (const provider of RPC_PROVIDERS) {
    const profile = provider.companyId
      ? getCompany(provider.companyId)?.profile
      : undefined;
    const channels: Partial<Record<RpcProviderLinkKind, string>> = {
      docs: profile?.links?.docs,
      ...profile?.socials,
      website: provider.url,
    };
    const list = RPC_PROVIDER_LINK_KINDS.flatMap((kind) => {
      const href = channels[kind];
      if (!href || !isHttpUrl(href)) return [];
      if (kind !== "website" && sameUrl(href, provider.url)) return [];
      return [{ kind, href }];
    });
    if (list.length) links[provider.id] = list;
  }
  return links;
}
