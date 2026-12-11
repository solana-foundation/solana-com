import type { ReactNode } from "react";
import { Check } from "@boxicons/react/Check";
import { Plus } from "@boxicons/react/Plus";
import {
  COVERAGE_LABELS,
  ENVIRONMENT_LABELS,
  EVIDENCE_TYPE_LABELS,
  QUANTUM_COVERAGE,
  QUANTUM_MILESTONES,
  QUANTUM_REVIEW_POLICY,
  STAGE_DEFINITIONS,
  STAGE_LABELS,
  STAGE_ORDER,
  STAGE_SHORT_LABELS,
  TRACK_LABELS,
  getActivationState,
  getDaysToTarget,
  getFreshness,
  getStageEvidence,
  hasTargetPassed,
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
  LinkPill,
  PulseDot,
  Status,
  fieldLabelClass,
  focusRingClass,
  formatDate,
  inlineLinkClass,
  sectionClass,
  type StatusTone,
} from "./quantum-shared";
import { SourceLinks } from "./quantum-sources";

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

/* ── Roadmap timeline ──────────────────────────────────────────────────── */

type Phase = {
  key: string;
  kind: "live" | "dated" | "undated";
  pill: string;
  caption: string;
  milestones: QuantumMilestone[];
  /** The dated target this phase works toward, when it has one. */
  target?: QuantumMilestone;
};

/**
 * Groups the workstreams into roadmap phases: live on mainnet, one phase per
 * target date in order, then work with no announced date. A workstream moves
 * to "Live now" only through dated activation evidence.
 */
function getPhases(now: Date): Phase[] {
  const live: QuantumMilestone[] = [];
  const undated: QuantumMilestone[] = [];
  const dated = new Map<string, QuantumMilestone[]>();
  for (const milestone of milestones) {
    if (getActivationState(milestone, now).kind === "confirmed") {
      live.push(milestone);
    } else if (milestone.target.status === "confirmed") {
      const day = milestone.target.value.lastDay;
      dated.set(day, [...(dated.get(day) ?? []), milestone]);
    } else {
      undated.push(milestone);
    }
  }
  const phases: Phase[] = [];
  if (live.length) {
    phases.push({
      key: "live",
      kind: "live",
      pill: "Live now",
      caption: "On mainnet",
      milestones: live,
    });
  }
  for (const day of [...dated.keys()].sort()) {
    const group = dated.get(day)!;
    // The headline targets name their phase; other dates use their own label.
    const headline =
      [getMilestone("asset-security-mainnet"), getMilestone("quantumglow")]
        .filter((milestone) => group.includes(milestone))
        .at(0) ?? group[0]!;
    if (headline.target.status !== "confirmed") continue;
    phases.push({
      key: day,
      kind: "dated",
      pill: headline.target.value.label,
      caption: TRACK_LABELS[headline.track],
      milestones: group,
      target: headline,
    });
  }
  if (undated.length) {
    phases.push({
      key: "undated",
      kind: "undated",
      pill: "No date set",
      caption: TRACK_LABELS[undated[0]!.track],
      milestones: undated,
    });
  }
  return phases;
}

function DaysLeft({
  milestone,
  now,
}: {
  milestone: QuantumMilestone;
  now: Date;
}) {
  if (milestone.target.status !== "confirmed") return null;
  const days = getDaysToTarget(milestone.target.value, now);
  if (days === null) return null;
  return (
    <p className="text-sm text-white">
      {days === 0
        ? "Target date is today"
        : `${days} ${days === 1 ? "day" : "days"} left`}
    </p>
  );
}

function PhaseColumn({
  phase,
  current,
  last,
  now,
}: {
  phase: Phase;
  /** The next dated target: where the work is now. */
  current: boolean;
  last: boolean;
  now: Date;
}) {
  const pillClass =
    phase.kind === "live"
      ? "border border-transparent bg-nd-highlight-green text-nd-inverse"
      : current
        ? "border border-transparent bg-nd-highlight-lavendar text-nd-inverse"
        : phase.kind === "dated"
          ? "border border-nd-border-hovered text-white"
          : "border border-dashed border-nd-border-hovered text-nd-mid-em-text";
  const isAssetTarget = phase.target?.id === "asset-security-mainnet";
  return (
    <li className="relative pb-10 pl-8 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-9">
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-[5px] top-5 border-l border-nd-border-prominent lg:bottom-auto lg:left-4 lg:right-0 lg:top-[5px] lg:border-l-0 lg:border-t ${
          last ? "border-dashed" : ""
        }`}
      />
      <span className="absolute left-0 top-1.5 flex lg:top-0">
        {current ? (
          <PulseDot sizeClass="size-3" />
        ) : (
          <span
            aria-hidden="true"
            className={`size-3 rounded-full ${
              phase.kind === "live"
                ? "bg-nd-highlight-green"
                : "border-2 border-nd-mid-em-text bg-nd-bg"
            }`}
          />
        )}
      </span>
      <div
        {...(isAssetTarget
          ? { role: "group", "aria-label": "Asset security target" }
          : {})}
        className="flex flex-col gap-5"
      >
        <div className="flex flex-col items-start gap-2">
          <h3
            className={`m-0 rounded-full px-4 py-1.5 text-base font-medium leading-snug tracking-normal ${pillClass}`}
          >
            {phase.pill}
          </h3>
          <p className="text-sm text-nd-mid-em-text">
            {phase.caption}
            {current && <span className="sr-only"> (current target)</span>}
          </p>
          {phase.target && (
            <div className="flex flex-col gap-1 text-sm text-white">
              <DaysLeft milestone={phase.target} now={now} />
              <ActivationStatus milestone={phase.target} now={now} />
            </div>
          )}
        </div>
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {phase.milestones.map((milestone) => {
            const ownTarget =
              milestone.target.status === "confirmed" &&
              milestone.target.value.label !== phase.pill
                ? milestone.target.value.label
                : null;
            return (
              <li key={milestone.id} className="flex flex-col gap-0.5">
                <a
                  href={`#milestone-${milestone.id}`}
                  className={`self-start text-base font-medium text-white ${inlineLinkClass}`}
                >
                  {milestone.title}
                </a>
                <span className="text-sm leading-relaxed text-nd-mid-em-text">
                  {statusText(milestone, now)}
                  {ownTarget && `. Target: ${ownTarget}`}
                </span>
              </li>
            );
          })}
        </ul>
        {phase.target?.target.status === "confirmed" && (
          <SourceLinks ids={phase.target.target.sourceIds} />
        )}
      </div>
    </li>
  );
}

/** The roadmap as one timeline: what is live, each dated target, and the rest. */
function Timeline({ now }: { now: Date }) {
  const phases = getPhases(now);
  const currentKey = phases.find(
    (phase) =>
      phase.target?.target.status === "confirmed" &&
      !hasTargetPassed(phase.target.target.value, now),
  )?.key;
  return (
    <div className="flex flex-col gap-10 rounded-xl bg-nd-border-light p-6 md:p-8 lg:gap-12">
      <ol
        aria-label="Post-quantum roadmap"
        className="m-0 grid list-none p-0 lg:auto-cols-fr lg:grid-flow-col"
      >
        {phases.map((phase, index) => (
          <PhaseColumn
            key={phase.key}
            phase={phase}
            current={phase.key === currentKey}
            last={index === phases.length - 1}
            now={now}
          />
        ))}
      </ol>
      <p className="max-w-[720px] border-t border-nd-border-light pt-5 text-sm leading-relaxed text-nd-mid-em-text">
        Dates are development targets, not guarantees and not deadlines for
        holders. A workstream moves to “Live now” only when a dated source
        confirms it is active on mainnet.
      </p>
    </div>
  );
}

/* ── Progress rows ─────────────────────────────────────────────────────── */

const ROW_GRID =
  "md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)_1.5rem] md:items-center md:gap-10";

/** One-line status from the furthest stage with public evidence. */
function evidenceSummary(milestone: QuantumMilestone): string {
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

const ECOSYSTEM_STATUS = "Tracked per product in the ecosystem directory";

function evidencedStatus(milestone: QuantumMilestone, now: Date): ReactNode {
  if (milestone.track === "ecosystem") return ECOSYSTEM_STATUS;
  if (getActivationState(milestone, now).kind !== "notConfirmed") {
    return <ActivationStatus milestone={milestone} now={now} />;
  }
  return evidenceSummary(milestone);
}

/** The same status as plain text, for the timeline. */
function statusText(milestone: QuantumMilestone, now: Date): string {
  if (milestone.track === "ecosystem") return ECOSYSTEM_STATUS;
  const activation = getActivationState(milestone, now);
  if (activation.kind === "confirmed") {
    return `Live since ${formatDate(
      activation.evidence.occurred ?? activation.evidence.published!,
    )}`;
  }
  // A passed target is flagged once, on the phase, not on every workstream.
  return evidenceSummary(milestone);
}

/**
 * Five segments, one per stage. A segment fills only when that stage has
 * public evidence, so a gap in the sequence stays visible as a gap. A pulsing
 * dot marks the stage the work is in now; finished work has none.
 */
function StageTrack({
  stages,
  current,
}: {
  stages: Record<Stage, boolean>;
  current?: Stage;
}) {
  return (
    <ol
      aria-label="Stages with public evidence"
      className="m-0 grid list-none grid-cols-5 gap-1 p-0"
    >
      {STAGE_ORDER.map((stage) => {
        const evidenced = stages[stage];
        const fill =
          stage === "mainnetActivation"
            ? "bg-nd-highlight-green"
            : "bg-nd-highlight-lavendar";
        return (
          <li key={stage} className="flex flex-col gap-2">
            <span
              aria-hidden="true"
              className={`relative h-1.5 rounded-full ${evidenced ? fill : "bg-nd-border-prominent"}`}
            >
              {stage === current && (
                <span
                  className={`absolute top-1/2 flex -translate-y-1/2 ${
                    evidenced ? "right-0" : "left-0"
                  }`}
                >
                  <PulseDot colorClass="bg-white" />
                </span>
              )}
            </span>
            <span
              aria-hidden="true"
              className={`flex items-center gap-1 text-xs leading-none ${
                evidenced || stage === current
                  ? "text-white"
                  : "text-nd-mid-em-text"
              }`}
            >
              {evidenced && <Check className="size-3.5 shrink-0" />}
              {STAGE_SHORT_LABELS[stage]}
            </span>
            <span className="sr-only">
              {STAGE_LABELS[stage]}:{" "}
              {evidenced ? "evidence published" : "no public evidence"}
              {stage === current && " (current stage)"}
            </span>
          </li>
        );
      })}
    </ol>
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
    <ul className="m-0 flex list-none flex-col gap-5 p-0">
      {evidence.map((item) => (
        <li
          key={item.url + item.label}
          className="flex flex-col items-start gap-1.5"
        >
          <LinkPill href={item.url}>{item.label}</LinkPill>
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
  // Work that is live on mainnet is finished, so nothing pulses.
  const currentStage =
    milestone.stage.status === "confirmed" &&
    getActivationState(milestone, now).kind !== "confirmed"
      ? milestone.stage.value
      : undefined;
  return (
    <article
      aria-labelledby={titleId}
      className="border-t border-nd-border-light"
    >
      <details className="group">
        <summary
          className={`grid cursor-pointer list-none gap-5 py-6 md:py-7 ${ROW_GRID} [&::-webkit-details-marker]:hidden ${focusRingClass}`}
        >
          <div className="flex flex-col gap-1">
            <h3 id={titleId} className="nd-heading-xs scroll-mt-36 text-white">
              {milestone.title}
            </h3>
            <p className="text-sm text-nd-mid-em-text">
              {evidencedStatus(milestone, now)}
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
            <StageTrack
              stages={getStageEvidence(milestone.evidence)}
              current={currentStage}
            />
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
          Each workstream moves through five stages. A segment fills only once
          that stage has public evidence, and a later stage never fills in an
          earlier one. The pulsing dot marks the stage each workstream is in
          now. Open a row for owner, next step and evidence.
        </p>
      </div>
      <div>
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

export function QuantumCoverage() {
  return (
    <section
      id="coverage"
      aria-labelledby="coverage-title"
      className={sectionClass}
    >
      <Container className="flex flex-col gap-10">
        <SectionHeader
          id="coverage-title"
          title="Which keys and accounts are covered"
        >
          <p>
            Asset security does not treat every key the same way. “Covered in
            published design” describes the plan, not a live feature.
          </p>
        </SectionHeader>
        <ul className="grid gap-1 md:grid-cols-2">
          {QUANTUM_COVERAGE.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-xl bg-nd-border-light p-6 md:p-8"
            >
              <h3 className="nd-heading-xs text-white">{item.title}</h3>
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
      </Container>
    </section>
  );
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
          <SectionHeader id="milestones-title" title="Targets and progress">
            <p>
              Core developers are upgrading Solana’s cryptography to protect
              assets and consensus against future quantum threats.
            </p>
          </SectionHeader>
          <Timeline now={now} />
        </div>
        <Progress now={now} />
      </Container>
    </section>
  );
}
