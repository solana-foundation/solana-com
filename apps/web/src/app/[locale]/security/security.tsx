"use client";

import dynamic from "next/dynamic";
import { useFormatter, useTranslations } from "next-intl";
import type { ComponentType, ElementType, ReactNode } from "react";
import { ArrowDown as ArrowDownOutline } from "@boxicons/react/ArrowDown";
import { ArrowRight as ArrowRightOutline } from "@boxicons/react/ArrowRight";
import { ArrowUpRight as ArrowUpRightOutline } from "@boxicons/react/ArrowUpRight";
import { BadgeCheck as BadgeCheckOutline } from "@boxicons/react/BadgeCheck";
import { BarChart as BarChartOutline } from "@boxicons/react/BarChart";
import { BookOpen as BookOpenOutline } from "@boxicons/react/BookOpen";
import { Bug as BugOutline } from "@boxicons/react/Bug";
import { Building as BuildingOutline } from "@boxicons/react/Building";
import { ChartTrend as ChartTrendOutline } from "@boxicons/react/ChartTrend";
import { Checklist as ChecklistOutline } from "@boxicons/react/Checklist";
import { CheckShield as CheckShieldOutline } from "@boxicons/react/CheckShield";
import { ClipboardCheck as ClipboardCheckOutline } from "@boxicons/react/ClipboardCheck";
import { ClipboardDetail as ClipboardDetailOutline } from "@boxicons/react/ClipboardDetail";
import { Code as CodeOutline } from "@boxicons/react/Code";
import { FileCode as FileCodeOutline } from "@boxicons/react/FileCode";
import { Group as GroupOutline } from "@boxicons/react/Group";
import { Layers as LayersOutline } from "@boxicons/react/Layers";
import { LockKeyhole as LockKeyholeOutline } from "@boxicons/react/LockKeyhole";
import { Radar as RadarOutline } from "@boxicons/react/Radar";
import { ScanSearch as ScanSearchOutline } from "@boxicons/react/ScanSearch";
import { Server as ServerOutline } from "@boxicons/react/Server";
import { Sigma as SigmaOutline } from "@boxicons/react/Sigma";
import { Siren as SirenOutline } from "@boxicons/react/Siren";
import { Spanner as SpannerOutline } from "@boxicons/react/Spanner";
import { Sparkles as SparklesOutline } from "@boxicons/react/Sparkles";
import { Badge } from "@/component-library/badge";
import { Button } from "@/component-library/button";
import { Container } from "@/component-library/container";
import { Divider } from "@/component-library/divider";
import { SelectionColor } from "@/component-library/selection-color";
import {
  MetricSourcesFootnote,
  type MetricSourceNoteProps,
} from "@/component-library/metric-source-note";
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
  type SectionId,
  type SecurityMetricKey,
} from "@/data/security";
import type { DisplayMetric } from "@/lib/metrics/present";

type IconProps = { className?: string; "aria-hidden"?: boolean };
type Icon = ElementType<IconProps>;

/** Every Boxicon on this page uses the filled pack. */
function filled(
  BoxIcon: ComponentType<IconProps & { pack?: "basic" | "filled" }>,
): ComponentType<IconProps> {
  const Filled = (props: IconProps) => <BoxIcon pack="filled" {...props} />;
  Filled.displayName = `Filled(${BoxIcon.displayName ?? "Icon"})`;
  return Filled;
}

const ArrowDown = filled(ArrowDownOutline);
const ArrowRight = filled(ArrowRightOutline);
const ArrowUpRight = filled(ArrowUpRightOutline);
const BadgeCheck = filled(BadgeCheckOutline);
const BarChart = filled(BarChartOutline);
const BookOpen = filled(BookOpenOutline);
const Bug = filled(BugOutline);
const Building = filled(BuildingOutline);
const ChartTrend = filled(ChartTrendOutline);
const Checklist = filled(ChecklistOutline);
const CheckShield = filled(CheckShieldOutline);
const ClipboardCheck = filled(ClipboardCheckOutline);
const ClipboardDetail = filled(ClipboardDetailOutline);
const Code = filled(CodeOutline);
const FileCode = filled(FileCodeOutline);
const Group = filled(GroupOutline);
const Layers = filled(LayersOutline);
const LockKeyhole = filled(LockKeyholeOutline);
const Radar = filled(RadarOutline);
const ScanSearch = filled(ScanSearchOutline);
const Server = filled(ServerOutline);
const Sigma = filled(SigmaOutline);
const Siren = filled(SirenOutline);
const Spanner = filled(SpannerOutline);
const Sparkles = filled(SparklesOutline);

const PROGRAM_ICONS: Record<SectionId, Icon> = {
  programs: Layers,
  stride: BarChart,
  bedrock: Layers,
  detection: ScanSearch,
  sirn: Siren,
  network: Group,
  benefits: BadgeCheck,
};
const STRIDE_STEP_ICONS: Record<(typeof STRIDE_STEPS)[number], Icon> = {
  selfAssess: ClipboardDetail,
  verify: ClipboardCheck,
  baseline: ChartTrend,
  support: BadgeCheck,
};
const DETECTION_STEP_ICONS: Record<(typeof DETECTION_STEPS)[number], Icon> = {
  find: ScanSearch,
  disclose: LockKeyhole,
  fix: Spanner,
  verify: CheckShield,
};
const BEDROCK_ICONS: Record<(typeof BEDROCK_ITEMS)[number], Icon> = {
  guidance: Checklist,
  tools: Code,
  guides: BookOpen,
};
const INCIDENT_ICONS: Record<(typeof INCIDENT_TYPES)[number], Icon> = {
  smartContract: FileCode,
  infrastructure: Server,
  physical: Building,
};
const BENEFIT_ICONS: Record<(typeof BENEFITS)[number], Icon> = {
  formalVerification: Sigma,
  threatMonitoring: Radar,
  fuzzing: Bug,
  aiScanning: Sparkles,
};

const sectionSpacing = "py-16 md:py-24 xl:py-32";
const anchorOffset = "scroll-mt-24";
const muted = "text-nd-mid-em-text";
// Filled tiles in a tight grid, as on the homepage community section.
const tile = "rounded-xl bg-nd-border-light";
const tileGrid = "m-0 grid list-none gap-1 p-0";
const tileIcon = "block !size-6 text-nd-highlight-green md:!size-8";
// The homepage's lavender-to-green hairline.
const rule =
  "relative before:absolute before:left-0 before:top-0 before:h-full before:w-px before:bg-gradient-to-b before:from-[#D884F0] before:to-[#44EBA6]";
const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const textLink = `group inline-flex items-center gap-1.5 rounded-sm font-medium !text-white no-underline transition-colors hover:!text-nd-highlight-green motion-reduce:transition-none ${focusRing}`;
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
  const Arrow = external ? ArrowUpRight : ArrowRight;
  return (
    <a
      href={href}
      className={cn(textLink, className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      <Arrow aria-hidden className="!size-5 shrink-0 text-nd-highlight-green" />
    </a>
  );
}

/** A full-width link row: label on the left, arrow on the right. */
function LinkRows({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="m-0 w-full list-none border-t border-nd-border-light p-0">
      {links.map(({ href, label }) => (
        <li key={href} className="border-b border-nd-border-light">
          <TextLink
            href={href}
            className="nd-body-l flex min-h-14 w-full justify-between gap-4 py-3 focus-visible:outline-offset-0"
          >
            {label}
          </TextLink>
        </li>
      ))}
    </ul>
  );
}

function Pill({ Icon, children }: { Icon: Icon; children: ReactNode }) {
  return (
    <Badge
      LeftIcon={Icon}
      title={children}
      className="rounded-full pl-2.5 pr-1.5 [&>svg]:!size-4 [&>svg]:shrink-0 [&>svg]:text-nd-highlight-green"
    />
  );
}

function NewLabel({ children }: { children: ReactNode }) {
  return (
    <span className="nd-body-s font-medium text-nd-highlight-green">
      {children}
    </span>
  );
}

function SectionHeader({
  id,
  label,
  Icon,
  newLabel,
  title,
  body,
}: {
  id: string;
  label?: string;
  Icon?: Icon;
  newLabel?: string;
  title: ReactNode;
  body?: ReactNode;
}) {
  return (
    <header className="max-w-3xl">
      {label && Icon && (
        <div className="mb-5 flex items-center gap-3 md:mb-6">
          <Pill Icon={Icon}>{label}</Pill>
          {newLabel && <NewLabel>{newLabel}</NewLabel>}
        </div>
      )}
      <h2 id={id} className="nd-heading-l">
        {title}
      </h2>
      {body && <p className={`nd-body-xl !mt-5 md:!mt-6 ${muted}`}>{body}</p>}
    </header>
  );
}

type Stat = {
  value: ReactNode;
  label: string;
  source?: MetricSourceNoteProps;
};

/** Large light figures over quiet labels, each under a hairline. */
function Stats({
  items,
  plain,
  className,
}: {
  items: Stat[];
  /** Drop the hairline above each figure. */
  plain?: boolean;
  className?: string;
}) {
  const sources = items.flatMap(({ label, source }) =>
    source ? [{ label, source }] : [],
  );
  return (
    <div className={className}>
      <ul
        className={cn(
          "m-0 grid list-none grid-cols-2 gap-x-5 gap-y-10 p-0 md:gap-x-8 xl:gap-x-10",
          items.length === 3 ? "xl:grid-cols-3" : "xl:grid-cols-4",
        )}
      >
        {items.map((item) => (
          <li
            key={item.label}
            className={cn(
              !plain && "border-t border-nd-border-light pt-5 md:pt-7",
            )}
          >
            <p className="m-0 text-[40px] font-light leading-none tracking-[-0.04em] text-white md:text-[56px] xl:text-[72px]">
              {item.value}
            </p>
            <p className={`nd-body-m !mt-3 max-w-[26ch] md:!mt-5 ${muted}`}>
              {item.label}
            </p>
          </li>
        ))}
      </ul>
      {sources.length > 0 && (
        <MetricSourcesFootnote items={sources} className="mt-6" />
      )}
    </div>
  );
}

/** Ordered steps, each led by an icon. */
function Steps({
  title,
  items,
  row,
  className,
}: {
  title: string;
  items: { title: string; body: string; Icon: Icon }[];
  /** Lay the steps out side by side on wide screens. */
  row?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="nd-heading-s">{title}</h3>
      <ol
        className={cn(
          "m-0 mt-6 flex list-none flex-col p-0 md:mt-8",
          row && "xl:grid xl:grid-cols-4 xl:gap-x-10",
        )}
      >
        {items.map(({ title: stepTitle, body, Icon }) => (
          <li
            key={stepTitle}
            className={cn(
              "flex gap-4 border-t border-nd-border-light py-5 md:gap-6 md:py-6",
              row && "xl:flex-col xl:gap-8 xl:pb-0 xl:pt-7",
            )}
          >
            <Icon
              aria-hidden
              className="mt-0.5 block !size-6 shrink-0 text-nd-highlight-green"
            />
            <div>
              <p className="nd-body-l m-0 font-medium text-white">
                {stepTitle}
              </p>
              <p className={`nd-body-m !mt-1 ${muted}`}>{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

// three.js loads after the hero text, and only in the browser.
const AttackScene = dynamic(
  () =>
    import("@/components/security/attack-scene").then(
      (module) => module.AttackScene,
    ),
  { ssr: false },
);

function Note({ children }: { children: ReactNode }) {
  return <p className={`nd-body-xs m-0 max-w-3xl ${muted}`}>{children}</p>;
}

export function SecurityPage({
  metrics,
  figuresAsOf,
}: {
  metrics: Record<SecurityMetricKey, DisplayMetric>;
  /** The day the program figures describe (YYYY-MM-DD). */
  figuresAsOf: string;
}) {
  const t = useTranslations("security");
  const format = useFormatter();
  // Month and year the program figures describe, e.g. "November 2026".
  const date = format.dateTime(new Date(`${figuresAsOf}T00:00:00Z`), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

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
    value: metrics["security.sirn-minutes-to-acknowledge"].value,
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
        {/* Copy on the left; on wide screens the scene fills the right side. */}
        <div className="relative border-nd-border-light xl:border-b">
          <Container className="relative z-10 pb-10 pt-12 md:pb-14 md:pt-24 xl:pointer-events-none xl:pb-24 xl:pt-[120px]">
            <div className="xl:pointer-events-auto xl:w-[58%]">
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
              <div
                className={`${rule} !mt-10 max-w-2xl pl-5 md:!mt-14 md:pl-6`}
              >
                <p className="nd-body-l m-0 font-medium text-white">
                  {t("hero.open.title")}
                </p>
                <p className={`nd-body-m !mt-1 ${muted}`}>
                  {t("hero.open.body")}
                </p>
              </div>
            </div>
          </Container>
          {/* The wrapper holds the scene's size while its script loads: a band
              under the copy, or the right side of the hero on wide screens,
              fading out towards the copy. */}
          <div className="relative h-[200px] w-full overflow-hidden border-y border-nd-border-light md:h-[300px] xl:absolute xl:inset-y-0 xl:left-[60%] xl:right-0 xl:h-auto xl:w-auto xl:border-y-0 xl:[mask-image:linear-gradient(to_right,transparent,black_22%)]">
            <AttackScene className="h-full w-full cursor-crosshair" />
          </div>
        </div>
        <Container className="relative pb-12 md:pb-20">
          <Stats
            plain
            className="mt-10 md:mt-14 xl:mt-16"
            items={[
              stat("security.stride-defi-tvl-share", t("hero.stats.tvlShare")),
              stat("security.stride-top-11-assessed", t("hero.stats.top11")),
              acknowledge,
              fundsProtected,
            ]}
          />
        </Container>
      </section>

      <nav
        aria-label={t("nav.label")}
        className="border-b border-nd-border-light"
      >
        <Container className="flex items-center gap-4 py-3 md:gap-6 md:py-4">
          <p
            aria-hidden
            className="nd-body-s m-0 shrink-0 font-medium text-white max-md:hidden"
          >
            {t("nav.title")}
          </p>
          <ul className="-mx-1 m-0 flex list-none gap-1 overflow-x-auto p-1 md:flex-wrap">
            {SECTIONS.map((id) => (
              <li key={id} className="shrink-0">
                <Button
                  variant="secondary"
                  size="m"
                  to={`#${id}`}
                  showRightIcon
                  rightIcon={
                    <ArrowDown
                      aria-hidden
                      className="block !size-4 opacity-60"
                    />
                  }
                  className="max-md:!h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {t(`nav.${id}`)}
                </Button>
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
          <ol
            className={`${tileGrid} mt-10 md:mt-14 md:grid-cols-2 xl:grid-cols-4`}
          >
            {PROGRAMS.map(({ id, section }) => (
              <li key={id}>
                <a
                  href={`#${section}`}
                  className={`${tile} group flex h-full flex-col px-5 py-6 !text-inherit no-underline transition-colors hover:bg-nd-mid-em-text-alpha/20 motion-reduce:transition-none md:px-6 md:py-8 ${focusRing} focus-visible:outline-offset-2`}
                >
                  <div className="flex items-center gap-3">
                    <Pill Icon={PROGRAM_ICONS[section]}>
                      {t(`programs.items.${id}.step`)}
                    </Pill>
                    {id === "bedrock" && (
                      <NewLabel>{t("programs.new")}</NewLabel>
                    )}
                  </div>
                  <h3 className="nd-body-xl !mt-8 font-medium text-white md:!mt-12">
                    {t(`programs.items.${id}.title`)}
                  </h3>
                  <p className={`nd-body-m !mt-2 grow ${muted}`}>
                    {t(`programs.items.${id}.body`)}
                  </p>
                  <span className="nd-body-m !mt-8 inline-flex items-center gap-1.5 font-medium text-white group-hover:text-nd-highlight-green">
                    {t(`programs.items.${id}.link`)}
                    <ArrowRight
                      aria-hidden
                      className="!size-5 shrink-0 text-nd-highlight-green"
                    />
                  </span>
                </a>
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
              label={t("stride.eyebrow")}
              Icon={PROGRAM_ICONS.stride}
              title={t("stride.title")}
              body={t("stride.body")}
            />
            <div className={`${rule} pl-5 md:pl-6 xl:py-2`}>
              <h3 className="nd-body-xl m-0 font-medium text-white">
                {t("stride.open.title")}
              </h3>
              <p className={`nd-body-m !mt-2 ${muted}`}>
                {t("stride.open.body")}
              </p>
            </div>
          </div>

          <Stats
            className="mt-12 md:mt-20"
            items={[
              stat(
                "security.stride-assessments",
                t("stride.stats.assessments"),
              ),
              stat(
                "security.stride-organizations",
                t("stride.stats.organizations"),
              ),
              stat("security.stride-top-50-assessed", t("stride.stats.top50")),
              stat("security.stride-controls", t("stride.stats.controls")),
            ]}
          />

          <div className="mt-12 grid gap-10 md:mt-20 xl:grid-cols-2 xl:gap-16">
            <Steps
              title={t("stride.stepsTitle")}
              items={STRIDE_STEPS.map((id) => ({
                Icon: STRIDE_STEP_ICONS[id],
                title: t(`stride.steps.${id}.title`),
                body: t(`stride.steps.${id}.body`),
              }))}
            />
            <div
              className={`${tile} flex flex-col items-start self-start p-6 md:p-8`}
            >
              <Button
                variant="cta"
                size="l"
                showRightIcon
                to={LINKS.assessment}
                className={button}
              >
                {t("stride.cta")}
              </Button>
              <div className="mt-8 w-full md:mt-10">
                <LinkRows
                  links={[
                    { href: LINKS.framework, label: t("stride.framework") },
                    { href: LINKS.findings, label: t("stride.findings") },
                  ]}
                />
              </div>
              <p className={`nd-body-s !mt-6 ${muted}`}>
                {t("stride.disclaimer")}
              </p>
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
              label={t("bedrock.eyebrow")}
              Icon={PROGRAM_ICONS.bedrock}
              newLabel={t("programs.new")}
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
              variant="primary"
              size="l"
              to={LINKS.assessment}
              className={button}
            >
              {t("bedrock.cta")}
            </Button>
          </div>
          <ul className={`${tileGrid} content-start`}>
            {BEDROCK_ITEMS.map((id) => {
              const ItemIcon = BEDROCK_ICONS[id];
              return (
                <li
                  key={id}
                  className={`${tile} flex gap-4 px-5 py-6 md:gap-6 md:px-6 md:py-8`}
                >
                  <ItemIcon aria-hidden className={`${tileIcon} shrink-0`} />
                  <div>
                    <h3 className="nd-body-xl m-0 font-medium text-white">
                      {t(`bedrock.items.${id}.title`)}
                    </h3>
                    <p className={`nd-body-m !mt-1 ${muted}`}>
                      {t(`bedrock.items.${id}.body`)}
                    </p>
                  </div>
                </li>
              );
            })}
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
              label={t("detection.eyebrow")}
              Icon={PROGRAM_ICONS.detection}
              title={t("detection.title")}
              body={t("detection.body")}
            />
            <div className={`${rule} self-end pl-5 md:pl-8 xl:py-2`}>
              <p className="m-0 text-[56px] font-light leading-none tracking-[-0.04em] text-white md:text-[80px] xl:text-[96px]">
                {fundsProtected.value}
              </p>
              <p className="nd-body-xl !mt-3 font-medium text-white md:!mt-4">
                {fundsProtected.label}
              </p>
            </div>
          </div>

          <Stats
            className="mt-12 md:mt-20"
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

          <div className="mt-6">
            <Note>{t("detection.note", { date })}</Note>
          </div>

          <Steps
            row
            className="mt-12 md:mt-20"
            title={t("detection.stepsTitle")}
            items={DETECTION_STEPS.map((id) => ({
              Icon: DETECTION_STEP_ICONS[id],
              title: t(`detection.steps.${id}.title`),
              body: t(`detection.steps.${id}.body`),
            }))}
          />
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
            label={t("sirn.eyebrow")}
            Icon={PROGRAM_ICONS.sirn}
            title={t("sirn.title")}
            body={t("sirn.body")}
          />

          <Stats
            className="mt-12 md:mt-20"
            items={[
              acknowledge,
              stat("security.sirn-major-incidents", t("sirn.stats.incidents")),
              {
                value: t("sirn.stats.coverage.value"),
                label: t("sirn.stats.coverage.label"),
              },
            ]}
          />
          <div className="mt-6">
            <Note>{t("sirn.note", { date })}</Note>
          </div>

          <h3 className="nd-heading-s !mt-12 md:!mt-20">
            {t("sirn.typesTitle")}
          </h3>
          <ul className={`${tileGrid} mt-6 md:mt-8 md:grid-cols-3`}>
            {INCIDENT_TYPES.map((id) => {
              const ItemIcon = INCIDENT_ICONS[id];
              return (
                <li
                  key={id}
                  className={`${tile} flex items-start gap-4 px-5 py-6 md:flex-col md:gap-12 md:px-6 md:py-8`}
                >
                  <ItemIcon aria-hidden className={`${tileIcon} shrink-0`} />
                  <div>
                    <h4 className="nd-body-xl m-0 font-medium text-white">
                      {t(`sirn.types.${id}.title`)}
                    </h4>
                    <p className={`nd-body-m !mt-1 ${muted}`}>
                      {t(`sirn.types.${id}.body`)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div
            className={`${tile} mt-1 flex flex-col gap-8 p-6 md:p-8 xl:flex-row xl:items-center xl:justify-between xl:gap-12`}
          >
            <div className="max-w-2xl">
              <h3 className="nd-body-xl m-0 font-medium text-white">
                {t("sirn.prepare.title")}
              </h3>
              <p className={`nd-body-m !mt-2 ${muted}`}>
                {t("sirn.prepare.body")}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-3">
              <Button
                variant="primary"
                size="l"
                to={LINKS.sirnActivate}
                className={button}
              >
                {t("sirn.cta")}
              </Button>
              <TextLink href={LINKS.sirn} className="nd-body-m min-h-11">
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
              label={t("network.eyebrow")}
              Icon={PROGRAM_ICONS.network}
              title={t("network.title")}
              body={t("network.body")}
            />
            <Button
              variant="primary"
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
            label={t("benefits.eyebrow")}
            Icon={PROGRAM_ICONS.benefits}
            title={t("benefits.title")}
            body={t("benefits.body")}
          />
          <ul
            className={`${tileGrid} mt-10 md:mt-14 md:grid-cols-2 xl:grid-cols-4`}
          >
            {BENEFITS.map((id) => {
              const ItemIcon = BENEFIT_ICONS[id];
              return (
                <li
                  key={id}
                  className={`${tile} flex flex-col px-5 py-6 md:px-6 md:py-8`}
                >
                  <ItemIcon aria-hidden className={tileIcon} />
                  <h3 className="nd-body-xl !mt-8 font-medium text-white md:!mt-12">
                    {t(`benefits.items.${id}.title`)}
                  </h3>
                  <p className={`nd-body-m !mt-2 grow ${muted}`}>
                    {t(`benefits.items.${id}.body`)}
                  </p>
                  <p className="nd-body-m !mt-8 border-t border-nd-border-light pt-4 font-medium text-white">
                    <span
                      className={`nd-body-s mb-1 block font-normal ${muted}`}
                    >
                      {t("benefits.eligibility")}
                    </span>
                    {t(`benefits.items.${id}.eligibility`)}
                  </p>
                </li>
              );
            })}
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
            className="nd-body-s m-0 font-medium text-white"
          >
            {t("sources.title")}
          </h2>
          <ul className="m-0 mt-5 flex max-w-4xl list-none flex-col gap-3 p-0">
            {SOURCE_NOTES.map((id) => (
              <li key={id} className={`nd-body-xs ${muted}`}>
                {t.rich(`sources.items.${id}`, {
                  date,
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
