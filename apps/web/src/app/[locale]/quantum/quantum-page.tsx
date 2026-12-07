import { ArrowDown } from "@boxicons/react/ArrowDown";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { Button } from "@/app/components/ui/button";
import { Container } from "@/component-library/container";
import {
  QUANTUM_AUDIENCE_GUIDANCE,
  QUANTUM_SOURCES,
  QUANTUM_SPOTLIGHT,
  toIsoDate,
} from "@/data/quantum";
import { QuantumDashboard } from "./quantum-dashboard";
import { QuantumDirectory } from "./quantum-directory";
import { QuantumLearn, QuantumUpdates } from "./quantum-learn";
import {
  SectionHeader,
  SourceLinks,
  Status,
  focusRingClass,
  sectionClass,
} from "./quantum-shared";
import { QuantumToday } from "./quantum-today";

const SECTIONS = [
  { href: "#today", label: "What to do today" },
  { href: "#milestones", label: "Roadmap" },
  { href: "#coverage", label: "Coverage" },
  { href: "#directory", label: "Ecosystem" },
  { href: "#updates", label: "Updates" },
  { href: "#faq", label: "FAQ" },
];

const holders = QUANTUM_AUDIENCE_GUIDANCE.find(
  (guidance) => guidance.audience === "holders",
)!;

function Hero() {
  return (
    <section>
      <Container className="flex flex-col gap-12 pb-16 pt-20 md:gap-16 md:pb-20 md:pt-32">
        <div className="flex max-w-[880px] flex-col gap-6">
          <h1 className="nd-heading-2xl">Quantum Solana</h1>
          <p className="nd-body-xl max-w-[640px] text-nd-mid-em-text">
            Core developers are upgrading Solana’s cryptography to protect
            assets and consensus against future quantum threats.
          </p>
        </div>

        <div className="flex flex-col gap-6 border-t border-nd-border-light pt-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[640px] flex-col gap-2">
            <p className="nd-heading-s text-white">
              <Status tone="confirmed">{holders.actionToday.text}</Status>
            </p>
            <SourceLinks ids={holders.actionToday.sourceIds} />
          </div>
          <div className="flex flex-wrap gap-3">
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
                Read the announcement
              </a>
            </Button>
          </div>
        </div>

        <nav aria-label="On this page">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {SECTIONS.map((section) => (
              <li key={section.href}>
                <a
                  href={section.href}
                  className={`text-nd-mid-em-text transition-colors hover:text-white ${focusRingClass}`}
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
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
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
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
        <div className="flex flex-col gap-6 lg:pt-2">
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
    <main className="overflow-x-clip bg-nd-bg text-nd-high-em-text">
      <Hero />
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
            title="Post-quantum work across the ecosystem"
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
