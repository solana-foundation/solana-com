"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "@boxicons/react/ArrowRight";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { Button } from "@/component-library/button";
import { Container } from "@/component-library/container";
import { Divider } from "@/component-library/divider";
import { SelectionColor } from "@/component-library/selection-color";
import { StatsGrid } from "@/component-library/stats-grid";
import { cn } from "@/app/components/utils";
import Link from "@/utils/Link";
import {
  BEDROCK_ITEMS,
  BENEFITS,
  DETECTION_STEPS,
  INCIDENT_TYPES,
  LINKS,
  PROGRAMS,
  SECTIONS,
  SOURCE_NOTES,
  STRIDE_STEPS,
  type SecurityMetricKey,
} from "@/data/security";
import type { DisplayMetric } from "@/lib/metrics/present";

const sectionSpacing = "py-16 md:py-24 xl:py-32";
const anchorOffset = "scroll-mt-24";
const eyebrow =
  "m-0 font-brand-mono text-xs uppercase tracking-[0.2em] text-nd-highlight-lavendar";
const muted = "text-nd-mid-em-text";
const card = "rounded-2xl border border-nd-border-light bg-white/[0.03]";
const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const textLink = `group inline-flex items-center gap-1 rounded-sm !text-white no-underline transition-colors hover:!text-nd-highlight-green motion-reduce:transition-none ${focusRing}`;
// The shared Button keeps its label on one line; long labels wrap on phones.
const button = `max-w-full max-md:!h-auto max-md:min-h-12 max-md:py-2 max-md:[&>span:first-child]:whitespace-normal ${focusRing}`;

const light = (chunks: ReactNode) => (
  <span className="font-light">{chunks}</span>
);

function TextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const external = /^https?:\/\//.test(href);
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <a
      href={href}
      className={cn(textLink, className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      <Icon aria-hidden className="!size-4 shrink-0 text-nd-highlight-green" />
    </a>
  );
}

function SectionHeader({
  id,
  eyebrowText,
  badge,
  title,
  body,
}: {
  id: string;
  eyebrowText?: string;
  badge?: string;
  title: ReactNode;
  body?: ReactNode;
}) {
  return (
    <header className="max-w-3xl">
      {eyebrowText && (
        <p className={`${eyebrow} mb-4 flex items-center gap-3`}>
          {eyebrowText}
          {badge && (
            <span className="rounded-full bg-nd-highlight-green px-2.5 py-0.5 tracking-[0.12em] text-black">
              {badge}
            </span>
          )}
        </p>
      )}
      <h2 id={id} className="nd-heading-l">
        {title}
      </h2>
      {body && <p className={`nd-body-xl !mt-5 md:!mt-6 ${muted}`}>{body}</p>}
    </header>
  );
}

/** A numbered list of short steps: "01 Title. Body". */
function Steps({
  title,
  items,
  className,
}: {
  title: string;
  items: { title: string; body: string }[];
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="nd-heading-s">{title}</h3>
      <ol className="m-0 mt-5 flex list-none flex-col p-0">
        {items.map((item, index) => (
          <li
            key={item.title}
            className="flex gap-4 border-t border-nd-border-light py-4 md:gap-6 md:py-5"
          >
            <span
              aria-hidden
              className="pt-0.5 font-brand-mono text-xs text-nd-highlight-lavendar md:text-sm"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <p className="nd-body-m m-0">
              <strong className="font-medium text-white">{item.title}.</strong>{" "}
              <span className={muted}>{item.body}</span>
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className={`nd-body-xs m-0 max-w-3xl ${muted}`}>{children}</p>;
}

export function SecurityPage({
  metrics,
}: {
  metrics: Record<SecurityMetricKey, DisplayMetric>;
}) {
  const t = useTranslations("security");

  const stat = (key: SecurityMetricKey, label: string) => ({
    value: metrics[key].value,
    label,
    source: metrics[key].source,
  });
  const fundsProtected = stat(
    "security.ai-funds-protected",
    t("detection.stats.fundsProtected"),
  );
  const acknowledge = {
    value: t("sirn.stats.ack.value"),
    label: t("sirn.stats.ack.label"),
  };

  return (
    <div className="overflow-x-clip bg-nd-bg font-brand text-nd-high-em-text">
      <SelectionColor selectionColor="#CA9FF5" selectionTextColor="#000000" />

      <section
        aria-labelledby="security-hero"
        className="relative overflow-hidden border-b border-nd-border-light bg-nd-inverse"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_90%_0%,rgba(202,159,245,0.22),transparent_60%),radial-gradient(ellipse_60%_50%_at_0%_100%,rgba(85,233,171,0.12),transparent_60%)]"
        />
        <Container className="relative pb-0 pt-12 md:pt-24 xl:pt-[140px]">
          <p className={`${eyebrow} mb-6`}>{t("hero.eyebrow")}</p>
          <h1 id="security-hero" className="nd-heading-2xl max-w-5xl">
            {t.rich("hero.title", { light })}
          </h1>
          <p className={`nd-body-xl !mt-5 max-w-2xl md:!mt-6 ${muted}`}>
            {t("hero.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 md:mt-[52px]">
            <Button
              variant="cta"
              size="l"
              showRightIcon
              to={LINKS.assessment}
              className={button}
            >
              {t("hero.cta")}
            </Button>
            <Button
              variant="tertiary"
              size="l"
              to="#programs"
              className={button}
            >
              {t("hero.secondaryCta")}
            </Button>
          </div>
          <div className="!mt-10 max-w-2xl border-l-2 border-nd-highlight-green pl-4 md:!mt-14 md:pl-5">
            <p className="nd-body-l m-0 font-medium text-white">
              {t("hero.open.title")}
            </p>
            <p className={`nd-body-m !mt-1 ${muted}`}>{t("hero.open.body")}</p>
          </div>
          <div className="-mx-5 mt-12 md:-mx-8 md:mt-20 xl:mx-0 xl:mt-28">
            <StatsGrid
              className="xl:pb-10"
              items={[
                stat(
                  "security.stride-defi-tvl-share",
                  t("hero.stats.tvlShare"),
                ),
                stat("security.stride-top-11-assessed", t("hero.stats.top11")),
                acknowledge,
                fundsProtected,
              ]}
            />
          </div>
        </Container>
      </section>

      <nav
        aria-label={t("nav.label")}
        className="border-b border-nd-border-light"
      >
        <Container>
          <ul className="m-0 flex list-none gap-x-6 gap-y-1 overflow-x-auto p-0 py-2 md:flex-wrap md:gap-x-8">
            {SECTIONS.map((id) => (
              <li key={id} className="shrink-0">
                <a
                  href={`#${id}`}
                  className={`nd-body-s inline-flex min-h-11 items-center rounded-sm !text-nd-mid-em-text no-underline transition-colors hover:!text-white motion-reduce:transition-none ${focusRing}`}
                >
                  {t(`nav.${id}`)}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      <section
        id="programs"
        aria-labelledby="security-programs"
        className={anchorOffset}
      >
        <Container className={sectionSpacing}>
          <SectionHeader
            id="security-programs"
            title={t.rich("programs.title", { light })}
            body={t("programs.subtitle")}
          />
          <ol className="m-0 mt-10 grid list-none gap-4 p-0 md:mt-14 md:grid-cols-2 xl:grid-cols-4">
            {PROGRAMS.map(({ id, section }, index) => (
              <li key={id} className={`${card} flex flex-col gap-4 p-6 md:p-8`}>
                <p className="m-0 flex items-center justify-between gap-3 font-brand-mono text-xs uppercase tracking-[0.14em] text-nd-highlight-green">
                  <span>
                    {String(index + 1).padStart(2, "0")} ·{" "}
                    {t(`programs.items.${id}.step`)}
                  </span>
                  {id === "bedrock" && (
                    <span className="rounded-full bg-nd-highlight-green px-2.5 py-0.5 tracking-[0.12em] text-black">
                      {t("programs.new")}
                    </span>
                  )}
                </p>
                <h3 className="nd-heading-s">
                  {t(`programs.items.${id}.title`)}
                </h3>
                <p className={`nd-body-s m-0 grow ${muted}`}>
                  {t(`programs.items.${id}.body`)}
                </p>
                <TextLink href={`#${section}`} className="nd-body-s min-h-11">
                  {t(`programs.items.${id}.link`)}
                </TextLink>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Divider />

      <section
        id="stride"
        aria-labelledby="security-stride"
        className={anchorOffset}
      >
        <Container className={sectionSpacing}>
          <div className="grid gap-10 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] xl:items-end xl:gap-16">
            <SectionHeader
              id="security-stride"
              eyebrowText={t("stride.eyebrow")}
              title={t("stride.title")}
              body={t("stride.body")}
            />
            <div className="rounded-2xl border border-nd-highlight-green/60 bg-nd-highlight-green/[0.06] p-6 md:p-8">
              <h3 className="nd-heading-s">{t("stride.open.title")}</h3>
              <p className={`nd-body-m !mt-3 ${muted}`}>
                {t("stride.open.body")}
              </p>
            </div>
          </div>

          <div className="-mx-5 mt-10 md:-mx-8 md:mt-16 xl:mx-0">
            <StatsGrid
              items={[
                stat(
                  "security.stride-assessments",
                  t("stride.stats.assessments"),
                ),
                stat(
                  "security.stride-organizations",
                  t("stride.stats.organizations"),
                ),
                stat(
                  "security.stride-top-50-assessed",
                  t("stride.stats.top50"),
                ),
                stat("security.stride-controls", t("stride.stats.controls")),
              ]}
            />
          </div>

          <div className="mt-12 grid gap-10 md:mt-20 xl:grid-cols-2 xl:gap-16">
            <Steps
              title={t("stride.stepsTitle")}
              items={STRIDE_STEPS.map((id) => ({
                title: t(`stride.steps.${id}.title`),
                body: t(`stride.steps.${id}.body`),
              }))}
            />
            <div className="flex flex-col items-start gap-6 xl:pt-12">
              <p className={`nd-body-m m-0 ${muted}`}>
                {t("stride.disclaimer")}
              </p>
              <Button
                variant="cta"
                size="l"
                showRightIcon
                to={LINKS.assessment}
                className={button}
              >
                {t("stride.cta")}
              </Button>
              <div className="flex flex-col gap-1">
                <TextLink href={LINKS.framework} className="nd-body-m min-h-11">
                  {t("stride.framework")}
                </TextLink>
                <TextLink href={LINKS.findings} className="nd-body-m min-h-11">
                  {t("stride.findings")}
                </TextLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Divider />

      <section
        id="bedrock"
        aria-labelledby="security-bedrock"
        className={anchorOffset}
      >
        <Container
          className={`${sectionSpacing} grid gap-10 xl:grid-cols-2 xl:gap-16`}
        >
          <div className="flex flex-col items-start gap-6">
            <SectionHeader
              id="security-bedrock"
              eyebrowText={t("bedrock.eyebrow")}
              badge={t("programs.new")}
              title={t("bedrock.title")}
              body={t("bedrock.body")}
            />
            <p className={`nd-body-m m-0 max-w-2xl ${muted}`}>
              {t.rich("bedrock.evidence", {
                findings: (chunks) => (
                  <a
                    href={LINKS.findings}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`rounded-sm !text-white underline underline-offset-4 hover:!text-nd-highlight-green ${focusRing}`}
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
            <p className="nd-body-m m-0 max-w-2xl text-white">
              {t("bedrock.next")}
            </p>
            <Button
              variant="secondary"
              size="l"
              to={LINKS.assessment}
              className={button}
            >
              {t("bedrock.cta")}
            </Button>
          </div>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {BEDROCK_ITEMS.map((id) => (
              <li key={id} className={`${card} p-6 md:p-8`}>
                <h3 className="nd-heading-s">
                  {t(`bedrock.items.${id}.title`)}
                </h3>
                <p className={`nd-body-m !mt-2 ${muted}`}>
                  {t(`bedrock.items.${id}.body`)}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Divider />

      <section
        id="detection"
        aria-labelledby="security-detection"
        className={anchorOffset}
      >
        <Container className={sectionSpacing}>
          <div className="grid gap-10 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] xl:gap-16">
            <SectionHeader
              id="security-detection"
              eyebrowText={t("detection.eyebrow")}
              title={t("detection.title")}
              body={t("detection.body")}
            />
            <div
              className={`${card} flex flex-col justify-end gap-3 self-end p-6 md:p-8`}
            >
              <p className="m-0 font-brand text-[56px] font-light leading-none tracking-[-0.04em] text-nd-highlight-green md:text-[80px]">
                {fundsProtected.value}
              </p>
              <p className="nd-body-l m-0 font-medium">
                {fundsProtected.label}
              </p>
            </div>
          </div>

          <div className="-mx-5 mt-10 md:-mx-8 md:mt-16 xl:mx-0">
            <StatsGrid
              items={[
                stat(
                  "security.ai-critical-fixed",
                  t("detection.stats.criticalFixed"),
                ),
                stat("security.ai-bugs-found", t("detection.stats.bugsFound")),
                stat("security.ai-projects", t("detection.stats.projects")),
                stat("security.ai-programs", t("detection.stats.programs")),
              ]}
            />
          </div>

          <div className="mt-12 grid gap-10 md:mt-20 xl:grid-cols-2 xl:gap-16">
            <Steps
              title={t("detection.stepsTitle")}
              items={DETECTION_STEPS.map((id) => ({
                title: t(`detection.steps.${id}.title`),
                body: t(`detection.steps.${id}.body`),
              }))}
            />
            <div className="xl:pt-12">
              <Note>{t("detection.note")}</Note>
            </div>
          </div>
        </Container>
      </section>

      <Divider />

      <section
        id="sirn"
        aria-labelledby="security-sirn"
        className={anchorOffset}
      >
        <Container className={sectionSpacing}>
          <SectionHeader
            id="security-sirn"
            eyebrowText={t("sirn.eyebrow")}
            title={t("sirn.title")}
            body={t("sirn.body")}
          />

          <div className="-mx-5 mt-10 md:-mx-8 md:mt-16 xl:mx-0">
            <StatsGrid
              items={[
                acknowledge,
                stat(
                  "security.sirn-major-incidents",
                  t("sirn.stats.incidents"),
                ),
                {
                  value: t("sirn.stats.coverage.value"),
                  label: t("sirn.stats.coverage.label"),
                },
              ]}
            />
          </div>
          <div className="mt-6">
            <Note>{t("sirn.note")}</Note>
          </div>

          <h3 className="nd-heading-s !mt-12 md:!mt-20">
            {t("sirn.typesTitle")}
          </h3>
          <ul className="m-0 mt-5 grid list-none gap-4 p-0 md:grid-cols-3">
            {INCIDENT_TYPES.map((id) => (
              <li key={id} className={`${card} p-6 md:p-8`}>
                <h4 className="m-0 font-brand text-lg font-medium tracking-[-0.02em] text-white md:text-xl">
                  {t(`sirn.types.${id}.title`)}
                </h4>
                <p className={`nd-body-s !mt-2 ${muted}`}>
                  {t(`sirn.types.${id}.body`)}
                </p>
              </li>
            ))}
          </ul>

          <div
            className={`${card} mt-4 flex flex-col gap-6 p-6 md:p-8 xl:flex-row xl:items-center xl:justify-between xl:gap-12`}
          >
            <div className="max-w-2xl">
              <h3 className="nd-heading-s">{t("sirn.prepare.title")}</h3>
              <p className={`nd-body-m !mt-2 ${muted}`}>
                {t("sirn.prepare.body")}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-2">
              <Button
                variant="primary"
                size="l"
                to={LINKS.sirnActivate}
                className={button}
              >
                {t("sirn.cta")}
              </Button>
              <TextLink href={LINKS.sirn} className="nd-body-s min-h-11">
                {t("sirn.link")}
              </TextLink>
            </div>
          </div>
        </Container>
      </section>

      <Divider />

      <section
        id="network"
        aria-labelledby="security-network"
        className={anchorOffset}
      >
        <Container className={sectionSpacing}>
          <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between xl:gap-16">
            <SectionHeader
              id="security-network"
              eyebrowText={t("network.eyebrow")}
              title={t("network.title")}
              body={t("network.body")}
            />
            <Button
              variant="secondary"
              size="l"
              to={LINKS.assessment}
              className={`${button} shrink-0 self-start xl:self-end`}
            >
              {t("network.cta")}
            </Button>
          </div>
        </Container>
      </section>

      <Divider />

      <section
        id="benefits"
        aria-labelledby="security-benefits"
        className={anchorOffset}
      >
        <Container className={sectionSpacing}>
          <SectionHeader
            id="security-benefits"
            eyebrowText={t("benefits.eyebrow")}
            title={t("benefits.title")}
            body={t("benefits.body")}
          />
          <ul className="m-0 mt-10 grid list-none gap-4 p-0 md:mt-14 md:grid-cols-2 xl:grid-cols-4">
            {BENEFITS.map((id) => (
              <li key={id} className={`${card} flex flex-col gap-4 p-6 md:p-8`}>
                <h3 className="nd-heading-s">
                  {t(`benefits.items.${id}.title`)}
                </h3>
                <p className={`nd-body-s m-0 grow ${muted}`}>
                  {t(`benefits.items.${id}.body`)}
                </p>
                <p className="nd-body-s m-0 border-t border-nd-border-light pt-4 text-white">
                  <span className="mb-1 block font-brand-mono text-xs uppercase tracking-[0.12em] text-nd-highlight-green">
                    {t("benefits.eligibility")}
                  </span>
                  {t(`benefits.items.${id}.eligibility`)}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Divider />

      <section
        aria-labelledby="security-closing"
        className="relative overflow-hidden"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_90%_at_100%_100%,rgba(202,159,245,0.18),transparent_60%)]"
        />
        <Container className={`relative ${sectionSpacing}`}>
          <h2 id="security-closing" className="nd-heading-xl max-w-4xl">
            {t.rich("closing.title", { light })}
          </h2>
          <p className={`nd-body-xl !mt-5 max-w-2xl md:!mt-6 ${muted}`}>
            {t("closing.body")}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 md:mt-[52px]">
            <Button
              variant="cta"
              size="l"
              showRightIcon
              to={LINKS.assessment}
              className={button}
            >
              {t("closing.cta")}
            </Button>
            <Button
              variant="tertiary"
              size="l"
              to={LINKS.framework}
              className={button}
            >
              {t("closing.secondaryCta")}
            </Button>
          </div>
        </Container>
      </section>

      <Divider />

      <section id="sources" aria-labelledby="security-sources">
        <Container className="py-10 md:py-14">
          <h2
            id="security-sources"
            className="m-0 font-brand-mono text-xs font-normal uppercase tracking-[0.2em] text-nd-mid-em-text"
          >
            {t("sources.title")}
          </h2>
          <ul className="m-0 mt-5 flex max-w-4xl list-none flex-col gap-3 p-0">
            {SOURCE_NOTES.map((id) => (
              <li key={id} className={`nd-body-xs ${muted}`}>
                {t.rich(`sources.items.${id}`, {
                  announcement: (chunks) => (
                    <Link
                      href={LINKS.announcement}
                      className={`rounded-sm !text-white underline underline-offset-4 hover:!text-nd-highlight-green ${focusRing}`}
                    >
                      {chunks}
                    </Link>
                  ),
                })}
              </li>
            ))}
            <li className={`nd-body-xs ${muted}`}>{t("sources.footer")}</li>
          </ul>
        </Container>
      </section>
    </div>
  );
}
