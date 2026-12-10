"use client";

import { memo, useEffect, useRef, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link as LocaleLink } from "@workspace/i18n/routing";
import { ArrowDown } from "@boxicons/react/ArrowDown";
import { ArrowRight } from "@boxicons/react/ArrowRight";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { Check } from "@boxicons/react/Check";
import { Button as SharedButton } from "@workspace/ui/button";
import { Link as ChromeLink } from "@solana-com/ui-chrome/link";
import { Button } from "@/app/components/ui/button";
import { Container } from "@/component-library/container";
import { SafeUnicornScene } from "@/components/shared/SafeUnicornScene";

const STEP_DURATION_MS = 3200;
const SOURCE_URL =
  "https://github.com/solana-foundation/solana-enterprise-training/tree/main/module-5-rwas-on-solana/examples/anchor-mmf";

const eyebrowClass =
  "font-brand-mono text-xs uppercase tracking-[0.2em] text-nd-mid-em-text";
const textLinkClass =
  "inline-flex items-center gap-2 font-brand-mono text-xs uppercase tracking-[0.1em] text-white transition-colors hover:text-nd-highlight-green focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

// The walkthrough mirrors the six steps of the live demo, with the same
// amounts. Index 0 is the state before the fund is launched.
const STEP_KEYS = [
  "launch",
  "onboard",
  "subscribe",
  "transfer",
  "enforce",
  "pause",
] as const;
type PartyKey = "issuer" | "checker" | "investorA" | "investorB";
// The program error that refuses the attempt to break each step's rule.
// Launching has no rule to break.
const STEP_ERRORS = [
  null,
  "GateRejected",
  "AccountFrozen",
  "RateLimitExceeded",
  "TimelockNotReady",
  "MintPaused",
];
const STEP_ACTORS: PartyKey[][] = [
  ["issuer"],
  ["issuer", "investorA", "investorB"],
  ["issuer", "investorA"],
  ["investorA", "investorB"],
  ["issuer", "checker"],
  ["issuer"],
];
const HOLDINGS = [
  { a: 0, b: 0, treasury: 0 },
  { a: 0, b: 0, treasury: 0 },
  { a: 0, b: 0, treasury: 0 },
  { a: 200, b: 0, treasury: 0 },
  { a: 140, b: 60, treasury: 0 },
  { a: 20, b: 60, treasury: 120 },
  { a: 20, b: 60, treasury: 120 },
];
// Sent by Investor A in the current one-hour window. The 24-hour timelock
// in step 5 outlasts the window, so the count is back to zero by then.
const CAP = 100;
const CAP_USED = [0, 0, 0, 0, 60, 0, 0];

const PARTIES: Array<{ key: PartyKey; dot: string; active: string }> = [
  {
    key: "issuer",
    dot: "bg-nd-highlight-lavendar",
    active: "border-nd-highlight-lavendar bg-nd-highlight-lavendar/[0.08]",
  },
  {
    key: "checker",
    dot: "bg-nd-highlight-orange",
    active: "border-nd-highlight-orange bg-nd-highlight-orange/[0.08]",
  },
  {
    key: "investorA",
    dot: "bg-nd-highlight-blue",
    active: "border-nd-highlight-blue bg-nd-highlight-blue/[0.08]",
  },
  {
    key: "investorB",
    dot: "bg-nd-highlight-green",
    active: "border-nd-highlight-green bg-nd-highlight-green/[0.08]",
  },
];

const HeroScene = memo(function HeroScene() {
  return (
    <SafeUnicornScene
      projectId="tokenized-fund-hero"
      className="!absolute inset-0 z-0 !h-full !w-full opacity-[0.82] motion-reduce:hidden"
      jsonFilePath="/src/img/solutions/icm/hero-bg.json"
      width="100%"
      height="100%"
      scale={1}
      fps={30}
      lazyLoad
      production
      fallback={null}
      onError={(error) => console.error("UnicornScene error:", error)}
    />
  );
});

/** A light "ticket" card: one headline number and a segmented bar. */
function Ticket({
  label,
  title,
  subtitle,
  status,
  done,
  value,
  unit,
  segments,
  legend,
  foot,
}: {
  label: string;
  title: string;
  subtitle: string;
  status: string;
  done?: boolean;
  value: string;
  unit: string;
  /** One colour class per filled slot, out of 24. */
  segments: string[];
  legend: string[];
  foot: string;
}) {
  return (
    <section
      aria-label={label}
      className="rounded-2xl bg-white/[0.92] px-4 py-4 text-black sm:px-6 sm:py-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-[15px] font-normal tracking-[-0.02em]">
          {title}
          <span className="ml-2 text-black/50">/ {subtitle}</span>
        </h3>
        <span className="flex items-center gap-1 text-[11px] text-black/65">
          {done && <Check className="!size-3.5" aria-hidden="true" />}
          {status}
        </span>
      </div>
      <div className="mt-3 grid items-center gap-x-6 gap-y-4 sm:grid-cols-2">
        <div className="flex items-baseline gap-2.5 whitespace-nowrap">
          <span className="text-[42px] leading-none tracking-[-0.065em] tabular-nums sm:text-[50px]">
            {value}
          </span>
          <span className="text-[15px] tracking-[-0.03em]">{unit}</span>
        </div>
        <div>
          <div className="flex h-9 gap-1 sm:h-10" aria-hidden="true">
            {Array.from({ length: 24 }, (_, index) => (
              <span
                key={index}
                className={`h-full min-w-0 flex-1 rounded-full transition-colors duration-500 motion-reduce:transition-none ${segments[index] ?? "bg-black/[0.13]"}`}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between gap-2 font-brand-mono text-[10px] text-black/60">
            {legend.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </div>
      <p className="m-0 mt-4 border-t border-black/[0.12] pt-3 text-[11px] text-black/55">
        {foot}
      </p>
    </section>
  );
}

const fill = (parts: Array<[amount: number, color: string]>, total: number) =>
  parts.flatMap(([amount, color]) =>
    Array.from(
      { length: total > 0 ? Math.round((amount / total) * 24) : 0 },
      () => color,
    ),
  );

export function TokenizedFundPage() {
  const t = useTranslations("tokenizedFund");
  const format = useFormatter();
  const steps = STEP_KEYS.map((key, index) => ({
    title: t(`virtual.steps.${key}.title`),
    detail: t(`virtual.steps.${key}.detail`),
    rule: STEP_ERRORS[index],
  }));
  const [stage, setStage] = useState(0);
  const [run, setRun] = useState(0);
  const last = steps.length;
  const isPlaying = run > 0 && stage < last;
  const walkthroughRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (run === 0) return;
    setStage(1);
    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      const next = Math.min(
        last,
        Math.floor((performance.now() - startedAt) / STEP_DURATION_MS) + 1,
      );
      setStage(next);
      if (next === last) window.clearInterval(timer);
    }, 100);
    return () => window.clearInterval(timer);
  }, [run, last]);

  const play = () => {
    setStage(0);
    setRun((value) => value + 1);
  };
  const selectStage = (next: number) => {
    setRun(0);
    setStage(next);
  };
  const playFromHero = () => {
    walkthroughRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    play();
  };

  const holdings = HOLDINGS[stage];
  const supply = holdings.a + holdings.b + holdings.treasury;
  const capUsed = CAP_USED[stage];
  const paused = stage === last;
  const actors = stage > 0 ? STEP_ACTORS[stage - 1] : [];
  const amount = (value: number) => format.number(value);
  const current = stage > 0 ? steps[stage - 1] : null;

  return (
    <main className="overflow-hidden bg-nd-bg text-nd-high-em-text">
      <section className="relative border-b border-nd-border-light bg-nd-inverse">
        <HeroScene />
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,#000_0%,rgba(0,0,0,0.82)_72%,transparent),linear-gradient(0deg,rgba(0,0,0,0.55),transparent_55%)] sm:bg-[linear-gradient(90deg,#000_0%,rgba(0,0,0,0.88)_38%,transparent_76%),linear-gradient(0deg,rgba(0,0,0,0.55),transparent_55%)]"
          aria-hidden="true"
        />
        <Container className="relative z-10 flex min-h-[680px] flex-col justify-center py-20 md:min-h-[760px] md:py-28 xl:min-h-[820px]">
          <p className="mb-6 font-brand-mono text-xs uppercase tracking-[0.2em] text-nd-mid-em-text">
            {t("hero.eyebrow")}
          </p>
          <h1 className="nd-heading-2xl max-w-[1100px]">
            {t("hero.title")}
            <br />
            <span className="font-light text-nd-mid-em-text">
              {t("hero.titleAccent")}
            </span>
          </h1>
          <p className="nd-body-xl mt-6 max-w-[620px] font-medium text-nd-mid-em-text md:mt-8">
            {t("hero.description")}
          </p>
          <div className="mt-10 flex flex-wrap gap-3 md:mt-[52px]">
            <Button
              onClick={playFromHero}
              className="h-12 rounded-full bg-nd-cta px-5 text-nd-inverse hover:bg-nd-primary/90"
              size="lg"
            >
              {t("hero.play")}
              <span className="-mr-3 inline-flex size-8 items-center justify-center rounded-full bg-nd-inverse text-nd-cta">
                <ArrowDown className="!size-4" aria-hidden="true" />
              </span>
            </Button>
            <Button
              asChild
              className="h-12 rounded-full border border-nd-border-prominent bg-transparent px-5 text-white hover:bg-nd-border-light"
              size="lg"
            >
              <LocaleLink href="/tokenized-fund/demo">
                {t("hero.runDemo")}
              </LocaleLink>
            </Button>
          </div>
        </Container>
      </section>

      <section className="border-b border-nd-border-light py-16 md:py-24 xl:py-32">
        <Container>
          <div className="grid gap-10 xl:grid-cols-[0.72fr_1.28fr] xl:items-end">
            <div>
              <p className={eyebrowClass}>{t("virtual.eyebrow")}</p>
              <h2 className="nd-heading-l mt-5 max-w-[570px]">
                {t("virtual.title")}
              </h2>
              <p className="nd-body-l mt-5 max-w-[500px] text-nd-mid-em-text">
                {t("virtual.description")}
              </p>
            </div>

            <div
              ref={walkthroughRef}
              role="region"
              aria-label={t("virtual.eyebrow")}
              className="min-w-0 overflow-hidden rounded-2xl border border-nd-border-light bg-white/[0.025] font-brand"
            >
              <div className="flex items-center justify-between gap-4 border-b border-nd-border-light px-4 py-4 sm:px-5">
                <span className="font-brand-mono text-[10px] uppercase tracking-[0.12em] text-nd-mid-em-text">
                  {t("virtual.fundLabel")}
                </span>
                <span
                  role="status"
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${isPlaying ? "bg-nd-highlight-green/[0.12] text-nd-highlight-green" : stage === last ? "text-nd-highlight-green" : "text-nd-mid-em-text"}`}
                >
                  <span
                    className={`size-2 rounded-full ${isPlaying ? "animate-pulse bg-nd-highlight-green motion-reduce:animate-none" : stage === last ? "bg-nd-highlight-green" : "bg-nd-mid-em-text"}`}
                    aria-hidden="true"
                  />
                  {t("virtual.statusLabel", {
                    status: isPlaying
                      ? t("virtual.inProgress")
                      : stage === last
                        ? t("virtual.complete")
                        : t("virtual.ready"),
                  })}
                </span>
              </div>

              <div className="space-y-3 p-3 sm:p-4">
                <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 pb-1 sm:grid-cols-4">
                  {PARTIES.map((party) => (
                    <li
                      key={party.key}
                      className={`min-w-0 rounded-xl border px-3 py-3 transition-colors motion-reduce:transition-none ${actors.includes(party.key) ? party.active : "border-nd-border-light bg-white/[0.025]"}`}
                    >
                      <span className="flex items-center gap-1.5 text-xs">
                        <span
                          className={`size-1.5 shrink-0 rounded-full ${party.dot}`}
                          aria-hidden="true"
                        />
                        {t(`virtual.parties.${party.key}.name`)}
                      </span>
                      <span className="mt-1.5 block text-[10px] text-nd-mid-em-text">
                        {t(`virtual.parties.${party.key}.action`)}
                      </span>
                    </li>
                  ))}
                </ul>

                <Ticket
                  label={t("virtual.shares.label")}
                  title={t("virtual.shares.title")}
                  subtitle={t("virtual.shares.subtitle")}
                  status={
                    paused
                      ? t("virtual.shares.paused")
                      : supply > 0
                        ? t("virtual.shares.live")
                        : stage > 0
                          ? t("virtual.shares.launched")
                          : t("virtual.shares.notLaunched")
                  }
                  value={amount(supply)}
                  unit="MMF"
                  segments={fill(
                    [
                      [holdings.a, "bg-nd-highlight-blue"],
                      [holdings.b, "bg-nd-highlight-green"],
                      [holdings.treasury, "bg-nd-highlight-lavendar"],
                    ],
                    supply,
                  )}
                  legend={[
                    `A ${amount(holdings.a)}`,
                    `B ${amount(holdings.b)}`,
                    t("virtual.shares.treasury", {
                      amount: amount(holdings.treasury),
                    }),
                  ]}
                  foot={t("virtual.shares.foot")}
                />
                <Ticket
                  label={t("virtual.cap.label")}
                  title={t("virtual.cap.title")}
                  subtitle={t("virtual.parties.investorA.name")}
                  status={
                    stage >= 5
                      ? t("virtual.cap.reset")
                      : stage === 4
                        ? t("virtual.cap.refused")
                        : t("virtual.cap.none")
                  }
                  done={stage === 4}
                  value={amount(capUsed)}
                  unit={`/ ${amount(CAP)} MMF`}
                  segments={fill([[capUsed, "bg-nd-highlight-blue"]], CAP)}
                  legend={[t("virtual.cap.sent"), t("virtual.cap.window")]}
                  foot={t("virtual.cap.foot")}
                />
              </div>

              <div
                className={`border-t px-4 py-4 sm:px-5 ${stage === last ? "border-nd-highlight-green/30 bg-nd-highlight-green/[0.06]" : "border-nd-border-light"}`}
              >
                <div
                  role="group"
                  aria-label={t("virtual.chooseStep")}
                  className="mb-4 flex gap-1.5"
                >
                  {steps.map((step, index) => (
                    <button
                      type="button"
                      key={step.title}
                      onClick={() => selectStage(index + 1)}
                      aria-label={t("virtual.stepLabel", {
                        step: index + 1,
                        total: last,
                        title: step.title,
                      })}
                      aria-current={stage === index + 1 ? "step" : undefined}
                      className="group h-5 flex-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nd-highlight-green"
                    >
                      <span
                        className={`block h-1 rounded-full transition-colors duration-500 motion-reduce:transition-none ${stage > index ? "bg-nd-highlight-green" : "bg-white/15 group-hover:bg-white/35"}`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div
                    className="flex min-w-0 flex-1 items-start gap-3"
                    aria-live="polite"
                  >
                    <span
                      className={`pt-0.5 font-brand-mono text-[11px] tabular-nums whitespace-nowrap ${stage === last ? "text-nd-highlight-green" : "text-nd-mid-em-text"}`}
                    >
                      {t("virtual.stepCounter", {
                        current: format.number(Math.max(stage, 1), {
                          minimumIntegerDigits: 2,
                        }),
                        total: format.number(last, {
                          minimumIntegerDigits: 2,
                        }),
                      })}
                    </span>
                    <div className="min-w-0">
                      <strong className="block text-sm font-normal tracking-[-0.02em]">
                        {current ? current.title : t("virtual.readyTitle")}
                      </strong>
                      <p className="mb-0 mt-1 text-xs leading-relaxed text-nd-mid-em-text">
                        {current
                          ? current.detail
                          : t("virtual.readyDescription")}
                      </p>
                      {current?.rule && (
                        <p className="mb-0 mt-2 flex items-center gap-1.5 font-brand-mono text-[10px] text-nd-highlight-green">
                          <Check className="!size-3" aria-hidden="true" />
                          {t("virtual.refused", { error: current.rule })}
                        </p>
                      )}
                    </div>
                  </div>
                  <SharedButton
                    type="button"
                    size="lg"
                    onClick={play}
                    disabled={isPlaying}
                    className="h-11 shrink-0 rounded-full !bg-white pl-5 pr-2 !text-black shadow-none hover:!bg-nd-highlight-green hover:!text-black focus-visible:border-nd-highlight-green focus-visible:ring-nd-highlight-green/40 max-sm:w-full"
                  >
                    {isPlaying
                      ? t("virtual.inProgress")
                      : stage === 0
                        ? t("virtual.start")
                        : t("virtual.replay")}
                    <span className="ml-3 grid size-7 place-items-center rounded-full bg-black text-white">
                      {isPlaying ? (
                        <span
                          className="size-3.5 animate-spin rounded-full border border-white/30 border-t-white motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowRight className="!size-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </SharedButton>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-nd-border-light pt-6 sm:flex-row sm:items-center sm:justify-between xl:col-span-2 xl:mt-2">
              <p className="font-brand-mono text-xs uppercase tracking-[0.12em] text-nd-mid-em-text">
                {t("virtual.next")}
              </p>
              <SharedButton
                asChild
                size="lg"
                className="h-12 rounded-full bg-nd-cta px-5 text-nd-inverse shadow-none hover:bg-nd-primary/90 focus-visible:border-nd-cta focus-visible:ring-nd-cta/40"
              >
                <LocaleLink href="/tokenized-fund/demo">
                  {t("virtual.openDemo")}
                  <ArrowRight className="!size-4" aria-hidden="true" />
                </LocaleLink>
              </SharedButton>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-nd-border-light py-16 md:py-24 xl:py-32">
        <Container>
          <p className={eyebrowClass}>{t("howItWorks.eyebrow")}</p>
          <div className="mt-8 divide-y divide-nd-border-light border-y border-nd-border-light">
            {(["token", "onboarding", "compliance"] as const).map(
              (key, index) => (
                <div
                  className="grid gap-3 py-7 md:grid-cols-[80px_0.8fr_1.2fr] md:items-baseline md:gap-8 md:py-9"
                  key={key}
                >
                  <span className="font-brand-mono text-xs text-nd-mid-em-text">
                    {format.number(index + 1, { minimumIntegerDigits: 2 })}
                  </span>
                  <h3 className="nd-heading-s">
                    {t(`howItWorks.${key}.title`)}
                  </h3>
                  <p className="nd-body-m max-w-[590px] text-nd-mid-em-text">
                    {t(`howItWorks.${key}.description`)}
                  </p>
                </div>
              ),
            )}
          </div>
        </Container>
      </section>

      <section className="border-b border-nd-border-light py-16 md:py-24 xl:py-32">
        <Container>
          <div className="grid gap-10 md:grid-cols-[0.7fr_1.3fr] md:items-center">
            <div>
              <p className={eyebrowClass}>{t("developers.eyebrow")}</p>
              <h2 className="nd-heading-l mt-5 max-w-[610px]">
                {t("developers.title")}
              </h2>
            </div>
            <div className="border border-nd-border-prominent bg-white/[0.03] p-6 md:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-nd-border-light pb-4 font-brand-mono text-[10px] uppercase tracking-[0.12em] text-nd-mid-em-text">
                <span>{t("developers.guideLabel")}</span>
                <span>{t("developers.openSource")}</span>
              </div>
              <p className="nd-body-l mt-5 max-w-[650px] text-nd-mid-em-text">
                {t("developers.description")}
              </p>
              <div className="mt-7 flex flex-wrap gap-x-8 gap-y-4">
                <ChromeLink
                  href="/developers/docs/tokenization/tokenized-funds"
                  hrefLang="en"
                  className={textLinkClass}
                >
                  {t("developers.cta")}
                  <ArrowUpRight className="!size-4" aria-hidden="true" />
                </ChromeLink>
                <a
                  href={SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={textLinkClass}
                >
                  {t("developers.github")}
                  <ArrowUpRight className="!size-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-24 xl:py-32">
        <Container>
          <div className="grid gap-10 md:grid-cols-[1.25fr_0.75fr] md:items-end">
            <div>
              <p className={eyebrowClass}>{t("cta.eyebrow")}</p>
              <h2 className="nd-heading-l mt-5 max-w-[850px]">
                {t("cta.title")}
              </h2>
            </div>
            <div className="flex flex-col gap-3 md:items-start">
              <Button
                asChild
                className="h-12 rounded-full bg-nd-cta px-5 text-nd-inverse hover:bg-nd-primary/90"
                size="lg"
              >
                <LocaleLink href="/tokenized-fund/demo">
                  {t("cta.runDemo")}
                  <ArrowRight className="ml-2 !size-4" aria-hidden="true" />
                </LocaleLink>
              </Button>
              <LocaleLink
                href="/solutions/real-world-assets"
                className="inline-flex items-center gap-2 px-5 py-2 text-sm text-nd-mid-em-text transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {t("cta.rwa")}
                <ArrowUpRight className="!size-4" aria-hidden="true" />
              </LocaleLink>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
