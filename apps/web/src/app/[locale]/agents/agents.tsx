import type { ReactNode } from "react";
import { getTranslations } from "@workspace/i18n/server";
import { Accordion as LandingAccordion } from "@workspace/ui/landing";
import { ArrowRight } from "@boxicons/react/ArrowRight";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { Coins } from "@boxicons/react/Coins";
import { Fingerprint } from "@boxicons/react/Fingerprint";
import { Key } from "@boxicons/react/Key";
import { Robot } from "@boxicons/react/Robot";
import { Shield } from "@boxicons/react/Shield";
import { Slider } from "@boxicons/react/Slider";
import { Terminal } from "@boxicons/react/Terminal";
import { Divider } from "@/components/solutions/divider.v2";
import type { NewsItem } from "@/components/solutions/latest-news.v2";
import {
  CLOSING_LINKS,
  AGENTS_MARKDOWN_PATH,
  MORE_LINKS,
  PATHS,
  TRUST_ITEMS,
  type AgentPath,
  type Offering,
  type PathId,
} from "@/data/agents";
import type { FaqEntry } from "./structured-data";
import {
  AgentsStateProvider,
  ConnectorPicker,
  FlowVisual,
  LatestNews,
  PageSelectionColor,
  PathPanels,
  PathTablist,
  PromptCards,
  TrackedCopyCommand,
  TrackedLink,
} from "./interactions";

const container = "mx-auto w-full max-w-[1440px] px-5 md:px-8 xl:px-10";
const sectionSpacing = "py-14 md:py-20 xl:py-24";
/**
 * Eyebrow pills are colour coded, one design-system highlight and icon per
 * section. They match the design-system badge in height and weight.
 */
const eyebrowTones = {
  agents: {
    Icon: Robot,
    className: "bg-nd-highlight-green/10 text-nd-highlight-green",
  },
  prompts: {
    Icon: Terminal,
    className: "bg-nd-highlight-lavendar/10 text-nd-highlight-lavendar",
  },
  control: {
    Icon: Shield,
    className: "bg-nd-highlight-gold/10 text-nd-highlight-gold",
  },
} as const;
type EyebrowTone = keyof typeof eyebrowTones;

function Eyebrow({ tone, children }: { tone: EyebrowTone; children: string }) {
  const { Icon, className } = eyebrowTones[tone];
  return (
    <p
      className={`m-0 inline-flex h-7 items-center gap-1.5 rounded-full pl-2.5 pr-3 text-sm font-medium leading-none md:h-8 md:pl-3 md:pr-3.5 ${className}`}
    >
      <Icon pack="filled" aria-hidden className="!size-4 shrink-0" />
      {children}
    </p>
  );
}
const trustIcons = {
  keys: Key,
  approval: Fingerprint,
  limits: Slider,
  cost: Coins,
} as const;

function TrustIcon({ id }: { id: keyof typeof trustIcons }) {
  const Icon = trustIcons[id];
  return (
    <Icon
      pack="filled"
      aria-hidden
      className="!size-6 shrink-0 text-nd-highlight-gold"
    />
  );
}

const muted = "text-nd-mid-em-text";
const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nd-highlight-green";
const buttonBase = `inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium tracking-[-0.01em] no-underline transition-colors md:text-base ${focusRing}`;
const buttonVariants = {
  primary: `${buttonBase} bg-white text-black hover:bg-white/90 hover:text-black`,
  secondary: `${buttonBase} border border-nd-border-prominent text-white hover:border-nd-border-hovered hover:text-white`,
} as const;

const isExternal = (href: string) => /^https?:\/\//.test(href);

function LinkIcon({ href, className }: { href: string; className: string }) {
  const Icon = isExternal(href) ? ArrowUpRight : ArrowRight;
  return <Icon pack="filled" aria-hidden className={className} />;
}

function SectionHeader({
  id,
  eyebrowText,
  eyebrowTone = "agents",
  headline,
  body,
}: {
  id: string;
  eyebrowText?: string;
  eyebrowTone?: EyebrowTone;
  headline: string;
  body?: string;
}) {
  return (
    <header className="mb-8 max-w-2xl md:mb-10">
      {eyebrowText && (
        <div className="mb-4">
          <Eyebrow tone={eyebrowTone}>{eyebrowText}</Eyebrow>
        </div>
      )}
      <h2
        id={id}
        className="m-0 font-brand text-[30px] font-medium leading-[1.15] tracking-[-0.035em] text-white md:text-4xl xl:text-[44px]"
      >
        {headline}
      </h2>
      {body && (
        <p
          className={`mb-0 mt-4 text-base leading-relaxed md:text-lg ${muted}`}
        >
          {body}
        </p>
      )}
    </header>
  );
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <Divider />
      <section
        aria-labelledby={id}
        className={`${container} ${sectionSpacing}`}
      >
        {children}
      </section>
    </>
  );
}

type T = Awaited<ReturnType<typeof getTranslations>>;

function OfferingAction({ offering, t }: { offering: Offering; t: T }) {
  const label = t(`offerings.${offering.id}.action`);
  switch (offering.action.type) {
    case "connectors":
      return <ConnectorPicker />;
    case "command":
      return (
        <TrackedCopyCommand
          command={offering.action.command}
          label={label}
          contentId={offering.id}
        />
      );
    case "link": {
      const { href } = offering.action;
      return (
        <div>
          <TrackedLink
            href={href}
            contentId={offering.id}
            className={buttonVariants.secondary}
          >
            {label}
            <LinkIcon href={href} className="!size-4" />
          </TrackedLink>
        </div>
      );
    }
  }
}

function OfferingLinks({ offering, t }: { offering: Offering; t: T }) {
  if (!offering.links) return null;
  return (
    <ul
      aria-label={t("offering.links")}
      className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0"
    >
      {offering.links.map(({ id, href }) => (
        <li key={id}>
          <TrackedLink
            href={href}
            contentId={`${offering.id}_${id}`}
            className={`group inline-flex items-center gap-1 rounded-sm text-xs text-nd-mid-em-text no-underline transition-colors hover:text-white md:text-sm ${focusRing}`}
          >
            {t(`offerings.${offering.id}.links.${id}`)}
            <LinkIcon
              href={href}
              className="!size-3.5 shrink-0 text-nd-mid-em-text transition-colors group-hover:text-nd-highlight-green"
            />
          </TrackedLink>
        </li>
      ))}
    </ul>
  );
}

function OfferingCell({ offering, t }: { offering: Offering; t: T }) {
  return (
    <article
      id={`agents-${offering.id}`}
      aria-labelledby={`agents-${offering.id}-title`}
      className="flex min-w-0 scroll-mt-28 flex-col gap-4 bg-nd-bg p-6 md:p-8"
    >
      <h3
        id={`agents-${offering.id}-title`}
        className="m-0 font-brand text-xl font-medium tracking-[-0.025em] text-white md:text-2xl"
      >
        {t(`offerings.${offering.id}.title`)}
      </h3>
      <p className={`m-0 text-sm leading-relaxed md:text-base ${muted}`}>
        {t(`offerings.${offering.id}.body`)}
      </p>
      <OfferingAction offering={offering} t={t} />
      <div className="mt-auto flex flex-col gap-3 pt-2">
        <p className="m-0 text-sm leading-relaxed text-white/85">
          <span className="text-nd-mid-em-text">{t("offering.result")}: </span>
          {t(`offerings.${offering.id}.result`)}
        </p>
        <OfferingLinks offering={offering} t={t} />
      </div>
    </article>
  );
}

function PathPanel({ path, t }: { path: AgentPath; t: T }) {
  const isPayPath = path.id === "pay";
  const featured = isPayPath ? path.offerings[0] : null;
  const gridOfferings = isPayPath ? path.offerings.slice(1) : path.offerings;

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 max-w-2xl text-base leading-relaxed text-white/90 md:text-lg">
        {t(`paths.${path.id}.summary`)}
      </p>

      {featured && (
        <article
          id={`agents-${featured.id}`}
          aria-labelledby={`agents-${featured.id}-title`}
          className="grid min-w-0 scroll-mt-28 gap-8 rounded-2xl border border-nd-border-light bg-white/[0.02] p-6 md:p-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12 xl:p-10"
        >
          <div className="flex min-w-0 flex-col gap-4">
            <h3
              id={`agents-${featured.id}-title`}
              className="m-0 font-brand text-2xl font-medium tracking-[-0.03em] text-white md:text-3xl"
            >
              {t(`offerings.${featured.id}.title`)}
            </h3>
            <p className={`m-0 text-base leading-relaxed ${muted}`}>
              {t(`offerings.${featured.id}.body`)}
            </p>
            <div className="mt-auto flex flex-col gap-3 pt-4">
              <p className="m-0 text-sm leading-relaxed text-white/85 md:text-base">
                <span className="text-nd-mid-em-text">
                  {t("offering.result")}:{" "}
                </span>
                {t(`offerings.${featured.id}.result`)}
              </p>
              <OfferingLinks offering={featured} t={t} />
            </div>
          </div>
          <div className="min-w-0">
            <OfferingAction offering={featured} t={t} />
          </div>
        </article>
      )}

      {gridOfferings.length > 0 && (
        <div
          className={`grid gap-px overflow-hidden rounded-2xl border border-nd-border-light bg-nd-border-light ${
            gridOfferings.length === 2
              ? "md:grid-cols-2"
              : "md:grid-cols-2 xl:grid-cols-3"
          }`}
        >
          {gridOfferings.map((offering) => (
            <OfferingCell key={offering.id} offering={offering} t={t} />
          ))}
        </div>
      )}
    </div>
  );
}

export async function AgentsPage({
  locale,
  news,
  faq,
}: {
  locale: string;
  news: NewsItem[];
  faq: FaqEntry[];
}) {
  const t = await getTranslations({ locale, namespace: "agents" });

  const panels = Object.fromEntries(
    PATHS.map((path) => [
      path.id,
      <PathPanel key={path.id} path={path} t={t} />,
    ]),
  ) as Record<PathId, ReactNode>;

  return (
    <main className="overflow-x-clip bg-nd-bg font-brand text-white">
      <PageSelectionColor />
      <AgentsStateProvider>
        {/* Hero + interactive path workspace */}
        <section
          aria-labelledby="agents-hero"
          className={`${container} pb-14 pt-12 md:pb-20 md:pt-16 xl:pb-24 xl:pt-20`}
        >
          <div className="grid gap-10 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] xl:items-center xl:gap-16">
            <header className="min-w-0">
              <div className="mb-5">
                <Eyebrow tone="agents">{t("hero.eyebrow")}</Eyebrow>
              </div>
              <h1
                id="agents-hero"
                className="m-0 max-w-2xl font-brand text-4xl font-medium leading-[1.05] tracking-[-0.045em] text-white sm:text-5xl xl:text-[64px]"
              >
                {t("hero.headline")}
              </h1>
              <p
                className={`mb-0 mt-5 max-w-xl text-base leading-relaxed md:text-lg ${muted}`}
              >
                {t("hero.body")}
              </p>
              <a
                href={AGENTS_MARKDOWN_PATH}
                hrefLang="en"
                type="text/markdown"
                className={`mt-4 inline-flex rounded-sm text-sm text-nd-mid-em-text underline underline-offset-4 hover:text-white ${focusRing}`}
              >
                {t("hero.markdown")}
              </a>
              <div className="mt-8">
                <PathTablist />
              </div>
            </header>

            <div className="min-w-0">
              <FlowVisual />
            </div>
          </div>

          <div className="mt-10 md:mt-12">
            <PathPanels panels={panels} />
          </div>
        </section>

        {/* Example prompts */}
        <Section id="agents-prompts">
          <SectionHeader
            id="agents-prompts"
            eyebrowText={t("prompts.eyebrow")}
            eyebrowTone="prompts"
            headline={t("prompts.headline")}
            body={t("prompts.body")}
          />
          <PromptCards />
        </Section>

        {/* Control & trust rules */}
        <Section id="agents-trust">
          <SectionHeader
            id="agents-trust"
            eyebrowText={t("trust.eyebrow")}
            eyebrowTone="control"
            headline={t("trust.headline")}
            body={t("trust.body")}
          />
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
            {TRUST_ITEMS.map((id) => (
              <article
                key={id}
                className="flex flex-col gap-3 border-t border-nd-border-light pt-5"
              >
                <h3 className="m-0 flex items-center gap-2.5 font-brand text-lg font-medium tracking-[-0.02em] text-white md:text-xl">
                  <TrustIcon id={id} />
                  {t(`trust.items.${id}.title`)}
                </h3>
                <p
                  className={`m-0 text-sm leading-relaxed md:text-base ${muted}`}
                >
                  {t(`trust.items.${id}.body`)}
                </p>
              </article>
            ))}
          </div>
        </Section>

        {/* FAQ */}
        <Divider />
        <div className="mx-auto w-full max-w-[1440px] px-5 md:px-8 xl:px-10 [&>div>section]:max-w-none [&>div>section]:px-0 [&>div>section]:py-14 md:[&>div>section]:py-20 xl:[&>div>section]:py-24 [&>div>section]:sm:px-0 [&>div>section]:lg:px-0">
          <LandingAccordion
            headline={t("faq.headline")}
            accordions={faq.map(({ question, answer }) => ({
              title: question,
              body: answer,
            }))}
          />
        </div>

        {/* News */}
        {news.length > 0 && <Divider />}
        <LatestNews title={t("news.title")} items={news} layout="compact" />

        {/* Closing */}
        <Section id="agents-closing">
          <div className="flex flex-col gap-8 rounded-2xl border border-nd-border-light bg-white/[0.02] p-6 md:p-10 lg:flex-row lg:items-end lg:justify-between xl:p-12">
            <div className="max-w-2xl">
              <h2
                id="agents-closing"
                className="m-0 font-brand text-[30px] font-medium leading-[1.15] tracking-[-0.035em] text-white md:text-4xl"
              >
                {t("closing.headline")}
              </h2>
              <p
                className={`mb-0 mt-4 text-base leading-relaxed md:text-lg ${muted}`}
              >
                {t("closing.body")}
              </p>
              <ul className="m-0 mt-6 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
                {MORE_LINKS.map(({ id, href }) => (
                  <li key={id}>
                    <TrackedLink
                      href={href}
                      contentId={`more_${id}`}
                      className={`group inline-flex items-center gap-1 rounded-sm text-sm text-nd-mid-em-text no-underline transition-colors hover:text-white ${focusRing}`}
                    >
                      {t(`closing.more.${id}`)}
                      <LinkIcon
                        href={href}
                        className="!size-3.5 shrink-0 text-nd-mid-em-text transition-colors group-hover:text-nd-highlight-green"
                      />
                    </TrackedLink>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              {CLOSING_LINKS.map(({ id, href, variant }) => (
                <TrackedLink
                  key={id}
                  href={href}
                  contentId={`closing_${id}`}
                  className={buttonVariants[variant]}
                >
                  {t(`closing.links.${id}`)}
                  <LinkIcon href={href} className="!size-4" />
                </TrackedLink>
              ))}
            </div>
          </div>
        </Section>
      </AgentsStateProvider>
    </main>
  );
}
