import type { Metadata } from "next";
import { getCompanyLogoSrc, type CompanyId } from "@workspace/ecosystem-data";
import { getAlternates } from "@workspace/i18n/routing";
import { getTranslations } from "@workspace/i18n/server";
import { getBaseMetadata } from "@/app/metadata";
import { QUANTUM_DIRECTORY } from "@/data/quantum";
import { QuantumPage } from "./quantum-page";

type Props = { params: Promise<{ locale: string }> };

// Target-date labels depend on the current date, so re-render hourly.
export const revalidate = 3600;

/** Resolved on the server so the client bundle never pulls in the registry. */
function getDirectoryLogos() {
  const logos: Record<string, string> = {};
  for (const entry of QUANTUM_DIRECTORY) {
    if (!("companyId" in entry)) continue;
    const src = getCompanyLogoSrc(entry.companyId as CompanyId);
    if (src) logos[entry.id] = src;
  }
  return logos;
}

export default function Page() {
  return <QuantumPage now={new Date()} logos={getDirectoryLogos()} />;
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
