import { DevelopersChainMigrationPage } from "./developers-chain-migration";
import { getAlternates } from "@workspace/i18n/routing";
import { getTranslations } from "next-intl/server";
import { getDisplayMetrics } from "@/lib/metrics/present";
import { WHY_METRICS } from "./why-solana";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 60;

export default async function Page(_props: Props) {
  const whyMetrics = await getDisplayMetrics(WHY_METRICS);
  return <DevelopersChainMigrationPage whyMetrics={whyMetrics} />;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations("developers-migrate-hub");
  return {
    title: t("meta.seoTitle"),
    description: t("meta.seoDescription"),
    alternates: getAlternates("/developers/migrate-to-solana", locale),
  };
}
