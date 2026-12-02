"use client";

import { useTranslations } from "next-intl";
import {
  COMPLETE_GUIDE_SECTIONS,
  NEXT_GUIDE_URL,
  RESOURCE_CARD_URLS,
} from "@/data/developers/evm-to-svm/complete-guide";
import { MigrationDocsLayout } from "../components/migration-docs-layout";
import { GuideSections } from "../components/migration-guide-blocks";

const NAMESPACE = "developers-evm-to-svm-complete-guide";

export function DevelopersEvmToSvmCompleteGuidePage() {
  const t = useTranslations(NAMESPACE);

  return (
    <MigrationDocsLayout
      activeUrl="/developers/migrate-to-solana/complete-guide"
      headline={t("hero.headline")}
      bodyHtml={t.raw("hero.body") as string}
      buttons={[{ url: NEXT_GUIDE_URL, label: t("hero.nextGuide") }]}
      tocHeadline={t("tocHeadline")}
      toc={COMPLETE_GUIDE_SECTIONS.map((section) => ({
        id: section.id,
        title: t(`sections.${section.id}.title`),
      }))}
      resourceHeadline={t("resourceHeadline")}
      resourceCards={RESOURCE_CARD_URLS.map((url, index) => ({
        heading: t(`resourceCards.${index}.heading`),
        body: t(`resourceCards.${index}.body`),
        ctaLabel: t(`resourceCards.${index}.ctaLabel`),
        url,
      }))}
    >
      <GuideSections namespace={NAMESPACE} sections={COMPLETE_GUIDE_SECTIONS} />
    </MigrationDocsLayout>
  );
}
