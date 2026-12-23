import type { Metadata } from "next";
import { getBaseMetadata } from "@/app/metadata";
import { getAlternates } from "@workspace/i18n/routing";
import { getTranslations } from "@workspace/i18n/server";
import { TokenizedFundPage } from "./tokenized-fund";

type Props = { params: Promise<{ locale: string }> };

// The money market fund landing page; the in-browser demo lives at ./demo.
export default function Page() {
  return <TokenizedFundPage />;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "tokenizedFund.metadata",
  });
  const title = t("title");
  const description = t("description");
  const alternates = getAlternates("/tokenized-fund", locale);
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
