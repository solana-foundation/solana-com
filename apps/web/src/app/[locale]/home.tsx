"use client";

import { Hero } from "@/components/index/hero";
import { CampaignId } from "@/components/index/campaigns/config";
import { Epoch1000Hero } from "@/components/index/campaigns/epoch1000/Epoch1000Hero";
import { Logos } from "@/component-library/logos";
import { Divider } from "@/component-library/divider";
import {
  LOGOS,
  PROJECTS,
  PROJECTS_LOGOS,
  LINKS,
  GET_STARTED_LINKS,
} from "@/data/index/data";
import { CardCarouselSection } from "@/component-library/card-carousel-section";
import { PlaceMediaCard } from "@/component-library/place-media-card";
import { CalendarEvent } from "@/lib/events/fetchCalendarEvents";
import { Performance } from "@/components/index/performance";
import dynamic from "next/dynamic";
import defaultImg from "@@/assets/events/solana-event.jpg";
import { Projects } from "@/components/index/projects";
import { BigBannerCard } from "@/component-library/big-banner-card";
import { BigVideoCard } from "@/component-library/big-video-card";
import { VideoPlayerModal } from "@/component-library/video-modal";
import { YouTubePlaylistItem } from "@/lib/youtube/types";
import { Community } from "@/components/index/community";
import { WhatsUp } from "@/components/index/whats-up";
import { Decor } from "@/components/index/decor";
import { UserCircle as Avatar } from "@boxicons/react/UserCircle";
import { Bank } from "@boxicons/react/Bank";
import { CodeAlt as CodeFilled } from "@boxicons/react/CodeAlt";
import { Signal5 } from "@boxicons/react/Signal5";
import { TachometerAlt } from "@boxicons/react/TachometerAlt";
import { PostItem } from "@/types/media";
import type { StatsGridItem } from "@/component-library/stats-grid";
import type { MetricSourceNoteProps } from "@/component-library/metric-source-note";
import { fetchLatestPosts } from "@/lib/media/post";
import { useEffect, useState, useMemo } from "react";
import { useLocale } from "next-intl";

const TransactionsStat = dynamic(
  () =>
    import("@/components/index/transactions-stat").then(
      (mod) => mod.TransactionsStat,
    ),
  {
    ssr: false,
  },
);

const HERO_BANNERS = [
  {
    bannerEyebrow: "Samsung Wallet + Solana",
    bannerDescription:
      "Samsung Wallet partners with Solana to bring cross-border USDC transfers to Galaxy devices.",
    bannerImgSrc: "/src/img/index/samsung-wallet-promo.webp",
    bannerHref: "/news/samsung-wallet",
    bannerLabel: "Read the announcement",
  },
  {
    bannerEyebrow: "Thank you, London",
    bannerDescription:
      "Watch the Breakpoint 2026 Main Stage and register for Breakpoint 2027 in San Francisco, September 8-10.",
    bannerImgSrc: "/src/img/index/breakpoint-2026-promo.webp",
    bannerHref: "/breakpoint",
    bannerLabel: "See the Breakpoint recap",
    bannerExpiryDate: "2026-12-31",
  },
] as const;

type HeroBanner = (typeof HERO_BANNERS)[number];

const DEFAULT_HERO_BANNER = HERO_BANNERS[0];

const isHeroBannerActive = (banner: HeroBanner, now = new Date()): boolean => {
  const expiry =
    "bannerExpiryDate" in banner ? banner.bannerExpiryDate : undefined;
  if (!expiry) return true;

  return now.toISOString().slice(0, 10) <= expiry;
};

const getRandomHeroBanner = (): HeroBanner => {
  const activeBanners = HERO_BANNERS.filter((banner) =>
    isHeroBannerActive(banner),
  );

  return (
    activeBanners[Math.floor(Math.random() * activeBanners.length)] ??
    DEFAULT_HERO_BANNER
  );
};

interface HomePageProps {
  translations: {
    heroTitle: React.ReactNode;
    heroSubtitle: string;
    heroBannerEyebrow: string;
    heroBannerDescription: string;
    heroBannerLabel: string;
    heroCta: string;
    getStartedTitle: string;
    getStartedTabInstitution: string;
    getStartedTabUser: string;
    getStartedTabDeveloper: string;
    getStartedLinksInstitution: string[];
    getStartedLinksDeveloper: string[];
    getStartedLinksUser: string[];
    eventsTitle: React.ReactNode;
    eventsSubtitle: string;
    eventsCta: string;
    performanceTitle: React.ReactNode;
    performanceSubtitle: string;
    performanceCounterLabels: string[];
    performanceStats: StatsGridItem[];
    whatsUpTitle: React.ReactNode;
    whatsUpCta: string;
    projectsTitle: React.ReactNode;
    projectsCta: string;
    projectsTranslations: {
      name: string;
      stat: string;
      statLabel: string;
      /** Registry source for cards whose stat comes from the metrics registry. */
      source?: MetricSourceNoteProps;
      isMetric: boolean;
    }[];
    newsTitle: React.ReactNode;
    newsButton: string;
    videosTitle: string;
    videosSubtitle: React.ReactNode;
    communityTitle: React.ReactNode;
    communitySubtitle: string;
    communityLinksTranslations: { title: string; description: string }[];
  };
  events: CalendarEvent[];
  firstFeaturedEventIndex: number;
  videos: YouTubePlaylistItem[];
  news: PostItem[];
  /** When set, a campaign hero takes over the top of the page (see campaigns/config.ts). */
  activeCampaign?: CampaignId | null;
}

export function HomePage({
  translations,
  events,
  firstFeaturedEventIndex,
  videos,
  news,
  activeCampaign,
}: HomePageProps) {
  const locale = useLocale();
  const [newsFallback, setNewsFallback] = useState<PostItem[] | null>(null);
  const [heroBanner, setHeroBanner] = useState<HeroBanner>(DEFAULT_HERO_BANNER);
  const bannerHref =
    locale !== "en" && heroBanner.bannerHref.startsWith("/")
      ? `/${locale}${heroBanner.bannerHref}`
      : heroBanner.bannerHref;

  useEffect(() => {
    setHeroBanner(getRandomHeroBanner());
  }, []);

  // Workaround for Vercel preview mode
  // Fetch news fallback if news is empty
  useEffect(() => {
    let isMounted = true;
    if (news.length === 0 && newsFallback === null) {
      fetchLatestPosts({ limit: 10 })
        .then(({ posts }) => {
          if (isMounted) {
            setNewsFallback(posts);
          }
        })
        .catch(() => {
          if (isMounted) {
            // Fallback to empty array if fetch fails to avoid infinite loop
            setNewsFallback([]);
          }
        });
    }
    return () => {
      isMounted = false;
    };
  }, [news, newsFallback]);

  const newsToDisplay = newsFallback || news;

  // Filter and sort events: remove events older than 1 week ago, sort ascending (oldest first)
  const filteredAndSortedEvents = useMemo(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return events
      .filter((event) => {
        if (!event.schedule.from) return false;
        const eventDate = new Date(event.schedule.from);
        return eventDate >= oneWeekAgo;
      })
      .sort((a, b) => {
        const dateA = new Date(a.schedule.from ?? 0).getTime();
        const dateB = new Date(b.schedule.from ?? 0).getTime();
        return dateA - dateB;
      });
  }, [events]);

  return (
    <main className="bg-nd-bg">
      {/* Campaign takeover: when a campaign window is active the default hero
          below is swapped out wholesale — everything else stays untouched.
          Windows live in campaigns/config.ts. */}
      {activeCampaign === "epoch1000" ? (
        <Epoch1000Hero />
      ) : (
        <Hero
          title={translations.heroTitle}
          subtitle={translations.heroSubtitle}
          {...heroBanner}
          bannerHref={bannerHref}
          cta={translations.heroCta}
          bgJsonFilePath="/src/img/index/hero-bg.json"
          bgImageSrc="/src/img/index/hero-bg.webp"
          getStartedTitle={translations.getStartedTitle}
          getStartedTabs={[
            {
              id: "institution",
              title: translations.getStartedTabInstitution,
              Icon: Bank,
            },
            {
              id: "user",
              title: translations.getStartedTabUser,
              Icon: Avatar,
            },
            {
              id: "developer",
              title: translations.getStartedTabDeveloper,
              Icon: CodeFilled,
            },
          ]}
          getStartedLinks={{
            institution: GET_STARTED_LINKS.institution.map((item, index) => ({
              title: translations.getStartedLinksInstitution[index],
              href: item.href,
            })),
            developer: GET_STARTED_LINKS.developer.map((item, index) => ({
              title: translations.getStartedLinksDeveloper[index],
              href: item.href,
            })),
            user: GET_STARTED_LINKS.user.map((item, index) => ({
              title: translations.getStartedLinksUser[index],
              href: item.href,
            })),
          }}
        />
      )}

      <Logos
        className="h-[73px] xl:h-[123px] gap-4 md:gap-3 xl:gap-4 justify-evenly max-w-screen-2xl w-full mx-auto px-5 md:px-8 xl:px-10 py-6 xl:py-11 mt-4 md:mt-6 xl:mt-8"
        itemClassName="h-full m-0 !mr-0 flex-shrink-0"
        logos={LOGOS}
        animation={false}
      />

      <Divider className="pt-4" />

      {filteredAndSortedEvents.length > 0 && (
        <>
          <CardCarouselSection
            title={translations.eventsTitle}
            totalItems={filteredAndSortedEvents.length}
            desktopLastPageOffset={2}
            tabletLastPageOffset={2}
            desktop2xlLastPageOffset={3}
            cardWidthClassName="w-full md:w-[356px] xl:w-[456px]"
            startIndex={firstFeaturedEventIndex}
            cta={translations.eventsCta}
            ctaHref="/events"
          >
            {filteredAndSortedEvents.map((event) => (
              <PlaceMediaCard
                key={event.key}
                imageSrc={event.img.primary || defaultImg.src}
                title={event.title}
                date={event.schedule.from ?? undefined}
                location={event.venue.city ?? event.venue.address ?? undefined}
                href={event.rsvp}
                className="px-1"
              />
            ))}
          </CardCarouselSection>
          <Divider />
        </>
      )}

      <Performance
        title={translations.performanceTitle}
        subtitle={translations.performanceSubtitle}
        counters={[
          {
            value: <TransactionsStat variant="total" />,
            label: translations.performanceCounterLabels[0],
            Icon: Signal5,
          },
          {
            value: <TransactionsStat variant="per-sec" />,
            label: translations.performanceCounterLabels[1],
            Icon: TachometerAlt,
          },
        ]}
        stats={translations.performanceStats}
        bgJsonFilePath="/src/img/index/performance-bg.json"
        bgImageSrc="/src/img/index/performance-bg.webp"
      />

      <Divider />

      <WhatsUp
        title={translations.whatsUpTitle}
        cta={translations.whatsUpCta}
        ctaHref="/news"
      />

      <Divider />

      <Projects
        className="z-10"
        title={translations.projectsTitle}
        projects={PROJECTS.map((item, index) => ({
          ...item,
          name: translations.projectsTranslations[index].name,
          stat: translations.projectsTranslations[index].stat,
          statLabel: translations.projectsTranslations[index].statLabel,
          source: translations.projectsTranslations[index].source,
          isMetric: translations.projectsTranslations[index].isMetric,
        }))}
        bgSrc="/src/img/index/projects-bg.webp"
        logos={PROJECTS_LOGOS}
        cta={translations.projectsCta}
        ctaHref="/solutions/tokenization"
      />

      <Decor />

      <CardCarouselSection
        title={translations.newsTitle}
        totalItems={newsToDisplay.length}
        cardWidthClassName="w-full md:w-[700px] xl:w-[1360px]"
      >
        {newsToDisplay.map((item) => (
          <BigBannerCard
            key={item.id}
            className="px-1"
            imageSrc={item.heroImage ?? ""}
            title={item.title}
            description={item.description}
            href={item.url}
            buttonLabel={translations.newsButton}
          />
        ))}
      </CardCarouselSection>

      <Divider />

      <CardCarouselSection
        title={translations.videosTitle}
        subtitle={translations.videosSubtitle}
        totalItems={videos.length}
        cardWidthClassName="w-full md:w-[700px] xl:w-[800px]"
      >
        {videos.map((item) => (
          <BigVideoCard
            key={item.id}
            id={item.contentDetails?.videoId ?? ""}
            thumbnail={
              item.snippet.thumbnails.maxres?.url ??
              item.snippet.thumbnails.high.url
            }
            alt={item.snippet.title}
            className="px-1"
            title={item.snippet.title}
          />
        ))}
      </CardCarouselSection>

      <Community
        title={translations.communityTitle}
        subtitle={translations.communitySubtitle}
        bgJsonFilePath="/src/img/index/community-bg.json"
        bgImageSrc="/src/img/index/projects-bg.webp"
        links={LINKS.map((item, index) => ({
          ...item,
          title: translations.communityLinksTranslations[index].title,
          description:
            translations.communityLinksTranslations[index].description,
        }))}
      />

      <VideoPlayerModal />
    </main>
  );
}
