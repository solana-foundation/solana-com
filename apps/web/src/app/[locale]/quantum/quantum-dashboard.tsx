import type { ReactNode } from "react";
import { Plus } from "@boxicons/react/Plus";
import {
  COVERAGE_LABELS,
  ENVIRONMENT_LABELS,
  EVIDENCE_TYPE_LABELS,
  QUANTUM_COVERAGE,
  QUANTUM_MILESTONES,
  QUANTUM_PLANNED_CHANGES,
  QUANTUM_REVIEW_POLICY,
  STAGE_DEFINITIONS,
  STAGE_LABELS,
  STAGE_ORDER,
  STAGE_SHORT_LABELS,
  getActivationState,
  getDaysToTarget,
  getFreshness,
  getStageEvidence,
  type CoverageStatus,
  type Evidence,
  type Milestone,
  type QuantumMilestoneId,
  type QuantumSourceId,
  type Sourced,
  type Stage,
} from "@/data/quantum";
import { Container } from "@/component-library/container";
import {
  Disclosure,
  SectionHeader,
  SmartLink,
  SourceLinks,
  Status,
  fieldLabelClass,
  focusRingClass,
  formatDate,
  inlineLinkClass,
  sectionClass,
  type StatusTone,
} from "./quantum-shared";

type QuantumMilestone = Milestone<QuantumSourceId>;

const milestones: readonly QuantumMilestone[] = QUANTUM_MILESTONES;

function getMilestone(id: QuantumMilestoneId): QuantumMilestone {
  return milestones.find((milestone) => milestone.id === id)!;
}

function ActivationStatus({
  milestone,
  now,
}: {
  milestone: QuantumMilestone;
  now: Date;
}) {
  const state = getActivationState(milestone, now);
  if (state.kind === "confirmed") {
    return (
      <Status tone="confirmed">
        Live on mainnet since{" "}
        {formatDate(state.evidence.occurred ?? state.evidence.published!)}
      </Status>
    );
  }
  if (state.kind === "targetPassedUnconfirmed") {
    return (
      <Status tone="attention">
        Target date passed. Activation not yet confirmed
      </Status>
    );
  }
  return <Status tone="pending">Not yet live on mainnet</Status>;
}

/* ── Countdown ─────────────────────────────────────────────────────────── */

function Countdown({ now }: { now: Date }) {
  const assets = getMilestone("asset-security-mainnet");
  const consensus = getMilestone("quantumglow");
  if (assets.target.status !== "confirmed") return null;
  const target = assets.target.value;
  const days = getDaysToTarget(target, now);
  return (
    <div
      role="group"
      aria-label="Asset security target"
      className="grid gap-10 rounded-xl bg-nd-border-light p-6 md:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
    >
      <div className="flex flex-col gap-3">
        {days !== null ? (
          <p className="flex items-baseline gap-4">
            <span className="text-[clamp(4.5rem,12vw,9rem)] font-light leading-none tracking-[-0.04em] text-white tabular-nums">
              {days}
            </span>
            <span className="nd-body-xl text-nd-mid-em-text">
              {days === 1 ? "day" : "days"}
            </span>
          </p>
        ) : null}
        <p className="nd-heading-s text-white">Target: {target.label}</p>
        <p className="text-nd-mid-em-text">
          Post-quantum asset security on mainnet. A development target, not a
          guarantee and not a deadline for holders.
        </p>
      </div>

      <dl className="flex flex-col gap-5 lg:pt-3">
        <div className="flex flex-col gap-1.5">
          <dt className={fieldLabelClass}>Verified progress</dt>
          <dd className="flex flex-col gap-1.5 text-white">
            <ActivationStatus milestone={assets} now={now} />
            {assets.stage.status === "confirmed" && (
              <span className="text-nd-mid-em-text">
                Current stage: {STAGE_LABELS[assets.stage.value]}.{" "}
                {assets.stageNote}
              </span>
            )}
          </dd>
        </div>
        {consensus.target.status === "confirmed" && (
          <div className="flex flex-col gap-1.5 border-t border-nd-border-light pt-5">
            <dt className={fieldLabelClass}>Next target</dt>
            <dd className="text-white">
              Post-quantum consensus by the{" "}
              {consensus.target.value.label.toLowerCase()}
            </dd>
          </div>
        )}
        <SourceLinks ids={assets.target.sourceIds} />
      </dl>
    </div>
  );
}

/* ── Planned changes ───────────────────────────────────────────────────── */

function PlannedChanges() {
  return (
    <div className="flex flex-col gap-8">
      <p className="nd-body-l max-w-[720px] text-nd-mid-em-text">
        Core developers are upgrading Solana’s cryptography to protect assets
        and consensus against future quantum threats. They plan two changes:
      </p>
      <ul className="grid gap-1 md:grid-cols-2">
        {QUANTUM_PLANNED_CHANGES.map((change) => {
          const milestone = getMilestone(change.milestoneId);
          return (
            <li
              key={change.title}
              className="flex flex-col gap-3 rounded-xl bg-nd-border-light p-6 md:p-8"
            >
              <h3 className="nd-heading-xs text-white">{change.title}</h3>
              <p className="leading-relaxed text-nd-mid-em-text">
                {change.description}
              </p>
              {milestone.target.status === "confirmed" && (
                <p className="text-sm text-white">
                  Target: {milestone.target.value.label}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ── Progress rows ─────────────────────────────────────────────────────── */

const DOTS_GRID = "grid grid-cols-5";

/** One-line status from the furthest stage with public evidence. */
function evidencedStatus(milestone: QuantumMilestone, now: Date): ReactNode {
  const activation = getActivationState(milestone, now);
  if (activation.kind !== "notConfirmed") {
    return <ActivationStatus milestone={milestone} now={now} />;
  }
  const stages = getStageEvidence(milestone.evidence);
  if (stages.securityReview) return "Security review published";
  if (stages.testing) {
    const test = milestone.evidence.find(
      (item) => item.type === "testResult" && item.outcome === "passed",
    );
    return test?.environment === "prototype"
      ? "Tested on a private prototype"
      : "Test results published";
  }
  if (stages.implementation) return "Code published";
  if (stages.research) return "Research published";
  return "No public evidence yet";
}

function StageDots({ stages }: { stages: Record<Stage, boolean> }) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="absolute left-[10%] right-[10%] top-1/2 h-px bg-nd-border-prominent"
      />
      <ol
        aria-label="Stages with public evidence"
        className={`relative ${DOTS_GRID}`}
      >
        {STAGE_ORDER.map((stage) => (
          <li key={stage} className="flex flex-col items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`size-3 rounded-full ${
                stages[stage]
                  ? "bg-nd-highlight-lavendar"
                  : "border border-nd-mid-em-text bg-nd-bg"
              }`}
            />
            <span className="sr-only">
              {STAGE_LABELS[stage]}:{" "}
              {stages[stage] ? "evidence published" : "no public evidence"}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SourcedValue<T>({
  field,
  render,
}: {
  field: Sourced<T, QuantumSourceId>;
  render: (value: T) => ReactNode;
}) {
  if (field.status === "unconfirmed") {
    return (
      <span className="flex flex-col gap-1">
        <Status tone="unknown">Unconfirmed</Status>
        {field.note && (
          <span className="text-nd-mid-em-text">{field.note}</span>
        )}
      </span>
    );
  }
  return <>{render(field.value)}</>;
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className={fieldLabelClass}>{label}</dt>
      <dd className="text-sm leading-relaxed text-white">{children}</dd>
    </div>
  );
}

function EvidenceList({ evidence }: { evidence: readonly Evidence[] }) {
  if (!evidence.length) {
    return <Status tone="unknown">No public evidence yet</Status>;
  }
  return (
    <ul className="flex flex-col gap-4">
      {evidence.map((item) => (
        <li key={item.url + item.label} className="flex flex-col gap-1">
          <SmartLink href={item.url}>{item.label}</SmartLink>
          <span className="text-nd-mid-em-text">
            {EVIDENCE_TYPE_LABELS[item.type]}
            {item.environment && `, ${ENVIRONMENT_LABELS[item.environment]}`}
            {item.outcome === "passed" && ", passed"}
            {item.outcome === "failed" && ", failed"}. {item.scope}
          </span>
          {item.limitations && (
            <span className="text-nd-mid-em-text">
              Limits: {item.limitations}
            </span>
          )}
          <span className="text-xs text-nd-mid-em-text">
            Checked {formatDate(item.lastVerified)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function ProgressRow({
  milestone,
  now,
}: {
  milestone: QuantumMilestone;
  now: Date;
}) {
  const titleId = `milestone-${milestone.id}`;
  const freshness = getFreshness(milestone, QUANTUM_REVIEW_POLICY, now);
  const isEcosystem = milestone.track === "ecosystem";
  return (
    <article
      aria-labelledby={titleId}
      className="border-t border-nd-border-light"
    >
      <details className="group">
        <summary
          className={`grid cursor-pointer list-none gap-4 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)_1.5rem] md:items-center md:gap-8 [&::-webkit-details-marker]:hidden ${focusRingClass}`}
        >
          <div className="flex flex-col gap-1">
            <h3 id={titleId} className="nd-heading-xs text-white">
              {milestone.title}
            </h3>
            <p className="text-sm text-nd-mid-em-text">
              {isEcosystem
                ? "Tracked per product in the directory below"
                : evidencedStatus(milestone, now)}
            </p>
            <p className="text-sm text-nd-mid-em-text">
              Owner:{" "}
              {milestone.owner.status === "confirmed"
                ? milestone.owner.value
                : "unconfirmed"}
              {", "}target:{" "}
              {milestone.target.status === "confirmed"
                ? milestone.target.value.label
                : "unconfirmed"}
              {", "}updated {formatDate(milestone.lastUpdated)}
            </p>
            {(freshness.needsReverification || freshness.conflict) && (
              <p className="text-sm text-nd-highlight-gold">
                <Status tone="attention">
                  {freshness.needsReverification
                    ? `Re-verification due. Last verified ${formatDate(freshness.lastVerified)}`
                    : "Sources disagree, under review"}
                </Status>
              </p>
            )}
          </div>
          {isEcosystem ? (
            <span aria-hidden="true" />
          ) : (
            <StageDots stages={getStageEvidence(milestone.evidence)} />
          )}
          <Plus
            aria-hidden="true"
            className="hidden size-5 justify-self-end text-nd-mid-em-text transition-transform group-open:rotate-45 motion-reduce:transition-none md:block"
          />
        </summary>

        <div className="grid gap-8 pb-8 md:grid-cols-2 md:gap-12">
          <dl className="flex flex-col gap-4">
            <Fact label="About">{milestone.summary}</Fact>
            <Fact label="What it protects">{milestone.protects}</Fact>
            <Fact label="What it does not cover">{milestone.doesNotCover}</Fact>
            <Fact label="Current stage">
              <SourcedValue
                field={milestone.stage}
                render={(value) => STAGE_LABELS[value]}
              />
              {milestone.stageNote && (
                <span className="mt-1 block text-nd-mid-em-text">
                  {milestone.stageNote}
                </span>
              )}
            </Fact>
            <Fact label="Next step">
              <SourcedValue
                field={milestone.nextStep}
                render={(value) => value}
              />
            </Fact>
            <Fact label="Complete when">
              <ul className="list-disc pl-4">
                {milestone.completionConditions.map((condition) => (
                  <li key={condition}>{condition}</li>
                ))}
              </ul>
            </Fact>
            {milestone.owner.status === "unconfirmed" && (
              <Fact label="Owner">
                <SourcedValue
                  field={milestone.owner}
                  render={(value: string) => value}
                />
              </Fact>
            )}
            {freshness.conflict && (
              <Fact label="Sources disagree">{freshness.conflict.note}</Fact>
            )}
          </dl>
          <dl className="flex flex-col gap-4">
            <Fact label="Evidence">
              {isEcosystem ? (
                <a href="#directory" className={inlineLinkClass}>
                  See the ecosystem directory
                </a>
              ) : (
                <EvidenceList evidence={milestone.evidence} />
              )}
            </Fact>
            <Fact label="Sources checked">
              {formatDate(milestone.lastVerified)}
            </Fact>
          </dl>
        </div>
      </details>
    </article>
  );
}

function Progress({ now }: { now: Date }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h3 className="nd-heading-m text-white">Progress</h3>
        <p className="max-w-[720px] text-nd-mid-em-text">
          Each workstream moves through five stages. A stage counts only once
          its evidence is public, and a later stage never fills in an earlier
          one. Open a row for owner, next step and evidence.
        </p>
      </div>
      <div>
        <div
          aria-hidden="true"
          className="hidden gap-8 pb-3 text-xs text-nd-mid-em-text md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)_1.5rem]"
        >
          <span>Workstream</span>
          <span className={DOTS_GRID}>
            {STAGE_ORDER.map((stage) => (
              <span key={stage} className="text-center">
                {STAGE_SHORT_LABELS[stage]}
              </span>
            ))}
          </span>
          <span />
        </div>
        {milestones.map((milestone) => (
          <ProgressRow key={milestone.id} milestone={milestone} now={now} />
        ))}
      </div>
      <Disclosure summary="What each stage means">
        <dl className="grid max-w-[1000px] gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STAGE_ORDER.map((stage) => (
            <div key={stage} className="flex flex-col gap-1">
              <dt className="text-sm font-medium text-white">
                {STAGE_LABELS[stage]}
              </dt>
              <dd className="text-sm text-nd-mid-em-text">
                {STAGE_DEFINITIONS[stage]}
              </dd>
            </div>
          ))}
        </dl>
      </Disclosure>
    </div>
  );
}

/* ── Coverage ──────────────────────────────────────────────────────────── */

const COVERAGE_TONES: Record<CoverageStatus, StatusTone> = {
  designCovered: "confirmed",
  providerDependent: "pending",
  unresolved: "attention",
};

function Coverage() {
  return (
    <section
      id="coverage"
      aria-labelledby="coverage-title"
      className="flex scroll-mt-24 flex-col gap-8"
    >
      <div className="flex max-w-[720px] flex-col gap-3">
        <h3 id="coverage-title" className="nd-heading-m text-white">
          Which keys and accounts are covered
        </h3>
        <p className="text-nd-mid-em-text">
          Asset security does not treat every key the same way. “Covered in
          published design” describes the plan, not a live feature.
        </p>
      </div>
      <ul className="grid gap-1 md:grid-cols-2">
        {QUANTUM_COVERAGE.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-3 rounded-xl bg-nd-border-light p-6 md:p-8"
          >
            <h4 className="font-medium text-white">{item.title}</h4>
            <p className="text-sm text-white">
              <Status tone={COVERAGE_TONES[item.status]}>
                {COVERAGE_LABELS[item.status]}
              </Status>
            </p>
            <p className="text-sm leading-relaxed text-nd-mid-em-text">
              {item.detail}
            </p>
            <SourceLinks ids={item.sourceIds} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function countdownTitle(now: Date) {
  const target = getMilestone("asset-security-mainnet");
  if (target.target.status !== "confirmed") return "Progress";
  const { label } = target.target.value;
  return getDaysToTarget(target.target.value, now) === null
    ? `Target: ${label}`
    : `Countdown to ${label}`;
}

/* ── Section ───────────────────────────────────────────────────────────── */

export function QuantumDashboard({ now }: { now: Date }) {
  return (
    <section
      id="milestones"
      aria-labelledby="milestones-title"
      className={`${sectionClass} border-b border-nd-border-light`}
    >
      <Container className="flex flex-col gap-16 md:gap-20">
        <div className="flex flex-col gap-10">
          <SectionHeader id="milestones-title" title={countdownTitle(now)} />
          <Countdown now={now} />
          <PlannedChanges />
        </div>
        <Progress now={now} />
        <Coverage />
      </Container>
    </section>
  );
}
