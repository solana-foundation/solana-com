import type { Metadata } from "next";
import { getCompanyLogoSrc, type CompanyId } from "@workspace/ecosystem-data";
import { getAlternates } from "@workspace/i18n/routing";
import { getTranslations } from "@workspace/i18n/server";
import { getBaseMetadata } from "@/app/metadata";
import { QUANTUM_DIRECTORY } from "@/data/quantum";
import { fetchLatestLinks } from "@/lib/media/link";
import { fetchLatestPosts } from "@/lib/media/post";
import { QuantumPage } from "./quantum-page";

type Props = { params: Promise<{ locale: string }> };

// Target-date labels depend on the current date, so re-render hourly.
export const revalidate = 3600;

/** Resolved on the server so the client bundle never pulls in the registry. */
function getDirectoryLogos() {
  const logos: Record<string, string> = {};
  for (const entry of QUANTUM_DIRECTORY) {
    if (!("companyId" in entry)) continue;
    // The tile is a small square, so use the mark when a company has one.
    const src = getCompanyLogoSrc(entry.companyId as CompanyId, {
      kind: "mark",
    });
    if (src) logos[entry.id] = src;
  }
  return logos;
}

export default async function Page() {
  // Media posts and links carry the `quantum` tag.
  const [{ posts }, { links }] = await Promise.all([
    fetchLatestPosts({ tag: "quantum", limit: 6 }),
    fetchLatestLinks({ tag: "quantum", limit: 50 }),
  ]);
  return (
    <QuantumPage
      now={new Date()}
      logos={getDirectoryLogos()}
      news={{ posts, links }}
    />
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "quantum.metadata" });
  const title = t("title");
  const description = t("description");
  const alternates = getAlternates("/quantum", locale);
  const base = getBaseMetadata(locale);

  return {
    ...base,
    title,
    description,
    alternates,
    openGraph: {
      ...base.openGraph,
      type: "website",
      title,
      description,
      url: alternates.canonical,
      siteName: "Solana",
    },
    twitter: {
      ...base.twitter,
      card: "summary_large_image",
      title,
      description,
    },
  };
}
