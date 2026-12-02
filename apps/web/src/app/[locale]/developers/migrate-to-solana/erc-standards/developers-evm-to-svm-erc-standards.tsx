"use client";

import { useTranslations } from "next-intl";
import {
  ERC_STANDARDS_SECTIONS,
  RESOURCE_CARD_URLS,
} from "@/data/developers/evm-to-svm/erc-standards";
import { MigrationDocsLayout } from "../components/migration-docs-layout";
import { GuideSections } from "../components/migration-guide-blocks";

const NAMESPACE = "developers-evm-to-svm-erc-standards";

export function DevelopersEvmToSvmErcStandardsPage() {
  const t = useTranslations(NAMESPACE);

  return (
    <MigrationDocsLayout
      activeUrl="/developers/migrate-to-solana/erc-standards"
      headline={t("hero.headline")}
      bodyHtml={t.raw("hero.body") as string}
      tocHeadline={t("tocHeadline")}
      toc={ERC_STANDARDS_SECTIONS.map((section) => ({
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
      <GuideSections namespace={NAMESPACE} sections={ERC_STANDARDS_SECTIONS} />
    </MigrationDocsLayout>
  );
}
