import type { Metadata } from "next";
import { getAlternates } from "@workspace/i18n/routing";
import { getTranslations } from "@workspace/i18n/server";
import { getDisplayMetrics } from "@/lib/metrics/present";
import { SECURITY_METRICS, SECURITY_PATH } from "@/data/security";
import figures from "@/data/security-figures.json";
import { SecurityPage } from "./security";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 3600;

export default async function Page(_props: Props) {
  const metrics = await getDisplayMetrics(SECURITY_METRICS);
  return <SecurityPage metrics={metrics} figuresAsOf={figures.asOf} />;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "security.meta" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: getAlternates(SECURITY_PATH, locale),
  };
}
