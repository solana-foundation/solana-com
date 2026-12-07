import { AlertShield } from "@boxicons/react/AlertShield";
import { ArrowRight } from "@boxicons/react/ArrowRight";
import {
  QUANTUM_AUDIENCE_GUIDANCE,
  QUANTUM_UPDATE_CHANNELS,
  type AudienceGuidance,
  type QuantumSourceId,
} from "@/data/quantum";
import { Container } from "@/component-library/container";
import {
  SectionHeader,
  SmartLink,
  SourceLinks,
  StatusChip,
  cardClass,
  focusRingClass,
  labelClass,
  sectionClass,
} from "./quantum-shared";

type Guidance = AudienceGuidance<QuantumSourceId>;

const guidanceList: readonly Guidance[] = QUANTUM_AUDIENCE_GUIDANCE;

const byAudience = Object.fromEntries(
  guidanceList.map((guidance) => [guidance.audience, guidance]),
) as Record<Guidance["audience"], Guidance>;

/** Exchanges and custodians share a card but keep separate records. */
const GROUPS: { id: string; title: string; members: Guidance[] }[] = [
  { id: "holders", title: "Asset holders", members: [byAudience.holders] },
  {
    id: "developers",
    title: "Wallets and app developers",
    members: [byAudience.developers],
  },
  {
    id: "exchanges-custodians",
    title: "Exchanges and custodians",
    members: [byAudience.exchanges, byAudience.custodians],
  },
  { id: "validators", title: "Validators", members: [byAudience.validators] },
];

export function ReadinessUpdatesLink({ className }: { className?: string }) {
  return (
    <a
      href={QUANTUM_UPDATE_CHANNELS.news}
      className={`inline-flex items-center gap-2 rounded-full border border-nd-border-prominent px-4 py-2 text-sm font-medium text-white transition-colors hover:border-nd-border-hovered hover:bg-white/5 ${focusRingClass} ${className ?? ""}`}
    >
      Get readiness updates
      <ArrowRight className="size-4" aria-hidden="true" />
    </a>
  );
}

function Instructions({ guidance }: { guidance: Guidance }) {
  const { instructions } = guidance;
  if (instructions.status === "published") {
    return (
      <ul className="flex flex-col gap-1">
        {instructions.links.map((link) => (
          <li key={link.url}>
            <SmartLink href={link.url}>{link.label}</SmartLink>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="flex flex-col items-start gap-2">
      <StatusChip tone="unknown">Not published</StatusChip>
      <p>{instructions.note}</p>
    </div>
  );
}

function GuidanceFields({
  guidance,
  showHeading,
}: {
  guidance: Guidance;
  showHeading: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      {showHeading && (
        <h4 className="nd-heading-xs text-white">{guidance.title}</h4>
      )}
      <dl className="flex flex-col gap-4 text-sm leading-relaxed text-nd-high-em-text">
        <div className="flex flex-col gap-1.5">
          <dt className={labelClass}>Action today</dt>
          <dd className="font-medium">{guidance.actionToday.text}</dd>
        </div>
        <div className="flex flex-col gap-1.5">
          <dt className={labelClass}>What to prepare for</dt>
          <dd className="text-nd-mid-em-text">{guidance.prepareFor.text}</dd>
        </div>
        <div className="flex flex-col gap-1.5">
          <dt className={labelClass}>Official instructions</dt>
          <dd className="text-nd-mid-em-text">
            <Instructions guidance={guidance} />
          </dd>
        </div>
        {guidance.resources && (
          <div className="flex flex-col gap-1.5">
            <dt className={labelClass}>Resources</dt>
            <dd>
              <ul className="flex flex-col gap-1">
                {guidance.resources.map((resource) => (
                  <li key={resource.url}>
                    <SmartLink href={resource.url}>{resource.label}</SmartLink>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>
      <SourceLinks
        ids={[
          ...new Set([
            ...guidance.actionToday.sourceIds,
            ...guidance.prepareFor.sourceIds,
          ]),
        ]}
      />
    </div>
  );
}

export function QuantumToday() {
  const holders = byAudience.holders;
  return (
    <section id="today" aria-labelledby="today-title" className={sectionClass}>
      <Container className="flex flex-col gap-10">
        <SectionHeader
          id="today-title"
          eyebrow="Current guidance"
          title="What should I do today?"
        />

        <div
          className={`${cardClass} flex flex-col gap-4 border-nd-highlight-green/40 p-6 md:flex-row md:items-center md:justify-between md:p-8`}
        >
          <div className="flex flex-col gap-2">
            <p className={labelClass}>Asset holders, today</p>
            <p className="nd-heading-s text-white">
              {holders.actionToday.text}
            </p>
            <SourceLinks ids={holders.actionToday.sourceIds} />
          </div>
          <ReadinessUpdatesLink className="shrink-0 self-start md:self-center" />
        </div>

        <nav aria-label="Guidance by role">
          <ul className="flex flex-wrap gap-2">
            {GROUPS.map((group) => (
              <li key={group.id}>
                <a
                  href={`#today-${group.id}`}
                  className={`inline-flex rounded-full border border-nd-border-light px-3 py-1.5 text-sm text-nd-mid-em-text transition-colors hover:border-nd-border-hovered hover:text-white ${focusRingClass}`}
                >
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid gap-4 md:grid-cols-2">
          {GROUPS.map((group) => (
            <article
              key={group.id}
              id={`today-${group.id}`}
              aria-labelledby={`today-${group.id}-title`}
              className={`${cardClass} flex scroll-mt-24 flex-col gap-6 p-6 md:p-8`}
            >
              <h3
                id={`today-${group.id}-title`}
                className="nd-heading-s text-white"
              >
                {group.title}
              </h3>
              {group.members.map((guidance, index) => (
                <div
                  key={guidance.audience}
                  className={
                    index > 0 ? "border-t border-nd-border-light pt-6" : ""
                  }
                >
                  <GuidanceFields
                    guidance={guidance}
                    showHeading={group.members.length > 1}
                  />
                </div>
              ))}
            </article>
          ))}
        </div>

        <aside
          aria-labelledby="scam-warning-title"
          className={`${cardClass} flex gap-4 border-nd-highlight-gold/40 p-6`}
        >
          <AlertShield
            className="mt-0.5 size-6 shrink-0 text-nd-highlight-gold"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1">
            <h3 id="scam-warning-title" className="font-medium text-white">
              Never share your seed phrase or private key
            </h3>
            <p className="text-sm leading-relaxed text-nd-mid-em-text">
              No one needs your seed phrase to “quantum-proof” a wallet.
              Registration will happen inside your wallet app, and no one from
              Solana will ask for your keys. This page never connects to a
              wallet.
            </p>
          </div>
        </aside>
      </Container>
    </section>
  );
}
