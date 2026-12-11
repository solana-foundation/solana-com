import type { ComponentType, ReactNode, SVGProps } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { FileDetail } from "@boxicons/react/FileDetail";
import { Github } from "@boxicons/react/Github";
import { Headphone } from "@boxicons/react/Headphone";
import { Link as LinkIcon } from "@boxicons/react/Link";
import { Play } from "@boxicons/react/Play";
import { Plus } from "@boxicons/react/Plus";
import { TwitterX } from "@boxicons/react/TwitterX";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/accordion";
import {
  QUANTUM_CAMPAIGNS,
  QUANTUM_FAQ,
  QUANTUM_SOURCES,
  QUANTUM_TECHNICAL_RESOURCES,
  QUANTUM_UPDATE_CHANNELS,
  QUANTUM_UPDATES,
  QUANTUM_VIDEOS,
  type IsoDate,
  type LearnLink,
  type QuantumSourceId,
  type UpdateItem,
  type UpdateKind,
} from "@/data/quantum";
import { Container } from "@/component-library/container";
import { getMediaImageProxyUrl } from "@/lib/media/solution-news";
import type { LinkItem, PostItem } from "@/types/media";
import {
  Disclosure,
  SectionHeader,
  SmartLink,
  Status,
  focusRingClass,
  formatDate,
  isExternal,
  localizeInternalHref,
  sectionClass,
} from "./quantum-shared";
import { SourceLinks } from "./quantum-sources";
import { ReadinessUpdatesLink } from "./quantum-today";

/* ── Latest work ───────────────────────────────────────────────────────── */

const KIND_LABELS: Record<UpdateKind, string> = {
  official: "Solana Foundation",
  coreDeveloper: "Core developers",
  ecosystem: "Ecosystem",
};

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const LINK_TYPES: Record<string, { icon: Icon; label: string }> = {
  article: { icon: FileDetail, label: "Article" },
  tweet: { icon: TwitterX, label: "Post on X" },
  video: { icon: Play, label: "Video" },
  podcast: { icon: Headphone, label: "Podcast" },
  github: { icon: Github, label: "GitHub" },
  other: { icon: LinkIcon, label: "Link" },
};

const LATEST_LINK_COUNT = 6;

const hairlineListClass = "m-0 list-none p-0";

/** Media dates are ISO timestamps; show the calendar day they carry. */
function formatMediaDate(date: string | undefined) {
  const day = date?.slice(0, 10);
  return day && /^\d{4}-\d{2}-\d{2}$/.test(day)
    ? formatDate(day as IsoDate)
    : null;
}

function inferLinkType(url: string) {
  if (/^https:\/\/(www\.)?github\.com\//.test(url)) return "github";
  if (/^https:\/\/(www\.)?(x|twitter)\.com\//.test(url)) return "tweet";
  return "article";
}

/**
 * The dated updates kept with the page's records, shaped like Media links.
 * Ordinary entries fill an empty Media feed; corrections always remain visible.
 */
type UpdateLink = LinkItem & { correction?: boolean };

function recordedLinks(includeNews: boolean): UpdateLink[] {
  const updates: readonly UpdateItem<QuantumSourceId>[] = QUANTUM_UPDATES;
  return updates
    .map((update) => {
      const url = update.url ?? QUANTUM_SOURCES[update.sourceId].url;
      return {
        id: `${update.date}-${update.title}`,
        title: update.title,
        url,
        date: update.date,
        source: KIND_LABELS[update.kind],
        linkType: inferLinkType(url),
        correction: update.correction === true,
      };
    })
    .filter((link) => link.correction || includeNews || isExternal(link.url))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Corrections remain visible even after Media has indexed ordinary updates. */
export function mergeUpdateLinks(
  mediaLinks: readonly LinkItem[],
  posts: readonly PostItem[],
  recorded: readonly UpdateLink[],
): { links: UpdateLink[]; correctedPosts: Map<string, UpdateLink> } {
  const postUrls = new Set(posts.map((post) => post.url));
  const correctedPosts = new Map<string, UpdateLink>();
  const byUrl = new Map<string, UpdateLink>();
  for (const link of mediaLinks) {
    if (!postUrls.has(link.url)) byUrl.set(link.url, link);
  }
  for (const link of recorded) {
    if (mediaLinks.length > 0 && !link.correction) continue;
    if (postUrls.has(link.url)) {
      const previous = correctedPosts.get(link.url);
      if (link.correction && (!previous || link.date > previous.date)) {
        correctedPosts.set(link.url, link);
      }
      continue;
    }
    // A dated correction takes precedence over the original Media link.
    const previous = byUrl.get(link.url);
    if (
      (!previous && !link.correction) ||
      (link.correction && (!previous?.correction || link.date > previous.date))
    ) {
      byUrl.set(link.url, link);
    }
  }
  return {
    links: [...byUrl.values()].sort((a, b) => b.date.localeCompare(a.date)),
    correctedPosts,
  };
}

function NewsCard({
  post,
  featured,
  correction,
}: {
  post: PostItem;
  featured: boolean;
  correction?: UpdateLink;
}) {
  const locale = useLocale();
  const published = post.publishedAt ?? undefined;
  const date = formatMediaDate(published);
  const image = getMediaImageProxyUrl(post.heroImage);
  return (
    <a
      href={localizeInternalHref(post.url, locale)}
      className={`group flex flex-col gap-5 rounded-xl text-white no-underline hover:text-white ${focusRingClass} ${
        featured ? "lg:flex-row lg:items-center lg:gap-12" : ""
      }`}
    >
      {image && (
        <span
          className={`relative block aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-nd-border-light ${
            featured ? "lg:w-7/12" : ""
          }`}
        >
          <Image
            src={image}
            alt=""
            fill
            sizes={
              featured
                ? "(min-width: 1024px) 58vw, 100vw"
                : "(min-width: 768px) 50vw, 100vw"
            }
            className="object-cover"
          />
        </span>
      )}
      <span className="flex flex-col gap-2">
        {correction && (
          <span className="text-sm font-medium text-nd-highlight-gold">
            Correction recorded {formatMediaDate(correction.date)}:{" "}
            {correction.title}
          </span>
        )}
        {date && (
          <time
            dateTime={published}
            className="text-sm leading-normal text-nd-mid-em-text"
          >
            {date}
          </time>
        )}
        <h3
          className={`${featured ? "nd-heading-m" : "nd-heading-s"} text-white group-hover:underline group-hover:decoration-nd-border-hovered group-hover:underline-offset-4`}
        >
          {post.title}
        </h3>
        {post.description && (
          <p className="!mb-0 line-clamp-3 max-w-[560px] text-base leading-relaxed text-nd-mid-em-text">
            {post.description}
          </p>
        )}
      </span>
    </a>
  );
}

function LinkRow({ link }: { link: UpdateLink }) {
  const locale = useLocale();
  const type = LINK_TYPES[link.linkType ?? "other"] ?? LINK_TYPES.other!;
  const TypeIcon = type.icon;
  const date = formatMediaDate(link.date);
  const external = isExternal(link.url);
  return (
    <li className="border-t border-nd-border-light">
      <a
        href={localizeInternalHref(link.url, locale)}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        className={`group grid grid-cols-[2.5rem_minmax(0,1fr)_1.25rem] items-start gap-4 py-5 text-white no-underline hover:text-white ${focusRingClass}`}
      >
        <span
          title={type.label}
          className="flex size-10 items-center justify-center rounded-lg bg-nd-border-light text-nd-mid-em-text transition-colors group-hover:text-white"
        >
          <TypeIcon className="size-5" aria-hidden="true" />
        </span>
        <span className="flex flex-col gap-1">
          {link.correction && (
            <span className="text-sm font-medium text-nd-highlight-gold">
              Correction recorded
            </span>
          )}
          <span className="text-base font-medium leading-snug text-white group-hover:underline group-hover:decoration-nd-border-hovered group-hover:underline-offset-4">
            {link.title}
          </span>
          <span className="text-sm leading-normal text-nd-mid-em-text">
            {[link.source, date].filter(Boolean).join(", ")}
            <span className="sr-only">
              {`. ${type.label}`}
              {external && " (opens in a new tab)"}
            </span>
          </span>
        </span>
        <ArrowUpRight
          className="mt-0.5 size-5 text-nd-mid-em-text transition-colors group-hover:text-white"
          aria-hidden="true"
        />
      </a>
    </li>
  );
}

function LinkGrid({ links }: { links: readonly UpdateLink[] }) {
  return (
    <ul className={`${hairlineListClass} grid gap-x-12 lg:grid-cols-2`}>
      {links.map((link) => (
        <LinkRow key={link.id} link={link} />
      ))}
    </ul>
  );
}

/** Media posts and links tagged `quantum`, as fetched by the route. */
export type QuantumNews = { posts: PostItem[]; links: LinkItem[] };

export function QuantumUpdates({ news }: { news?: QuantumNews }) {
  const posts = news?.posts ?? [];
  const { links, correctedPosts } = mergeUpdateLinks(
    news?.links ?? [],
    posts,
    recordedLinks(posts.length === 0),
  );
  const latest = links.slice(0, LATEST_LINK_COUNT);
  const earlier = links.slice(LATEST_LINK_COUNT);
  return (
    <section
      id="updates"
      aria-labelledby="updates-title"
      className={`${sectionClass} border-t border-nd-border-light`}
    >
      <Container className="flex flex-col gap-12 md:gap-16">
        <div className="flex flex-col gap-6">
          <SectionHeader
            id="updates-title"
            title="Latest work on post-quantum Solana"
          >
            <p>
              Official announcements appear on{" "}
              <SmartLink href={QUANTUM_UPDATE_CHANNELS.news}>
                Solana News
              </SmartLink>{" "}
              and in the{" "}
              <SmartLink href={QUANTUM_UPDATE_CHANNELS.newsletter}>
                Solana newsletter
              </SmartLink>
              . Instructions will be linked on this page once published.
            </p>
          </SectionHeader>
          <ReadinessUpdatesLink className="self-start" />
        </div>

        {posts.length > 0 && (
          <div className="grid gap-10 md:grid-cols-2 md:gap-x-8 md:gap-y-12">
            {posts.map((post, index) => {
              const featured = index === 0 && posts.length !== 2;
              return (
                <div
                  key={post.id}
                  className={featured ? "md:col-span-2" : undefined}
                >
                  <NewsCard
                    post={post}
                    featured={featured}
                    correction={correctedPosts.get(post.url)}
                  />
                </div>
              );
            })}
          </div>
        )}

        {links.length > 0 && (
          <div className="flex flex-col gap-6">
            <h3 className="nd-heading-s text-white">
              Research, code and reports
            </h3>
            <div className="flex flex-col gap-4">
              <LinkGrid links={latest} />
              {earlier.length > 0 && (
                <Disclosure summary={`Show ${earlier.length} earlier links`}>
                  <LinkGrid links={earlier} />
                </Disclosure>
              )}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

/* ── Learn and take part ───────────────────────────────────────────────── */

function ResourceRow({
  href,
  title,
  meta,
}: {
  href: string;
  title: string;
  meta: string;
}) {
  const locale = useLocale();
  const external = isExternal(href);
  return (
    <li className="border-t border-nd-border-light">
      <a
        href={localizeInternalHref(href, locale)}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        className={`group flex items-start justify-between gap-4 py-4 text-white no-underline hover:text-white ${focusRingClass}`}
      >
        <span className="flex flex-col gap-1">
          <span className="text-base font-medium leading-snug text-white group-hover:underline group-hover:decoration-nd-border-hovered group-hover:underline-offset-4">
            {title}
          </span>
          <span className="text-sm leading-normal text-nd-mid-em-text">
            {meta}
            {external && <span className="sr-only"> (opens in a new tab)</span>}
          </span>
        </span>
        <ArrowUpRight
          className="mt-0.5 size-5 shrink-0 text-nd-mid-em-text transition-colors group-hover:text-white"
          aria-hidden="true"
        />
      </a>
    </li>
  );
}

/** A titled band: the title sits in the left rail, the content beside it. */
function LearnBand({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className="grid scroll-mt-32 gap-6 border-t border-nd-border-prominent pt-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 lg:pt-10"
    >
      <h3 className="nd-heading-s text-white">{title}</h3>
      {children}
    </div>
  );
}

function LearnLinks({
  title,
  links,
}: {
  title: string;
  links: readonly LearnLink[];
}) {
  if (!links.length) return null;
  return (
    <LearnBand title={title}>
      <ul className={`${hairlineListClass} grid gap-x-12 md:grid-cols-2`}>
        {links.map((link) => (
          <ResourceRow
            key={link.url}
            href={link.url}
            title={link.title}
            meta={
              link.published
                ? `${link.publisher}, ${formatDate(link.published)}`
                : link.publisher
            }
          />
        ))}
      </ul>
    </LearnBand>
  );
}

export function QuantumLearn() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className={`${sectionClass} border-t border-nd-border-light`}
    >
      <Container className="flex flex-col gap-16 md:gap-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <header className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
            <h2 id="faq-title" className="nd-heading-l">
              Learn and take part
            </h2>
            <p className="nd-body-l max-w-[420px] text-nd-mid-em-text">
              Answers follow the published plans. Where guidance is still being
              written, the answer says so.
            </p>
          </header>

          <Accordion type="multiple" defaultValue={[QUANTUM_FAQ[0].id]}>
            {QUANTUM_FAQ.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="border-b-0 border-t border-nd-border-light last:border-b last:border-nd-border-light"
              >
                <AccordionTrigger
                  className={`nd-heading-xs group items-center gap-6 rounded-none py-6 text-white hover:no-underline md:py-7 [&>svg]:hidden ${focusRingClass}`}
                >
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-nd-border-prominent text-nd-mid-em-text transition-colors group-hover:border-nd-border-hovered group-hover:text-white group-data-[state=open]:border-nd-highlight-lavendar group-data-[state=open]:text-nd-highlight-lavendar"
                  >
                    <Plus className="size-5 transition-transform group-data-[state=open]:rotate-45 motion-reduce:transition-none" />
                  </span>
                </AccordionTrigger>
                <AccordionContent className="flex max-w-[680px] flex-col gap-4 pb-8 pr-14">
                  <p className="nd-body-l !mb-0 text-nd-mid-em-text">
                    {item.answer}
                  </p>
                  {"underDevelopment" in item && item.underDevelopment && (
                    <p className="!mb-0 text-sm text-white">
                      <Status tone="unknown">
                        Guidance is still under development
                      </Status>
                    </p>
                  )}
                  <SourceLinks ids={item.sourceIds} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="flex flex-col gap-12 md:gap-16">
          <LearnLinks
            title="Hackathons and campaigns"
            links={QUANTUM_CAMPAIGNS}
          />
          <LearnLinks title="Videos" links={QUANTUM_VIDEOS} />
          <LearnBand id="resources" title="Technical resources">
            <ul className={`${hairlineListClass} grid gap-x-12 md:grid-cols-2`}>
              {QUANTUM_TECHNICAL_RESOURCES.map((id) => {
                const source = QUANTUM_SOURCES[id];
                return (
                  <ResourceRow
                    key={id}
                    href={source.url}
                    title={source.title}
                    meta={source.publisher}
                  />
                );
              })}
            </ul>
          </LearnBand>
        </div>
      </Container>
    </section>
  );
}
