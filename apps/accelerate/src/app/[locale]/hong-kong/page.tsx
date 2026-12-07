import type { Metadata } from "next";
import {
  Hero,
  EventDetails,
  AgendaBanner,
  SpeakersComingSoon,
  FAQ,
  GettingThere,
  FooterCTA,
  HashScroll,
  PartnerStrap,
} from "@/components";
import { VideoCarousel, StayUpdated } from "@/components/homepage";
import { config } from "@/config";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { getPageMetadata } from "../../metadata";
import { buildEventStructuredData } from "../../seo";
import { hongKong2027 } from "@/data/events";
import { getTranslations } from "@workspace/i18n/server";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "accelerate.metadata",
  });

  return getPageMetadata({
    locale,
    path: "/hong-kong",
    title: t("hongKong2027.title"),
    description: t("hongKong2027.description"),
    siteTitle: t("site.title"),
    siteDescription: t("site.description"),
    keywords: [
      "Solana Accelerate APAC",
      "Solana Hong Kong 2027",
      "Hong Kong blockchain conference",
      "Solana APAC event",
    ],
  });
}

/**
 * Hong Kong 2027 in its pre-event state: dates and venue are set, the agenda
 * and speakers sections say they are coming, and the 2026 session recordings
 * and email signup fill in until the program is confirmed. Sponsors return
 * when they are announced. The 2026 recap lives at /hong-kong/2026.
 */
export default async function HongKongPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "accelerate.metadata",
  });
  const { navKey, translations, lumaId, lumaUrl, registrationOpen } =
    hongKong2027;

  return (
    <>
      <SeoJsonLd
        data={buildEventStructuredData(
          {
            ...config.events.hongKong2027,
            name: t("hongKong2027.eventName"),
            description: t("hongKong2027.eventDescription"),
          },
          "/hong-kong",
        )}
      />
      <HashScroll />
      <Hero
        translationPrefix={translations}
        showVideo={false}
        showCta={registrationOpen}
        lumaId={lumaId}
        currentEvent={navKey}
      />
      <PartnerStrap
        translationPrefix={`${translations}.partner`}
        logoImage="/images/consensus-hong-kong-logo.svg"
        logoWidth={935}
        logoHeight={281}
        href={lumaUrl}
      />
      <EventDetails
        translationPrefix={`${translations}.eventDetails`}
        showFocusTopics={false}
        showIntro
      />
      <AgendaBanner
        id="agenda"
        translationPrefix={`${translations}.agendaBanner`}
        agendaPath="#stay-updated"
        showSessionsCount={false}
        showSpeakersCount={false}
      />
      <SpeakersComingSoon translationPrefix={`${translations}.speakers`} />
      {/* Homepage sections assume white text from their page wrapper. */}
      <div className="text-white">
        <VideoCarousel />
        <StayUpdated placement="hong_kong_2027_stay_updated" />
      </div>
      <FAQ translationPrefix={`${translations}.faq`} />
      <GettingThere translationPrefix={`${translations}.gettingThere`} />
      <FooterCTA
        translationPrefix={`${translations}.footerCta`}
        lumaId={lumaId}
        showCta={registrationOpen}
      />
    </>
  );
}
