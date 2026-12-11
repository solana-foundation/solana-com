import type { Metadata } from "next";
import { config } from "@/config";
import {
  HomepageNav,
  HomepageHero,
  HeroWaveWrapper,
  // LiveBanner,
  EventLineup,
  Highlights,
  VideoCarousel,
  KeyStats,
  StayUpdated,
  HomepageFooter,
} from "@/components/homepage";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { VelocityMarquee } from "@/components/VelocityMarquee";
import { buildEventSeriesStructuredData } from "../seo";
import { getPageMetadata } from "../metadata";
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
    path: "/",
    title: t("home2027.title"),
    description: t("home2027.description"),
    siteTitle: t("series.title"),
    siteDescription: t("series.description"),
    keywords: [
      ...new Set([
        ...config.siteMetadata.keywords,
        "Solana Accelerate 2027",
        "Solana Accelerate 2026",
        "Solana events",
        "Hong Kong blockchain event",
        "Miami blockchain event",
      ]),
    ],
  });
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "accelerate.metadata",
  });

  const tHome = await getTranslations({
    locale,
    namespace: "accelerate.homepage",
  });

  return (
    <main className="relative overflow-x-clip bg-black text-white">
      <SeoJsonLd
        data={buildEventSeriesStructuredData({
          name: t("series.title"),
          description: t("series.description"),
          events: [
            {
              event: {
                ...config.events.hongKong2027,
                name: t("hongKong2027.eventName"),
                description: t("hongKong2027.eventDescription"),
              },
              path: "/hong-kong",
            },
            {
              event: {
                ...config.events.miami2027,
                name: t("miami2027.eventName"),
                description: t("miami2027.eventDescription"),
              },
              path: "/",
            },
            {
              event: {
                ...config.events.hongKong,
                name: t("hongKong.eventName"),
                description: t("hongKong.eventDescription"),
              },
              path: "/hong-kong/2026",
            },
            {
              event: {
                ...config.events.miami,
                name: t("miami.eventName"),
                description: t("miami.eventDescription"),
              },
              path: "/miami",
            },
          ],
        })}
      />
      {/* <LiveBanner /> */}
      <HomepageNav />
      <HeroWaveWrapper>
        <HomepageHero />
      </HeroWaveWrapper>
      <VelocityMarquee
        items={tHome("marquee")
          .split("/")
          .map((item) => item.trim())
          .filter(Boolean)}
      />
      <EventLineup edition="upcoming" />
      <StayUpdated />
      <EventLineup edition="past" />
      <Highlights />
      <VideoCarousel />
      <KeyStats />
      <HomepageFooter />
    </main>
  );
}
