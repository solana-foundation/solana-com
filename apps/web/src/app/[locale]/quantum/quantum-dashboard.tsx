import type { ReactNode } from "react";
import {
  COVERAGE_LABELS,
  ENVIRONMENT_LABELS,
  EVIDENCE_TYPE_LABELS,
  QUANTUM_COVERAGE,
  QUANTUM_MILESTONES,
  QUANTUM_REVIEW_POLICY,
  STAGE_DEFINITIONS,
  STAGE_LABELS,
  TRACK_LABELS,
  getActivationState,
  getFreshness,
  getReviewState,
  type CoverageStatus,
  type Evidence,
  type Milestone,
  type QuantumMilestoneId,
  type QuantumSourceId,
  type Sourced,
  type Track,
} from "@/data/quantum";
import { Container } from "@/component-library/container";
import {
  SectionHeader,
  SmartLink,
  SourceLinks,
  StatusChip,
  cardClass,
  formatDate,
  labelClass,
  sectionClass,
  type StatusTone,
} from "./quantum-shared";

type QuantumMilestone = Milestone<QuantumSourceId>;

const milestones: readonly QuantumMilestone[] = QUANTUM_MILESTONES;

function getMilestone(id: QuantumMilestoneId): QuantumMilestone {
  return milestones.find((milestone) => milestone.id === id)!;
}

/* ── Target cards ──────────────────────────────────────────────────────── */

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
      <StatusChip tone="confirmed">
        Active on mainnet since{" "}
        {formatDate(state.evidence.occurred ?? state.evidence.published!)}
      </StatusChip>
    );
  }
  if (state.kind === "targetPassedUnconfirmed") {
    return (
      <StatusChip tone="attention">
        Target date passed. Activation not yet confirmed
      </StatusChip>
    );
  }
  return <StatusChip tone="pending">Not yet active on mainnet</StatusChip>;
}

function TargetCard({
  milestone,
  phase,
  now,
}: {
  milestone: QuantumMilestone;
  phase: string;
  now: Date;
}) {
  const target = milestone.target;
  return (
    <article
      aria-labelledby={`target-${milestone.id}`}
      className={`${cardClass} flex flex-col gap-5 p-6 md:p-8`}
    >
      <p className={labelClass}>{phase}</p>
      <h3 id={`target-${milestone.id}`} className="nd-heading-s text-white">
        {milestone.title}
      </h3>
      <p className="flex flex-col gap-1">
        <span className={labelClass}>Target</span>
        <span className="nd-heading-m text-white">
          {target.status === "confirmed" ? target.value.label : "Unconfirmed"}
        </span>
      </p>
      <div className="flex flex-wrap gap-2">
        <ActivationStatus milestone={milestone} now={now} />
        {milestone.stage.status === "confirmed" && (
          <StatusChip tone="pending">
            Current stage: {STAGE_LABELS[milestone.stage.value]}
          </StatusChip>
        )}
      </div>
      {target.status === "confirmed" && <SourceLinks ids={target.sourceIds} />}
    </article>
  );
}

/* ── Milestone fields ──────────────────────────────────────────────────── */

function SourcedValue<T>({
  field,
  render,
}: {
  field: Sourced<T, QuantumSourceId>;
  render: (value: T) => ReactNode;
}) {
  if (field.status === "unconfirmed") {
    return (
      <span className="flex flex-col items-start gap-1">
        <StatusChip tone="unknown">Unconfirmed</StatusChip>
        {field.note && (
          <span className="text-nd-mid-em-text">{field.note}</span>
        )}
      </span>
    );
  }
  return <span>{render(field.value)}</span>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 border-t border-nd-border-light pt-3">
      <dt className={labelClass}>{label}</dt>
      <dd className="text-sm leading-relaxed text-nd-high-em-text">
        {children}
      </dd>
    </div>
  );
}

function EvidenceList({ evidence }: { evidence: readonly Evidence[] }) {
  if (!evidence.length) {
    return (
      <StatusChip tone="unknown">No public evidence recorded yet</StatusChip>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {evidence.map((item) => (
        <li key={item.url + item.label} className="flex flex-col gap-1">
          <span>
            <span className="text-nd-mid-em-text">
              {EVIDENCE_TYPE_LABELS[item.type]}
              {item.environment && ` · ${ENVIRONMENT_LABELS[item.environment]}`}
              {item.outcome === "passed" && " · Passed"}
              {item.outcome === "failed" && " · Failed"}:{" "}
            </span>
            <SmartLink href={item.url}>{item.label}</SmartLink>
          </span>
          <span className="text-nd-mid-em-text">{item.scope}</span>
          {item.limitations && (
            <span className="text-nd-mid-em-text">
              <span className="text-white">Limits: </span>
              {item.limitations}
            </span>
          )}
          <span className="text-xs text-nd-mid-em-text">
            Verified {formatDate(item.lastVerified)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function ReviewAndActivation({
  milestone,
  now,
}: {
  milestone: QuantumMilestone;
  now: Date;
}) {
  const review = getReviewState(milestone.evidence);
  return (
    <div className="flex flex-wrap gap-2">
      {review.kind === "available" ? (
        <StatusChip tone="confirmed">Security review published</StatusChip>
      ) : (
        <StatusChip tone="unknown">No security review published</StatusChip>
      )}
      <ActivationStatus milestone={milestone} now={now} />
    </div>
  );
}

function FreshnessNotes({
  milestone,
  now,
}: {
  milestone: QuantumMilestone;
  now: Date;
}) {
  const freshness = getFreshness(milestone, QUANTUM_REVIEW_POLICY, now);
  if (!freshness.needsReverification && !freshness.conflict) return null;
  return (
    <div className="flex flex-col gap-2">
      {freshness.needsReverification && (
        <StatusChip tone="attention">
          Re-verification due. Last verified{" "}
          {formatDate(freshness.lastVerified)}
        </StatusChip>
      )}
      {freshness.conflict && (
        <p className="text-sm text-nd-highlight-gold">
          Sources disagree, under review: {freshness.conflict.note}
        </p>
      )}
    </div>
  );
}

function MilestoneCard({
  milestone,
  now,
}: {
  milestone: QuantumMilestone;
  now: Date;
}) {
  const titleId = `milestone-${milestone.id}`;
  return (
    <article
      aria-labelledby={titleId}
      className={`${cardClass} flex flex-col gap-5 p-6 md:p-8`}
    >
      <div className="flex flex-col gap-2">
        <h4 id={titleId} className="nd-heading-s text-white">
          {milestone.title}
        </h4>
        <p className="text-sm leading-relaxed text-nd-mid-em-text">
          {milestone.summary}
        </p>
      </div>
      <ReviewAndActivation milestone={milestone} now={now} />
      <FreshnessNotes milestone={milestone} now={now} />
      <dl className="grid gap-x-6 gap-y-4 md:grid-cols-2">
        <Field label="Owner">
          <SourcedValue field={milestone.owner} render={(value) => value} />
        </Field>
        <Field label="Target date">
          <SourcedValue
            field={milestone.target}
            render={(value) => `${value.label} (target)`}
          />
        </Field>
        <Field label="Current stage">
          <SourcedValue
            field={milestone.stage}
            render={(value) => STAGE_LABELS[value]}
          />
          {milestone.stageNote && (
            <span className="mt-1 block text-nd-mid-em-text">
              {milestone.stageNote}
            </span>
          )}
        </Field>
        <Field label="Next step">
          <SourcedValue field={milestone.nextStep} render={(value) => value} />
        </Field>
        <Field label="What it protects">{milestone.protects}</Field>
        <Field label="What it does not cover">{milestone.doesNotCover}</Field>
        <Field label="Complete when">
          <ul className="list-disc pl-4">
            {milestone.completionConditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>
        </Field>
        <Field label="Last updated">
          {formatDate(milestone.lastUpdated)}
          <span className="block text-nd-mid-em-text">
            Sources checked {formatDate(milestone.lastVerified)}
          </span>
        </Field>
        <div className="md:col-span-2">
          <Field label="Evidence">
            <EvidenceList evidence={milestone.evidence} />
          </Field>
        </div>
      </dl>
    </article>
  );
}

/* ── Coverage ──────────────────────────────────────────────────────────── */

const COVERAGE_TONES: Record<CoverageStatus, StatusTone> = {
  designCovered: "confirmed",
  providerDependent: "pending",
  unresolved: "attention",
};

function CoveragePanel() {
  return (
    <section
      aria-labelledby="coverage-title"
      className={`${cardClass} flex flex-col gap-6 p-6 md:p-8`}
    >
      <div className="flex flex-col gap-2">
        <h3 id="coverage-title" className="nd-heading-s text-white">
          Coverage and exceptions
        </h3>
        <p className="text-sm leading-relaxed text-nd-mid-em-text">
          The asset-security work does not cover every key or account type the
          same way. “Covered in published design” describes the plan, not a live
          feature.
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {QUANTUM_COVERAGE.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-2 border-t border-nd-border-light pt-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-medium text-white">{item.title}</h4>
              <StatusChip tone={COVERAGE_TONES[item.status]}>
                {COVERAGE_LABELS[item.status]}
              </StatusChip>
            </div>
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

/* ── Section ───────────────────────────────────────────────────────────── */

const TRACK_ORDER: Track[] = ["assets", "ecosystem", "consensus"];

const TRACK_INTROS: Record<Track, string> = {
  assets:
    "Protects accounts and the assets in them. Delivered by the protocol, then used through wallets.",
  ecosystem:
    "Support in individual wallets, apps, exchanges and custodians. Tracked per product, separately from protocol activation.",
  consensus:
    "Protects the signatures validators use to agree on blocks. Separate from recovery-key registration.",
};

export function QuantumDashboard({ now }: { now: Date }) {
  return (
    <section
      id="milestones"
      aria-labelledby="milestones-title"
      className={sectionClass}
    >
      <Container className="flex flex-col gap-12">
        <SectionHeader
          id="milestones-title"
          eyebrow="Progress"
          title="Milestones and what each one protects"
        >
          <p>
            Dates are development targets set by core developers. They are not
            guarantees and not deadlines for holders. Status changes only when a
            dated source confirms it.
          </p>
        </SectionHeader>

        <div className="grid gap-4 md:grid-cols-2">
          <TargetCard
            milestone={getMilestone("asset-security-mainnet")}
            phase="Phase 1 · Assets"
            now={now}
          />
          <TargetCard
            milestone={getMilestone("quantumglow")}
            phase="Phase 2 · Consensus"
            now={now}
          />
        </div>

        {TRACK_ORDER.map((track) => (
          <div key={track} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="nd-heading-m text-white">{TRACK_LABELS[track]}</h3>
              <p className="max-w-[720px] text-nd-mid-em-text">
                {TRACK_INTROS[track]}
              </p>
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              {milestones
                .filter((milestone) => milestone.track === track)
                .map((milestone) => (
                  <MilestoneCard
                    key={milestone.id}
                    milestone={milestone}
                    now={now}
                  />
                ))}
            </div>
            {track === "assets" && <CoveragePanel />}
          </div>
        ))}

        <section
          aria-labelledby="stages-title"
          className={`${cardClass} flex flex-col gap-4 p-6 md:p-8`}
        >
          <h3 id="stages-title" className="nd-heading-s text-white">
            How stages are defined
          </h3>
          <p className="text-sm leading-relaxed text-nd-mid-em-text">
            A stage names the current work. It does not mean every earlier stage
            is finished, so security review and mainnet activation are shown on
            their own.
          </p>
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {(Object.keys(STAGE_LABELS) as (keyof typeof STAGE_LABELS)[]).map(
              (stage) => (
                <div key={stage} className="flex flex-col gap-1">
                  <dt className="font-medium text-white">
                    {STAGE_LABELS[stage]}
                  </dt>
                  <dd className="text-sm text-nd-mid-em-text">
                    {STAGE_DEFINITIONS[stage]}
                  </dd>
                </div>
              ),
            )}
          </dl>
        </section>
      </Container>
    </section>
  );
}
