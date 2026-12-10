import { HomePage } from "./home";
import { config } from "@/config";
import type { Metadata } from "next";
import { getAlternates } from "@workspace/i18n/alternates";
import { defaultLocale } from "@workspace/i18n/config";
import { createDefaultSocialImage } from "@solana-com/ui-chrome/social-image";
import { getTranslations } from "next-intl/server";
import {
  fetchCalendarEvents,
  CalendarEvent,
} from "@/lib/events/fetchCalendarEvents";
import { getAllPlaylistItems } from "@/lib/youtube/getYoutubePlaylist";
import { fetchLatestPosts } from "@/lib/media/post";
import { YouTubePlaylistItem } from "@/lib/youtube/types";
import { PostItem } from "@/types/media";
import uniqBy from "lodash/uniqBy";
import { PROJECTS, LINKS, GET_STARTED_LINKS } from "@/data/index/data";
import { getActiveCampaignId } from "@/components/index/campaigns/config";
import { getDisplayMetrics } from "@/lib/metrics/present";
import type { MetricKey } from "@/lib/metrics/registry";

const PERFORMANCE_METRICS = [
  "network.daily-active-signers",
  "network.successful-transactions-30d",
  "defi.dex-volume-12m",
  "apps.revenue-12m",
] as const;

export const revalidate = 60;

type Props = { params: Promise<{ locale: string }> };

const homeUrl = `${config.publicUrl}/`;
const foundationId = "https://solana.org/#organization";
const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      name: config.siteMetadata.title,
      url: homeUrl,
      publisher: { "@id": foundationId },
    },
    {
      "@type": "Organization",
      "@id": foundationId,
      name: "Solana Foundation",
      url: "https://solana.org/",
      logo: `${config.publicUrl}/img/logomark-color.svg`,
    },
  ],
};

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations();

  let events: CalendarEvent[] = [];
  let firstFeaturedEventIndex = 0;

  try {
    const pastEvents = await fetchCalendarEvents("cal-J8WZ4jDbwzD9TWi", {
      period: "past",
      pagination_limit: 20,
    });
    events = [...pastEvents];
    const featuredEvents = await fetchCalendarEvents("cal-J8WZ4jDbwzD9TWi", {
      period: "future",
    });
    events = [...events, ...featuredEvents];
    events = uniqBy(events, "key");
    events.sort(
      (a, b) =>
        new Date(a.schedule.from ?? 0).getTime() -
        new Date(b.schedule.from ?? 0).getTime(),
    );
    firstFeaturedEventIndex = featuredEvents.length > 0 ? pastEvents.length : 0;
  } catch (error) {
    console.error(error);
  }

  let videos: YouTubePlaylistItem[] = [];

  try {
    videos = await getAllPlaylistItems("PLilwLeBwGuK6p3pB-vUQf1TjkX48j0Af-", 5);
  } catch (error) {
    console.error(error);
  }

  let news: PostItem[] = [];

  try {
    const { posts } = await fetchLatestPosts({ limit: 10 });
    news = posts ?? [];
  } catch (error) {
    console.error(error);
  }

  const projectMetricKeys = PROJECTS.flatMap((item) =>
    item.metric ? [item.metric] : [],
  ) as MetricKey[];
  const [performanceMetrics, projectMetrics] = await Promise.all([
    getDisplayMetrics(PERFORMANCE_METRICS),
    getDisplayMetrics(projectMetricKeys),
  ]);

  // --- Translations ---
  const lightFormatter = {
    light: (chunks: React.ReactNode) => (
      <>
        <br />
        <span className="font-light">{chunks}</span>
      </>
    ),
  };

  const translations = {
    // Hero
    heroTitle: t.rich("index.hero.title", lightFormatter),
    heroSubtitle: t("index.hero.subtitle"),
    heroBannerEyebrow: t("index.hero.bannerEyebrow"),
    heroBannerDescription: t("index.hero.bannerDescription"),
    heroBannerLabel: t("index.hero.bannerLabel"),
    heroCta: t("index.hero.cta"),

    // Get Started
    getStartedTitle: t("index.get-started.title"),
    getStartedTabInstitution: t("index.get-started.tabs.institution"),
    getStartedTabUser: t("index.get-started.tabs.user"),
    getStartedTabDeveloper: t("index.get-started.tabs.developer"),
    getStartedLinksInstitution: GET_STARTED_LINKS.institution.map((_, index) =>
      t(`index.get-started.links.institution.${index}`),
    ),
    getStartedLinksDeveloper: GET_STARTED_LINKS.developer.map((_, index) =>
      t(`index.get-started.links.developer.${index}`),
    ),
    getStartedLinksUser: GET_STARTED_LINKS.user.map((_, index) =>
      t(`index.get-started.links.user.${index}`),
    ),

    // Events
    eventsTitle: t.rich("index.events.title", lightFormatter),
    eventsSubtitle: t("index.events.subtitle"),
    eventsCta: t("index.events.cta"),

    // Performance
    performanceTitle: t.rich("index.performance.title", lightFormatter),
    performanceSubtitle: t("index.performance.subtitle"),
    performanceCounterLabels: [
      t("index.performance.counters.0.label"),
      t("index.performance.counters.1.label"),
    ],
    performanceStats: PERFORMANCE_METRICS.map((key, index) => ({
      value: performanceMetrics[key].value,
      label: t(`index.performance.stats.${index}.label`),
      source: performanceMetrics[key].source,
    })),

    // What's Up
    whatsUpTitle: t.rich("index.whats-up.title", lightFormatter),
    whatsUpCta: t("index.whats-up.cta"),

    // Projects
    projectsTitle: t.rich("index.projects.title", {
      light: (chunks: React.ReactNode) => (
        <>
          <br className="max-md:hidden" />
          <span className="font-light">{chunks}</span>
        </>
      ),
    }),
    projectsCta: t("index.projects.cta"),
    projectsTranslations: PROJECTS.map((item) => {
      const metric = item.metric ? projectMetrics[item.metric] : undefined;
      return {
        name: t(`index.projects.${item.key}.name`),
        stat: metric ? metric.value : t(`index.projects.${item.key}.stat`),
        statLabel: t(`index.projects.${item.key}.statLabel`),
        source: metric?.source,
        isMetric: Boolean(metric),
      };
    }),

    // News
    newsTitle: t.rich("index.news.title", lightFormatter),
    newsButton: t("index.news.button"),

    // Videos
    videosTitle: t("index.videos.title"),
    videosSubtitle: t.rich("index.videos.subtitle", {
      brDesktop: () => <br className="max-xl:hidden" />,
    }),

    // Community
    communityTitle: t.rich("index.community.title", lightFormatter),
    communitySubtitle: t("index.community.subtitle"),
    communityLinksTranslations: LINKS.map((_, index) => ({
      title: t(`index.community.links.${index}.title`),
      description: t(`index.community.links.${index}.description`),
    })),
  };

  return (
    <>
      {locale === defaultLocale && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(homeSchema).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <HomePage
        translations={translations}
        events={events}
        firstFeaturedEventIndex={firstFeaturedEventIndex}
        videos={videos}
        news={news}
        activeCampaign={getActiveCampaignId()}
      />
    </>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "index.meta" });
  const title = t("title");
  const description = t("description");
  const alternates = getAlternates("/", locale);
  const images = [createDefaultSocialImage(config.siteMetadata.title)];

  return {
    title,
    description,
    alternates,
    openGraph: {
      type: "website",
      siteName: config.siteMetadata.title,
      title,
      description,
      url: alternates.canonical,
      locale,
      images,
    },
    twitter: {
      card: "summary_large_image",
      creator: config.siteMetadata.author,
      title,
      description,
      images,
    },
  };
}
