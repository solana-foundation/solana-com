"use client";

import * as Tabs from "@radix-ui/react-tabs";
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
  Status,
  fieldLabelClass,
  focusRingClass,
  sectionClass,
} from "./quantum-shared";

type Guidance = AudienceGuidance<QuantumSourceId>;

const guidanceList: readonly Guidance[] = QUANTUM_AUDIENCE_GUIDANCE;

const byAudience = Object.fromEntries(
  guidanceList.map((guidance) => [guidance.audience, guidance]),
) as Record<Guidance["audience"], Guidance>;

/** Exchanges and custodians share a tab but keep separate records. */
const ROLES: { id: string; label: string; members: Guidance[] }[] = [
  { id: "holders", label: "Holders", members: [byAudience.holders] },
  {
    id: "developers",
    label: "Wallets and apps",
    members: [byAudience.developers],
  },
  {
    id: "exchanges-custodians",
    label: "Exchanges and custodians",
    members: [byAudience.exchanges, byAudience.custodians],
  },
  { id: "validators", label: "Validators", members: [byAudience.validators] },
];

export function ReadinessUpdatesLink({ className }: { className?: string }) {
  return (
    <a
      href={QUANTUM_UPDATE_CHANNELS.news}
      className={`inline-flex items-center gap-2 text-sm font-medium text-white underline decoration-nd-border-hovered underline-offset-4 transition-colors hover:text-nd-highlight-lavendar hover:decoration-nd-highlight-lavendar ${focusRingClass} ${className ?? ""}`}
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
    <p className="text-nd-mid-em-text">
      <Status tone="unknown">{instructions.note}</Status>
    </p>
  );
}

function GuidanceColumns({ guidance }: { guidance: Guidance }) {
  return (
    <div className="flex flex-col gap-6">
      <dl className="grid gap-8 md:grid-cols-3 md:gap-10">
        <div className="flex flex-col gap-2">
          <dt className={fieldLabelClass}>Action today</dt>
          <dd className="nd-body-l font-medium text-white">
            {guidance.actionToday.text}
          </dd>
        </div>
        <div className="flex flex-col gap-2">
          <dt className={fieldLabelClass}>What to prepare for</dt>
          <dd className="leading-relaxed text-nd-high-em-text">
            {guidance.prepareFor.text}
          </dd>
        </div>
        <div className="flex flex-col gap-2">
          <dt className={fieldLabelClass}>Official instructions</dt>
          <dd className="leading-relaxed">
            <Instructions guidance={guidance} />
          </dd>
        </div>
      </dl>
      {guidance.resources && (
        <p className="text-sm text-nd-mid-em-text">
          Useful now:{" "}
          {guidance.resources.map((resource, index) => (
            <span key={resource.url}>
              {index > 0 && ", "}
              <SmartLink href={resource.url}>{resource.label}</SmartLink>
            </span>
          ))}
        </p>
      )}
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
  return (
    <section
      id="today"
      aria-labelledby="today-title"
      className={`${sectionClass} border-b border-nd-border-light`}
    >
      <Container className="flex flex-col gap-10 md:gap-14">
        <SectionHeader id="today-title" title="What should I do today?">
          <p>Choose your role to see what applies to you now.</p>
        </SectionHeader>

        <Tabs.Root defaultValue="holders" className="flex flex-col gap-6">
          <Tabs.List
            aria-label="Your role"
            className="-mx-1 flex gap-1 overflow-x-auto p-1 md:flex-wrap"
          >
            {ROLES.map((role) => (
              <Tabs.Trigger
                key={role.id}
                value={role.id}
                className={`min-h-11 shrink-0 rounded-full border border-nd-border-light px-4 py-2 text-sm font-medium text-nd-mid-em-text transition-colors hover:border-nd-border-hovered hover:text-white data-[state=active]:border-nd-highlight-green data-[state=active]:bg-nd-border-light data-[state=active]:text-white ${focusRingClass}`}
              >
                {role.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {ROLES.map((role) => (
            <Tabs.Content
              key={role.id}
              value={role.id}
              forceMount
              className={`flex flex-col gap-10 rounded-xl bg-nd-border-light p-6 data-[state=inactive]:hidden md:p-8 ${focusRingClass}`}
            >
              {role.members.map((guidance) => (
                <div key={guidance.audience} className="flex flex-col gap-6">
                  {role.members.length > 1 && (
                    <h3 className="nd-heading-xs text-white">
                      {guidance.title}
                    </h3>
                  )}
                  <GuidanceColumns guidance={guidance} />
                </div>
              ))}
            </Tabs.Content>
          ))}
        </Tabs.Root>

        <div className="flex flex-col gap-4 border-l border-nd-highlight-lavendar pl-5 md:flex-row md:items-center md:justify-between md:pl-6">
          <p className="max-w-[640px] text-sm leading-relaxed text-nd-mid-em-text">
            <strong className="font-medium text-white">
              Never share your seed phrase or private key.
            </strong>{" "}
            Registration will happen inside your wallet, and no one from Solana
            will ask for your keys. This page never connects to a wallet.
          </p>
          <ReadinessUpdatesLink className="shrink-0" />
        </div>
      </Container>
    </section>
  );
}
