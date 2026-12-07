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
import {
  SectionHeader,
  SourceLinks,
  cardClass,
  eyebrowClass,
  focusRingClass,
  sectionClass,
} from "./quantum-shared";
import { QuantumToday } from "./quantum-today";

const SECTIONS = [
  { href: "#today", label: "What to do today" },
  { href: "#milestones", label: "Milestones" },
  { href: "#directory", label: "Ecosystem" },
  { href: "#updates", label: "Updates" },
  { href: "#faq", label: "FAQ" },
  { href: "#resources", label: "Resources" },
];

function Hero() {
  return (
    <section className="border-b border-nd-border-light">
      <Container className="flex flex-col gap-8 py-20 md:py-28">
        <p className={eyebrowClass}>Post-quantum readiness</p>
        <h1 className="nd-heading-2xl max-w-[900px]">Quantum Solana</h1>
        <div className="flex max-w-[760px] flex-col gap-4">
          <p className="nd-body-xl font-medium text-white">
            Core developers are upgrading Solana’s cryptography to protect
            assets and consensus against future quantum threats.
          </p>
          <p className="nd-body-l text-nd-mid-em-text">
            {CURRENT_SAFETY_STATEMENT} The target for post-quantum asset
            security on mainnet is {ASSET_SECURITY_TARGET.label}; post-quantum
            consensus is targeted for the {CONSENSUS_TARGET.label.toLowerCase()}
            .
          </p>
          <SourceLinks ids={["foundationPostQuantum", "anzaPostQuantumPath"]} />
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
        <nav aria-label="On this page" className="pt-4">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {SECTIONS.map((section) => (
              <li key={section.href}>
                <a
                  href={section.href}
                  className={`font-brand-mono text-xs uppercase tracking-[0.1em] text-nd-mid-em-text transition-colors hover:text-white ${focusRingClass}`}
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
    <section id="qday" aria-labelledby="qday-title" className={sectionClass}>
      <Container>
        <div
          className={`${cardClass} grid gap-8 border-nd-highlight-blue/40 p-6 md:p-10 xl:grid-cols-[1.2fr_1fr] xl:gap-12`}
        >
          <div className="flex flex-col gap-5">
            <p className={eyebrowClass}>{spotlight.eyebrow}</p>
            <h2 id="qday-title" className="nd-heading-l">
              {spotlight.title}
            </h2>
            <p className="nd-body-l text-nd-mid-em-text">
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
          <div className="flex flex-col gap-5">
            <ul className="flex flex-col gap-3">
              {spotlight.points.map((point) => (
                <li
                  key={point}
                  className="border-t border-nd-border-light pt-3 text-nd-high-em-text"
                >
                  {point}
                </li>
              ))}
            </ul>
            <p className="text-sm leading-relaxed text-nd-mid-em-text">
              {spotlight.caveat} Never paste a seed phrase or private key into
              any site.
            </p>
            <SourceLinks ids={[spotlight.sourceId]} />
          </div>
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
        className={sectionClass}
      >
        <Container className="flex flex-col gap-10">
          <SectionHeader
            id="directory-title"
            eyebrow="Ecosystem"
            title="Post-quantum work across the ecosystem"
          >
            <p>
              Each capability carries its own status. “Team-reported” means the
              claim comes from the team or an announcement, without a separate
              check of the deployment. Neither label is a security audit or an
              endorsement.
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
