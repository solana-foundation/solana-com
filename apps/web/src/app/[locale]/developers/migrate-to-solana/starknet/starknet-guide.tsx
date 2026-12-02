"use client";

import { useTranslations } from "next-intl";
import {
  MigrationDocsLayout,
  type MigrationGuideUrl,
} from "../components/migration-docs-layout";
import {
  GuideSections,
  type GuideSection,
} from "../components/migration-guide-blocks";

export function StarknetGuide({
  namespace,
  activeUrl,
  sections,
  nextGuideUrl,
  resourceCardUrls,
}: {
  namespace: string;
  activeUrl: MigrationGuideUrl;
  sections: readonly GuideSection[];
  nextGuideUrl: string;
  resourceCardUrls: readonly string[];
}) {
  const t = useTranslations(namespace);

  return (
    <MigrationDocsLayout
      activeUrl={activeUrl}
      headline={t("hero.headline")}
      bodyHtml={t.raw("hero.body") as string}
      buttons={[{ url: nextGuideUrl, label: t("hero.nextGuide") }]}
      tocHeadline={t("tocHeadline")}
      toc={sections.map((section) => ({
        id: section.id,
        title: t(`sections.${section.id}.title`),
      }))}
      resourceHeadline={t("resourceHeadline")}
      resourceCards={resourceCardUrls.map((url, index) => ({
        heading: t(`resourceCards.${index}.heading`),
        body: t(`resourceCards.${index}.body`),
        ctaLabel: t(`resourceCards.${index}.ctaLabel`),
        url,
      }))}
    >
      <GuideSections namespace={namespace} sections={sections} />
    </MigrationDocsLayout>
  );
}
