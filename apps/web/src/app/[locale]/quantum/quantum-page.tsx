import { ArrowDown } from "@boxicons/react/ArrowDown";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { Button } from "@/app/components/ui/button";
import { Container } from "@/component-library/container";
import {
  ASSET_SECURITY_TARGET,
  CONSENSUS_TARGET,
  CURRENT_SAFETY_STATEMENT,
  QUANTUM_SOURCES,
  QUANTUM_SPOTLIGHT,
  toIsoDate,
} from "@/data/quantum";
import { QuantumDashboard } from "./quantum-dashboard";
import { QuantumDirectory } from "./quantum-directory";
import { QuantumLearn, QuantumUpdates } from "./quantum-learn";
import { SectionHeader, focusRingClass, sectionClass } from "./quantum-shared";
import { QuantumToday } from "./quantum-today";

const SECTIONS = [
  { href: "#today", label: "What to do today" },
  { href: "#milestones", label: "Countdown and progress" },
  { href: "#coverage", label: "Coverage" },
  { href: "#directory", label: "Ecosystem readiness" },
  { href: "#updates", label: "Latest work" },
  { href: "#faq", label: "Learn and take part" },
];

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-nd-border-light bg-nd-inverse">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_90%_0%,rgba(202,159,245,0.22),transparent_60%),radial-gradient(ellipse_60%_50%_at_0%_100%,rgba(85,233,171,0.12),transparent_60%)]"
      />
      <Container className="relative grid gap-10 pb-12 pt-12 md:gap-16 md:pb-20 md:pt-24 xl:min-h-[640px] xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:items-center xl:gap-8 xl:py-[120px]">
        <div className="relative z-10 max-w-4xl">
          <h1 className="nd-heading-2xl">Solana is going post-quantum</h1>
          <p className="nd-body-xl !mt-5 max-w-2xl text-nd-mid-em-text md:!mt-6">
            {CURRENT_SAFETY_STATEMENT} Core developers are building for a
            post-quantum future, targeting post-quantum asset security on
            mainnet by {ASSET_SECURITY_TARGET.label}, and post-quantum consensus
            by the {CONSENSUS_TARGET.label.toLowerCase()}.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 md:mt-[52px]">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-nd-cta px-5 text-nd-inverse hover:bg-nd-primary/90"
            >
              <a href="#today">
                What to do today
                <ArrowDown className="!size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="secondary-outline"
              className="h-12 rounded-full px-5 text-white"
            >
              <a href={QUANTUM_SOURCES.foundationPostQuantum.url}>
                Read Solana’s post-quantum plan
              </a>
            </Button>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-full [mask-image:radial-gradient(circle,black_52%,transparent_73%)] md:max-w-[400px] xl:max-w-[480px]"
        >
          <div className="absolute inset-[8%] rounded-full border border-nd-highlight-lavendar/40 shadow-[0_0_90px_rgba(202,159,245,0.18)]" />
          <div className="absolute inset-[19%] rounded-full border border-nd-highlight-green/50" />
          <div className="absolute inset-[30%] rounded-full border border-nd-highlight-lavendar/60" />
          <div className="absolute inset-[40%] rounded-full bg-[radial-gradient(circle,rgba(202,159,245,0.7),rgba(85,233,171,0.3)_35%,transparent_70%)] blur-lg" />
          <div className="absolute inset-x-0 top-1/2 h-px -rotate-[28deg] bg-gradient-to-r from-transparent via-nd-highlight-green/70 to-transparent" />
          <div className="absolute inset-y-0 left-1/2 w-px rotate-[28deg] bg-gradient-to-b from-transparent via-nd-highlight-lavendar/70 to-transparent" />
        </div>
      </Container>
    </section>
  );
}

function PageNav() {
  return (
    <nav aria-label="On this page" className="border-b border-nd-border-light">
      <Container className="flex items-center py-3 md:py-4">
        <ul className="-mx-1 m-0 flex list-none gap-1 overflow-x-auto p-1 md:flex-wrap">
          {SECTIONS.map((section) => (
            <li key={section.href} className="shrink-0">
              <a
                href={section.href}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-nd-border-light px-4 py-2 text-sm font-medium text-white transition-colors hover:border-nd-border-hovered hover:bg-nd-border-light ${focusRingClass}`}
              >
                {section.label}
                <ArrowDown
                  pack="filled"
                  className="!size-4 text-nd-highlight-green"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
}

function EcosystemSpotlight() {
  const spotlight = QUANTUM_SPOTLIGHT;
  return (
    <section
      id="qday"
      aria-labelledby="qday-title"
      className={`${sectionClass} border-t border-nd-border-light`}
    >
      <Container className="grid gap-10 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-16">
        <div className="flex flex-col gap-6">
          <h2 id="qday-title" className="nd-heading-l">
            {spotlight.title}
          </h2>
          <p className="nd-body-l max-w-[640px] text-nd-mid-em-text">
            {spotlight.description}
          </p>
          <Button
            asChild
            size="lg"
            className="h-12 self-start rounded-full bg-nd-cta px-5 text-nd-inverse hover:bg-nd-primary/90"
          >
            <a href={spotlight.cta.url} target="_blank" rel="noreferrer">
              {spotlight.cta.label}
              <ArrowUpRight className="!size-4" aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
        </div>
        <div className="rounded-xl bg-nd-border-light p-6 md:p-8">
          <ul className="flex flex-col">
            {spotlight.points.map((point) => (
              <li
                key={point}
                className="border-t border-nd-border-light py-4 leading-relaxed text-white"
              >
                {point}
              </li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed text-nd-mid-em-text">
            {spotlight.caveat} Never paste a seed phrase or private key into any
            site.
          </p>
        </div>
      </Container>
    </section>
  );
}

export function QuantumPage({
  now,
  logos,
}: {
  now: Date;
  logos: Readonly<Record<string, string>>;
}) {
  return (
    <main className="overflow-x-clip bg-nd-bg font-brand text-nd-high-em-text">
      <Hero />
      <PageNav />
      <QuantumToday />
      <QuantumDashboard now={now} />
      <section
        id="directory"
        aria-labelledby="directory-title"
        className={`${sectionClass} border-t border-nd-border-light`}
      >
        <Container className="flex flex-col gap-10">
          <SectionHeader
            id="directory-title"
            title="Ecosystem post-quantum readiness"
          >
            <p>
              Each capability has its own status. “Team-reported” means nobody
              has separately checked the deployment. Neither label is an audit
              or an endorsement.
            </p>
          </SectionHeader>
          <QuantumDirectory logos={logos} today={toIsoDate(now)} />
        </Container>
      </section>
      <EcosystemSpotlight />
      <QuantumUpdates />
      <QuantumLearn />
    </main>
  );
}
