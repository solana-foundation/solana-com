import { EventsLandingPage } from "./events";
import type { Metadata } from "next";
import { getAlternates } from "@workspace/i18n/routing";
import { getTranslations } from "next-intl/server";
import orderBy from "lodash/orderBy";
import uniqBy from "lodash/uniqBy";
import {
  buildEventsJsonLd,
  EVENTS_PATH,
  EVENTS_SOCIAL_IMAGE,
  serializeJsonLd,
} from "@/lib/events/structuredData";
import {
  type CalendarEvent,
  fetchCalendarEvents,
  isUpcomingEvent,
} from "@/lib/events/fetchCalendarEvents";
import { fetchEventsNews } from "@/lib/media/events-news";

type Props = { params: Promise<{ locale: string }> };

// Rebuild the listing on each request so an event disappears when it ends.
// Luma responses remain cached to avoid refetching every request.
export const revalidate = 0;

// Events not included in the supported Luma calendar feeds.
const staticEvents: CalendarEvent[] = [
  {
    key: "https://luma.com/solana-breakpoint-2027",
    title: "Solana Breakpoint 2027",
    description: "Solana Breakpoint 2027",
    rsvp: "https://luma.com/solana-breakpoint-2027",
    schedule: {
      from: "2027-09-08T23:00:00.000Z",
      to: "2027-09-11T02:00:00.000Z",
      timezone: "America/Los_Angeles",
    },
    img: {
      primary:
        "https://images.lumacdn.com/uploads/iq/f5ec240b-939f-490c-918c-fb1ca85ce3de.png",
      alt: "Solana Breakpoint 2027",
    },
    venue: {
      city: "San Francisco",
      region: "California",
      city_state: "San Francisco, CA",
      country: "United States",
      address: "Pier 48",
    },
  },
  {
    key: "sol-suits",
    title: "Solana & Suits",
    description: "Solana & Suits",
    rsvp: "https://luma.com/sol-suits",
    schedule: {
      from: "2026-10-05T09:00:00.000Z",
      to: "2026-10-05T18:30:00.000Z",
      timezone: "Europe/London",
    },
    img: {
      primary:
        "https://images.lumacdn.com/uploads/c7/d8ffff05-2be9-4940-8c0f-3b52c9aef378.png",
      alt: "Solana & Suits",
    },
    venue: {
      city: "London",
      region: "England",
      city_state: "London, United Kingdom",
      country: "United Kingdom",
      address: null,
    },
  },
];

const sortByStartDate = (events: CalendarEvent[]) =>
  orderBy(
    events,
    [
      (event) =>
        event.schedule.from
          ? new Date(event.schedule.from).getTime()
          : Number.POSITIVE_INFINITY,
    ],
    ["asc"],
  );

export default async function Page({ params }: Props) {
  const [
    { locale },
    mainEvents,
    breakpointEvents,
    solanaAccelerateEvents,
    usEvents,
    communityEvents,
    breakpointSideEvents,
    newsPosts,
    t,
  ] = await Promise.all([
    params,
    // Solana Foundation calendar
    fetchCalendarEvents("cal-J8WZ4jDbwzD9TWi", {
      period: "future",
    }),
    // Breakpoint 2026 calendar (https://luma.com/bp26)
    fetchCalendarEvents("cal-vSUPHVSJHqgysCR", {
      period: "future",
    }),
    // Solana Accelerate calendar (https://luma.com/solana-accelerate)
    fetchCalendarEvents("cal-78uQDEIMsmrT3GN", {
      period: "future",
    }),
    // Solanamerica calendar
    fetchCalendarEvents("cal-TLgSVhf1CeO04x3", {
      period: "future",
    }),
    // Community calendar
    fetchCalendarEvents("cal-C0cmhNE8Qz3xF5r", {
      period: "future",
    }),
    // Breakpoint 2026 community side events (https://luma.com/BP-SideEvents)
    fetchCalendarEvents("cal-NFEDisEmJoSg0TU", { period: "future" }),
    fetchEventsNews(),
    getTranslations(),
  ]);

  const now = Date.now();
  // sorted and unique main events
  const sorted = sortByStartDate(
    [
      ...staticEvents,
      ...mainEvents,
      ...breakpointEvents,
      ...solanaAccelerateEvents,
    ].filter((event) => isUpcomingEvent(event, now)),
  );
  const unique = uniqBy(sorted, "key");
  const mainEventKeys = new Set(unique.map((event) => event.key));

  // sorted community events
  const sortedCommunity = uniqBy(
    sortByStartDate(
      [...communityEvents, ...breakpointSideEvents].filter(
        (event) => isUpcomingEvent(event, now) && !mainEventKeys.has(event.key),
      ),
    ),
    "key",
  );
  const upcomingUsEvents = usEvents.filter((event) =>
    isUpcomingEvent(event, now),
  );

  // Set featured event: prefer explicitly marked featured, else first by date
  const featuredEvent =
    unique.find((e) => e.featured === true) || unique[0] || null;
  const events = [...unique];

  const seoTitle = t("events.meta.seoTitle");
  const seoDescription = t("events.meta.seoDescription");
  const structuredData = buildEventsJsonLd({
    events: uniqBy([...events, ...upcomingUsEvents, ...sortedCommunity], "key"),
    locale,
    title: seoTitle,
    description: seoDescription,
  });

  const translations = {
    usHeading: t("events.us.heading"),
    usDescription: t("events.us.description"),
    communityHeading: t("events.community.heading"),
    communityDescription: t("events.community.description"),
    submitEvent: t("commands.submit-event"),
    archive: t("events.archive.archive"),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <EventsLandingPage
        events={events}
        communityEvents={sortedCommunity}
        featuredEvent={featuredEvent}
        usEvents={upcomingUsEvents}
        newsPosts={newsPosts}
        translations={translations}
      />
    </>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations();
  const title = t("events.meta.seoTitle");
  const description = t("events.meta.seoDescription");
  const alternates = getAlternates(EVENTS_PATH, locale);

  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      type: "website",
      url: alternates.canonical,
      images: [EVENTS_SOCIAL_IMAGE],
    },
    twitter: {
      title,
      description,
      images: [EVENTS_SOCIAL_IMAGE],
    },
  };
}
