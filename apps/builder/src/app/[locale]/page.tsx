import {
  buildBuilderJsonLd,
  serializeJsonLd,
} from "@@/src/lib/structured-data";
import { About } from "@@/src/components/About";
import { ComeBuild } from "@@/src/components/ComeBuild";
import { Faq } from "@@/src/components/Faq";
import { Footer } from "@@/src/components/Footer";
import { Forge } from "@@/src/components/Forge";
import { GetInvolved } from "@@/src/components/GetInvolved";
import { Header } from "@@/src/components/Header";
import { Hero } from "@@/src/components/Hero";
import { Program } from "@@/src/components/Program";

type Props = { params: Promise<{ locale: string }> };

// Launch scope is the homepage only, with the sections the copy doc covers.
// components/Campus.tsx (venues) is built but not shown: the copy doc has no
// venue copy and its figures differ. Program shows each day's theme in the
// Figma schedule's block system; its timed sessions and filters, and the
// Speakers section, are intentionally not built until that content is
// announced.
export default async function BuilderPage({ params }: Props) {
  const { locale } = await params;
  const jsonLd = await buildBuilderJsonLd(locale);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(jsonLd),
        }}
      />
      <Header locale={locale} />
      <main>
        <Hero locale={locale} />
        <About locale={locale} />
        <Program locale={locale} />
        <GetInvolved locale={locale} />
        <Faq locale={locale} />
        <ComeBuild locale={locale} />
      </main>
      <Footer locale={locale} />
      <Forge />
    </>
  );
}
