"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Link as LocaleLink } from "@workspace/i18n/routing";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { Check } from "@boxicons/react/Check";
import { ChevronRight } from "@boxicons/react/ChevronRight";
import { Plus } from "@boxicons/react/Plus";
import { X } from "@boxicons/react/X";
import {
  AnimatedHeroSection,
  SectionDivider,
  type HeroButton,
} from "./migrate-hero";
import {
  INTAKE_FORM_URL,
  OFFICE_HOURS_URL,
  PARTNER_APPLICATION_URL,
  RPC_DIRECTORY_URL,
  WALLET_DIRECTORY_URL,
  REFERRAL_PARAM,
  buildIntakeUrl,
  getPartnerLogoSrc,
  getVisiblePartners,
  sanitizeReferral,
  type MigrationPartner,
} from "./migration-program";
import {
  CASE_STUDY_EXAMPLES,
  CHAIN_GUIDES,
  MIGRATION_DOCS_URL,
  MIGRATION_EXAMPLES,
  RESOURCE_GROUPS,
  type MigrationResource,
} from "./migration-resources";
import {
  WHY_METRICS,
  WHY_METRIC_LABELS,
  WHY_REASONS,
  type WhyMetricKey,
} from "./why-solana";
import { MetricSourcesFootnote } from "@/component-library/metric-source-note";
import type { DisplayMetric } from "@/lib/metrics/present";

const REFERRAL_STORAGE_KEY = "migrate-to-solana:ref";

/**
 * Reads ?ref= for the internal referral competition and keeps it for the
 * visit, so the referral survives clicking around the page before applying.
 */
function useReferral() {
  const [referral, setReferral] = useState("");

  useEffect(() => {
    const fromUrl = sanitizeReferral(
      new URLSearchParams(window.location.search).get(REFERRAL_PARAM),
    );
    let value = fromUrl;
    try {
      if (fromUrl) {
        window.sessionStorage.setItem(REFERRAL_STORAGE_KEY, fromUrl);
      } else {
        value = sanitizeReferral(
          window.sessionStorage.getItem(REFERRAL_STORAGE_KEY),
        );
      }
    } catch {
      // Storage can be unavailable (private mode); the URL value still works.
    }
    setReferral(value);
  }, []);

  return referral;
}

const MCP_URL = "https://mcp.solana.com/";
const SKILLS_URL = "/skills";

const SECTION = "max-w-[1440px] mx-auto px-5 md:px-8 xl:px-10";
const H2 =
  "font-brand text-[32px] md:text-[40px] xl:text-[56px] font-medium leading-[1.05] tracking-[-0.02em] text-white mb-4";
const EYEBROW =
  "text-xs font-medium text-sky-300/80 uppercase tracking-widest mb-4";
const CARD = "rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm";

function externalProps(href: string) {
  return href.startsWith("http")
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}

/**
 * Internal paths go through the locale-aware Link so visitors keep their
 * language (e.g. /ja/developers/docs/...); the docs app treats unprefixed URLs
 * as English. External URLs and same-page anchors stay plain links.
 */
function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return (
      <LocaleLink href={href} className={className}>
        {children}
      </LocaleLink>
    );
  }
  return (
    <a href={href} {...externalProps(href)} className={className}>
      {children}
    </a>
  );
}

function SectionHeading({
  eyebrow,
  headline,
  body,
}: {
  eyebrow?: string;
  headline: string;
  body?: string;
}) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? <p className={EYEBROW}>{eyebrow}</p> : null}
      <h2 className={H2}>{headline}</h2>
      {body ? <p className="nd-body-l text-[#ABABBA] mb-0">{body}</p> : null}
    </div>
  );
}

function TextLink({ href, label }: { href: string; label: string }) {
  return (
    <SmartLink
      href={href}
      className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-white no-underline"
    >
      {label}
      <ChevronRight
        className="size-4 transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </SmartLink>
  );
}

function PillButton({
  href,
  label,
  hierarchy,
}: {
  href: string;
  label: string;
  hierarchy: HeroButton["hierarchy"];
}) {
  return (
    <SmartLink
      href={href}
      className={[
        "inline-flex items-center px-6 py-3 rounded-full text-sm font-brand font-semibold no-underline transition-opacity hover:opacity-90",
        hierarchy === "primary"
          ? "bg-nd-cta text-nd-on-cta-high-em-text"
          : "border border-white/30 text-white bg-transparent",
      ].join(" ")}
    >
      {label}
    </SmartLink>
  );
}

function ChainCard({
  title,
  body,
  url,
  ctaLabel,
  guides,
}: {
  title: string;
  body: string;
  url: string;
  ctaLabel: string;
  guides: readonly { url: string; label: string }[];
}) {
  return (
    <div className={`flex flex-col gap-8 p-8 ${CARD}`}>
      <div>
        <h3 className="font-brand text-[2rem] font-medium leading-[1.2] text-white mb-3">
          {title}
        </h3>
        <p className="nd-body-m text-[#ABABBA] mb-0">{body}</p>
      </div>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {guides.map((guide) => (
          <li key={guide.url}>
            <SmartLink
              href={guide.url}
              className="inline-block rounded-full border border-white/10 px-3 py-1 text-xs font-medium text-white/60 no-underline transition-colors hover:border-white/30 hover:text-white"
            >
              {guide.label}
            </SmartLink>
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <TextLink href={url} label={ctaLabel} />
      </div>
    </div>
  );
}

const CELL = "block md:table-cell md:border-t md:border-white/10 md:py-5";

function PartnerRow({ partner }: { partner: MigrationPartner }) {
  const t = useTranslations("developers-migrate-hub.partners");
  const logoSrc = getPartnerLogoSrc(partner);
  const offerKey = `offers.${partner.id}`;
  const noteKey = `notes.${partner.id}`;

  return (
    <tr
      className={`mb-3 block p-5 md:mb-0 md:table-row md:p-0 ${CARD} md:rounded-none md:border-0 md:bg-transparent md:backdrop-blur-none`}
    >
      <th
        scope="row"
        className={`${CELL} pb-4 text-left font-normal align-top md:w-[24%] md:pr-6`}
      >
        <a
          href={partner.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("visit", { name: partner.name })}
          className="group inline-flex items-center gap-3 text-inherit no-underline"
        >
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element -- static SVG asset from ecosystem-data
            <img
              src={logoSrc}
              alt=""
              className="h-6 w-auto max-w-[140px] object-contain object-left brightness-0 invert"
            />
          ) : (
            <span className="font-brand text-lg font-medium text-white">
              {partner.name}
            </span>
          )}
          <ArrowUpRight
            className="size-4 shrink-0 text-white/40 transition-colors group-hover:text-white"
            aria-hidden
          />
        </a>
        {logoSrc ? <span className="sr-only">{partner.name}</span> : null}
      </th>
      <td className={`${CELL} pb-4 align-top md:w-[28%] md:pr-6`}>
        <span className="mb-2 block text-xs font-medium uppercase tracking-widest text-white/40 md:hidden">
          {t("columns.supports")}
        </span>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {partner.supports.map((support) => (
            <li
              key={support}
              className="m-0 rounded-full border border-white/10 px-3 py-1 text-xs font-medium text-white/70"
            >
              {t(`supports.${support}`)}
            </li>
          ))}
        </ul>
      </td>
      <td className={`${CELL} align-top`}>
        {t.has(offerKey) ? (
          <p className="nd-body-m text-white mb-2">{t(offerKey)}</p>
        ) : null}
        {t.has(noteKey) ? (
          <p className="nd-body-m text-[#ABABBA] mb-2">{t(noteKey)}</p>
        ) : null}
        {partner.resources?.length ? (
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1.5 p-0">
            {partner.resources.map((resource) => (
              <li key={resource.key} className="m-0">
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-sm text-white/70 no-underline transition-colors hover:text-white"
                >
                  {t(`resources.${resource.key}`)}
                  <ArrowUpRight
                    className="size-3.5 shrink-0 text-white/40 transition-colors group-hover:text-white"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </td>
    </tr>
  );
}

function ResourceList({ items }: { items: MigrationResource[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {items.map((item) => (
        <li key={item.url} className="m-0">
          <SmartLink
            href={item.url}
            className="group flex items-start justify-between gap-3 text-inherit no-underline"
          >
            <span>
              <span className="nd-body-m block font-medium text-white group-hover:underline">
                {item.title}
              </span>
              <span className="nd-body-s block text-white/50">
                {item.publisher}
              </span>
            </span>
            <ArrowUpRight
              className="mt-1 size-4 shrink-0 text-white/40 transition-colors group-hover:text-white"
              aria-hidden
            />
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

function WhySolanaSection({
  metrics,
}: {
  metrics?: Record<WhyMetricKey, DisplayMetric>;
}) {
  const t = useTranslations("developers-migrate-hub.why");
  const stats = metrics
    ? WHY_METRICS.map((key) => ({
        label: t(`stats.${WHY_METRIC_LABELS[key]}`),
        ...metrics[key],
      }))
    : [];

  return (
    <section id="why-solana" className={`${SECTION} scroll-mt-24 py-24`}>
      <SectionHeading
        eyebrow={t("eyebrow")}
        headline={t("headline")}
        body={t("body")}
      />
      {stats.length > 0 ? (
        <>
          <dl className="m-0 mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.key}
                className="flex flex-col gap-3 bg-black p-6 md:p-8"
              >
                <dt className="nd-body-m order-2 text-[#ABABBA]">
                  {stat.label}
                </dt>
                <dd className="order-1 m-0 font-brand text-4xl font-medium tracking-[-0.04em] text-white md:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
          <MetricSourcesFootnote
            className="mt-4"
            items={stats.map(({ label, source }) => ({ label, source }))}
          />
        </>
      ) : null}
      <ul className="m-0 mt-4 grid list-none gap-4 p-0 md:grid-cols-2 xl:grid-cols-3">
        {WHY_REASONS.map((reason) => (
          <li key={reason.key} className={`flex flex-col gap-6 p-8 ${CARD}`}>
            <div>
              <h3 className="font-brand text-2xl font-medium leading-[1.2] text-white mb-3">
                {t(`reasons.${reason.key}.title`)}
              </h3>
              <p className="nd-body-m text-[#ABABBA] mb-0">
                {t(`reasons.${reason.key}.body`)}
              </p>
            </div>
            {reason.href ? (
              <div className="mt-auto">
                <TextLink
                  href={reason.href}
                  label={t(`reasons.${reason.key}.link`)}
                />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DevelopersChainMigrationPage({
  whyMetrics,
}: {
  /** Registry stats for the "Why Solana" section; the tiles are left out without them. */
  whyMetrics?: Record<WhyMetricKey, DisplayMetric>;
} = {}) {
  const t = useTranslations("developers-migrate-hub");

  const chainCards = CHAIN_GUIDES.map((group) => ({
    title: t(`chainSelector.${group.key}.title`),
    body: t(`chainSelector.${group.key}.body`),
    url: group.url,
    ctaLabel: t(`chainSelector.${group.key}.cta`),
    guides: group.guides.map((guide) => ({
      url: guide.url,
      label: guide.title,
    })),
  }));

  const referral = useReferral();
  const intakeHref = buildIntakeUrl(INTAKE_FORM_URL, referral);

  const partners = getVisiblePartners();

  const paths: {
    key: "diy" | "partner" | "launch";
    highlighted?: boolean;
    links: { href: string; label: string }[];
  }[] = [
    {
      key: "diy",
      links: [
        { href: "#choose-your-chain", label: t("howItWorks.diy.guides") },
        { href: MCP_URL, label: t("howItWorks.diy.mcp") },
        { href: SKILLS_URL, label: t("howItWorks.diy.skills") },
      ],
    },
    {
      key: "partner",
      links: [
        // The partners section only renders when at least one partner is visible.
        ...(partners.length > 0
          ? [{ href: "#partners", label: t("howItWorks.partner.partners") }]
          : []),
        ...(intakeHref
          ? [{ href: intakeHref, label: t("howItWorks.partner.intake") }]
          : []),
      ],
    },
    {
      key: "launch",
      highlighted: true,
      links: [{ href: "#launch", label: t("howItWorks.launch.cta") }],
    },
  ];
  const grantCovers = t.raw("grant.covers") as string[];
  const grantExcludes = t.raw("grant.excludes") as string[];
  const launchItems = t.raw("launch.items") as {
    title: string;
    body: string;
  }[];
  const faqItems = (
    t.raw("faq.items") as { question: string; answer: string }[]
  ).map((_, index) => ({
    question: t(`faq.items.${index}.question`),
    answer: t(`faq.items.${index}.answer`),
  }));

  const heroButtons: HeroButton[] = [
    {
      label: t("hero.startMigrating"),
      url: "#choose-your-chain",
      hierarchy: "primary",
    },
    ...(intakeHref
      ? [
          {
            label: t("hero.getMatched"),
            url: intakeHref,
            hierarchy: "outline" as const,
            newTab: true,
          },
        ]
      : []),
  ];

  return (
    <>
      <AnimatedHeroSection
        eyebrow={t("hero.eyebrow")}
        headline={t("hero.headline")}
        body={t.markup("hero.body", {
          p: (chunks) => `<p>${chunks}</p>`,
        })}
        buttons={heroButtons}
      />

      {/* Why Solana: live stats and reasons to migrate */}
      <WhySolanaSection metrics={whyMetrics} />

      <SectionDivider />

      {/* How it works: do it yourself, work with a partner, announce */}
      <section id="how-it-works" className={`${SECTION} scroll-mt-24 py-24`}>
        <SectionHeading
          eyebrow={t("howItWorks.eyebrow")}
          headline={t("howItWorks.headline")}
          body={t("howItWorks.body")}
        />
        <ul className="m-0 mt-12 grid list-none gap-4 p-0 md:grid-cols-3">
          {paths.map((path) => (
            <li
              key={path.key}
              className={[
                "flex flex-col gap-6 p-8",
                CARD,
                path.highlighted ? "border-sky-300/40 bg-sky-300/[0.06]" : "",
              ].join(" ")}
            >
              <div>
                <h3 className="font-brand text-2xl font-medium leading-[1.2] text-white mb-3">
                  {t(`howItWorks.${path.key}.title`)}
                </h3>
                <p className="nd-body-m text-[#ABABBA] mb-0">
                  {t(`howItWorks.${path.key}.body`)}
                </p>
              </div>
              {path.links.length > 0 ? (
                <div className="mt-auto flex flex-col gap-3">
                  {path.links.map((link) => (
                    <TextLink
                      key={link.href}
                      href={link.href}
                      label={link.label}
                    />
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="nd-body-s mt-6 mb-0 text-white/50">
          {t("howItWorks.thresholdNote")}
        </p>
      </section>

      <SectionDivider />

      {/* Self-serve: chain selector into the migration guides */}
      <section
        id="choose-your-chain"
        className={`${SECTION} scroll-mt-24 py-24`}
      >
        <div className="grid gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:gap-16">
          <div>
            <h2 className={H2}>{t("chainSelector.headline")}</h2>
            <p className="nd-body-m text-[#ABABBA] mb-0">
              {t("chainSelector.body")}
            </p>
            <div className="mt-6">
              <TextLink
                href={MIGRATION_DOCS_URL}
                label={t("chainSelector.allGuides")}
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {chainCards.map((card) => (
              <ChainCard key={card.url} {...card} />
            ))}
          </div>
        </div>
      </section>

      {/* Migration partners */}
      {partners.length > 0 ? (
        <>
          <SectionDivider />
          <section id="partners" className={`${SECTION} scroll-mt-24 py-24`}>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow={t("partners.eyebrow")}
                headline={t("partners.headline")}
                body={t("partners.body")}
              />
              {intakeHref ? (
                <div className="shrink-0">
                  <PillButton
                    href={intakeHref}
                    label={t("hero.getMatched")}
                    hierarchy="primary"
                  />
                </div>
              ) : null}
            </div>
            <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
              <p className="nd-body-m text-[#ABABBA] mb-0">
                {t("partners.directory.body")}
              </p>
              <TextLink
                href={RPC_DIRECTORY_URL}
                label={t("partners.directory.rpc")}
              />
              <TextLink
                href={WALLET_DIRECTORY_URL}
                label={t("partners.directory.wallets")}
              />
            </div>
            <table className="mt-10 block w-full border-collapse md:table">
              <thead className="hidden md:table-header-group">
                <tr>
                  {(["partner", "supports", "offer"] as const).map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className="pb-4 text-left text-xs font-medium uppercase tracking-widest text-white/40"
                    >
                      {t(`partners.columns.${col}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {partners.map((partner) => (
                  <PartnerRow key={partner.id} partner={partner} />
                ))}
              </tbody>
            </table>
            {PARTNER_APPLICATION_URL ? (
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Plus
                  className="hidden size-5 text-white/40 sm:block"
                  aria-hidden
                />
                <p className="nd-body-m text-[#ABABBA] mb-0">
                  {t("partners.becomePartner.body")}
                </p>
                <TextLink
                  href={PARTNER_APPLICATION_URL}
                  label={t("partners.becomePartner.cta")}
                />
              </div>
            ) : null}
          </section>
        </>
      ) : null}

      <SectionDivider />

      {/* Ecosystem guides and real-world migrations */}
      <section
        id="migration-resources"
        className={`${SECTION} scroll-mt-24 py-24`}
      >
        <SectionHeading
          eyebrow={t("resources.eyebrow")}
          headline={t("resources.headline")}
          body={t("resources.body")}
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {RESOURCE_GROUPS.map((group) => (
            <div key={group.key} className={`p-8 ${CARD}`}>
              <h3 className="font-brand text-xl font-medium text-white mb-6">
                {t(`resources.groups.${group.key}`)}
              </h3>
              {t.has(`resources.groupBodies.${group.key}`) ? (
                <p className="nd-body-m text-[#ABABBA] -mt-3 mb-6">
                  {t(`resources.groupBodies.${group.key}`)}
                </p>
              ) : null}
              <ResourceList items={group.items} />
            </div>
          ))}
        </div>
        <div className="mt-20 mb-8 flex max-w-2xl flex-col gap-3">
          <h3 className="font-brand text-2xl font-medium leading-[1.2] text-white m-0">
            {t("resources.examplesTitle")}
          </h3>
          <p className="nd-body-m text-[#ABABBA] m-0">
            {t("resources.examplesBody")}
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {MIGRATION_EXAMPLES.map((example) => (
            <div key={example.key} className={`p-8 ${CARD}`}>
              <h4 className="font-brand text-xl font-medium text-white mb-1">
                {t(`resources.examples.${example.key}.name`)}
              </h4>
              <p className="nd-body-s text-sky-200/80 mb-6">
                {t(`resources.examples.${example.key}.route`)}
              </p>
              <ResourceList items={example.items} />
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />

      {/* Technical migration grant */}
      <section id="grant" className={`${SECTION} scroll-mt-24 py-24`}>
        <div className="grid gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:gap-16">
          <div className="flex flex-col gap-6">
            <SectionHeading
              eyebrow={t("grant.eyebrow")}
              headline={t("grant.headline")}
              body={t("grant.body")}
            />
            <p className="nd-body-s text-white/50 mb-0">{t("grant.note")}</p>
            <div>
              <PillButton
                href={intakeHref}
                label={t("grant.cta")}
                hierarchy="outline"
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={`p-8 ${CARD}`}>
              <h3 className="font-brand text-xl font-medium text-white mb-6">
                {t("grant.coversTitle")}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {grantCovers.map((_, index) => (
                  <li key={index} className="flex gap-3">
                    <Check
                      className="mt-0.5 size-5 shrink-0 text-emerald-300"
                      aria-hidden
                    />
                    <span className="nd-body-m text-white/80">
                      {t(`grant.covers.${index}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`p-8 ${CARD}`}>
              <h3 className="font-brand text-xl font-medium text-white mb-6">
                {t("grant.excludesTitle")}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {grantExcludes.map((_, index) => (
                  <li key={index} className="flex gap-3">
                    <X
                      className="mt-0.5 size-5 shrink-0 text-rose-300"
                      aria-hidden
                    />
                    <span className="nd-body-m text-white/80">
                      {t(`grant.excludes.${index}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Launch support */}
      <section id="launch" className={`${SECTION} scroll-mt-24 py-24`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={t("launch.eyebrow")}
            headline={t("launch.headline")}
            body={t("launch.body")}
          />
          {intakeHref ? (
            <div className="shrink-0">
              <PillButton
                href={intakeHref}
                label={t("hero.getMatched")}
                hierarchy="primary"
              />
            </div>
          ) : null}
        </div>
        <ul className="m-0 mt-12 grid list-none gap-4 p-0 md:grid-cols-3">
          {launchItems.map((_, index) => (
            <li key={index} className={`p-8 ${CARD}`}>
              <h3 className="font-brand text-xl font-medium text-white mb-2">
                {t(`launch.items.${index}.title`)}
              </h3>
              <p className="nd-body-m text-[#ABABBA] mb-0">
                {t(`launch.items.${index}.body`)}
              </p>
              {index === 1 ? (
                <div className="mt-6">
                  <p className="mb-3 text-xs font-medium uppercase tracking-widest text-white/40">
                    {t("launch.examplesLabel")}
                  </p>
                  <ResourceList items={CASE_STUDY_EXAMPLES} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ */}
      <section id="faq" className={`${SECTION} scroll-mt-24 py-24`}>
        <div className="grid gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:gap-16">
          <h2 className={H2}>{t("faq.headline")}</h2>
          <div className="border-t border-white/10">
            {faqItems.map((item) => (
              <details
                key={item.question}
                className="group border-b border-white/10"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-white [&::-webkit-details-marker]:hidden">
                  <span className="nd-body-l font-medium">{item.question}</span>
                  <Plus
                    className="size-5 shrink-0 text-white/50 transition-transform group-open:rotate-45"
                    aria-hidden
                  />
                </summary>
                <p className="nd-body-m text-[#ABABBA] mt-0 mb-5 max-w-2xl">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final call to action */}
      <section className={`${SECTION} pb-24`}>
        <div
          className={`flex flex-col gap-8 p-8 md:p-12 xl:flex-row xl:items-end xl:justify-between ${CARD}`}
        >
          <div className="max-w-2xl">
            <h2 className={H2}>{t("finalCta.headline")}</h2>
            <p className="nd-body-l text-[#ABABBA] mb-0">
              {t("finalCta.body")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <PillButton
              href="#choose-your-chain"
              label={t("hero.readGuides")}
              hierarchy="primary"
            />
            {intakeHref ? (
              <PillButton
                href={intakeHref}
                label={t("hero.getMatched")}
                hierarchy="outline"
              />
            ) : null}
          </div>
        </div>
        {OFFICE_HOURS_URL ? (
          <div className="mt-4 flex flex-col gap-4 rounded-xl border border-white/10 p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-brand text-lg font-medium text-white mb-1">
                {t("officeHours.title")}
              </h3>
              <p className="nd-body-m text-[#ABABBA] mb-0">
                {t("officeHours.body")}
              </p>
            </div>
            <TextLink href={OFFICE_HOURS_URL} label={t("officeHours.cta")} />
          </div>
        ) : null}
      </section>
    </>
  );
}
