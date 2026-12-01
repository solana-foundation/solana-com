"use client";

import { useTranslations } from "next-intl";
import {
  EIP712_SECTIONS,
  RESOURCE_CARD_URLS,
} from "@/data/developers/evm-to-svm/eip712";
import { MigrationDocsLayout } from "../components/migration-docs-layout";
import { GuideSections } from "../components/migration-guide-blocks";

const NAMESPACE = "developers-evm-to-svm-eip712";

export function DevelopersEvmToSvmEip712Page() {
  const t = useTranslations(NAMESPACE);

  return (
    <MigrationDocsLayout
      activeUrl="/developers/migrate-to-solana/eip712"
      headline={t("hero.headline")}
      bodyHtml={t.raw("hero.body") as string}
      tocHeadline={t("tocHeadline")}
      toc={EIP712_SECTIONS.map((section) => ({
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
      <GuideSections namespace={NAMESPACE} sections={EIP712_SECTIONS} />
    </MigrationDocsLayout>
  );
}
