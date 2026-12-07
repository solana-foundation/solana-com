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
  toIsoDate,
  type CoverageStatus,
  type Evidence,
  type IsoDate,
  type Milestone,
  type QuantumMilestoneId,
  type QuantumSourceId,
  type Sourced,
  type Track,
} from "@/data/quantum";
import { Container } from "@/component-library/container";
import {
  Disclosure,
  SectionHeader,
  SmartLink,
  SourceLinks,
  Status,
  fieldLabelClass,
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
        Active on mainnet since{" "}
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
  return <Status tone="pending">Not yet active on mainnet</Status>;
}

/* ── Roadmap ───────────────────────────────────────────────────────────── */

type RoadmapPoint = {
  key: string;
  date: IsoDate;
  when: string;
  title: string;
  kind: "done" | "today" | "target";
  detail: ReactNode;
};

function evidenceDate(id: QuantumMilestoneId, type: Evidence["type"]) {
  const item = getMilestone(id).evidence.find(
    (evidence) => evidence.type === type,
  );
  return item?.occurred ?? item?.published;
}

function getRoadmap(now: Date): RoadmapPoint[] {
  const points: RoadmapPoint[] = [];

  const txV1 = evidenceDate("transaction-v1", "activation");
  if (txV1) {
    points.push({
      key: "tx-v1",
      date: txV1,
      when: formatDate(txV1),
      title: "Larger transactions live on mainnet",
      kind: "done",
      detail: "Transaction v1 makes room for post-quantum signatures.",
    });
  }
  const prototype = evidenceDate("asset-security-mainnet", "testResult");
  if (prototype) {
    points.push({
      key: "prototype",
      date: prototype,
      when: formatDate(prototype),
      title: "Post-quantum prototype cluster runs",
      kind: "done",
      detail: "Every signature post-quantum, on a private test cluster.",
    });
  }
  const targets = [
    ["asset-security-mainnet", "Asset security on mainnet"],
    ["quantumglow", "Consensus on mainnet"],
  ] as const;
  for (const [id, title] of targets) {
    const milestone = getMilestone(id);
    if (milestone.target.status !== "confirmed") continue;
    points.push({
      key: milestone.id,
      date: milestone.target.value.lastDay,
      when: `Target: ${milestone.target.value.label}`,
      title,
      kind: "target",
      detail: <ActivationStatus milestone={milestone} now={now} />,
    });
  }

  const today = toIsoDate(now);
  const todayPoint: RoadmapPoint = {
    key: "today",
    date: today,
    when: "Today",
    title: "You are here",
    kind: "today",
    detail: (
      <a href="#today" className={inlineLinkClass}>
        See what to do today
      </a>
    ),
  };
  points.sort((a, b) => a.date.localeCompare(b.date));
  const index = points.findIndex((point) => point.date > today);
  points.splice(index === -1 ? points.length : index, 0, todayPoint);
  return points;
}

const DOT_CLASS: Record<RoadmapPoint["kind"], string> = {
  done: "bg-nd-highlight-green",
  today: "bg-nd-highlight-lavendar ring-4 ring-nd-highlight-lavendar/25",
  target: "border-2 border-white bg-nd-bg",
};

function Roadmap({ now }: { now: Date }) {
  const points = getRoadmap(now);
  return (
    <ol
      aria-label="Roadmap"
      className="grid gap-8 md:auto-cols-fr md:grid-flow-col md:gap-6"
    >
      {points.map((point, index) => (
        <li
          key={point.key}
          aria-current={point.kind === "today" ? "step" : undefined}
          className="relative flex flex-col gap-1.5 pl-8 md:pl-0 md:pt-10"
        >
          {index < points.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute left-[5px] top-4 h-[calc(100%+2rem)] w-px bg-nd-border-prominent md:left-3 md:top-[5px] md:h-px md:w-[calc(100%+1.5rem)]"
            />
          )}
          <span
            aria-hidden="true"
            className={`absolute left-0 top-1.5 size-3 rounded-full md:top-0 ${DOT_CLASS[point.kind]}`}
          />
          <span
            className={`text-sm ${point.kind === "today" ? "text-nd-highlight-lavendar" : "text-nd-mid-em-text"}`}
          >
            {point.when}
          </span>
          <span className="font-medium text-white">{point.title}</span>
          <span className="text-sm text-nd-mid-em-text">{point.detail}</span>
        </li>
      ))}
    </ol>
  );
}

/* ── Milestones ────────────────────────────────────────────────────────── */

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

const EVIDENCE_NOUNS: Record<Evidence["type"], [string, string]> = {
  specification: ["specification", "specifications"],
  code: ["code link", "code links"],
  testResult: ["test result", "test results"],
  securityReview: ["security review", "security reviews"],
  activation: ["activation record", "activation records"],
};

function evidenceSummary(evidence: readonly Evidence[]) {
  if (!evidence.length) return "None published yet";
  const counts = new Map<Evidence["type"], number>();
  for (const item of evidence) {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  const summary = [...counts]
    .map(
      ([type, count]) => `${count} ${EVIDENCE_NOUNS[type][count > 1 ? 1 : 0]}`,
    )
    .join(", ");
  return summary;
}

function EvidenceList({ evidence }: { evidence: readonly Evidence[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {evidence.map((item) => (
        <li key={item.url + item.label} className="flex flex-col gap-1 text-sm">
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

function MilestoneRow({
  milestone,
  now,
}: {
  milestone: QuantumMilestone;
  now: Date;
}) {
  const titleId = `milestone-${milestone.id}`;
  const review = getReviewState(milestone.evidence);
  const freshness = getFreshness(milestone, QUANTUM_REVIEW_POLICY, now);
  return (
    <article
      aria-labelledby={titleId}
      className="grid gap-6 border-t border-nd-border-light py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
    >
      <div className="flex flex-col gap-3">
        <h4 id={titleId} className="nd-heading-xs text-white">
          {milestone.title}
        </h4>
        <p className="leading-relaxed text-nd-mid-em-text">
          {milestone.protects}
        </p>
        <p className="text-sm text-white">
          <ActivationStatus milestone={milestone} now={now} />
        </p>
        {freshness.needsReverification && (
          <p className="text-sm text-nd-highlight-gold">
            <Status tone="attention">
              Re-verification due. Last verified{" "}
              {formatDate(freshness.lastVerified)}
            </Status>
          </p>
        )}
        {freshness.conflict && (
          <p className="text-sm text-nd-highlight-gold">
            Sources disagree, under review: {freshness.conflict.note}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
          <Fact label="Owner">
            <SourcedValue field={milestone.owner} render={(value) => value} />
          </Fact>
          <Fact label="Target date">
            <SourcedValue
              field={milestone.target}
              render={(value) => value.label}
            />
          </Fact>
          <Fact label="Current stage">
            <SourcedValue
              field={milestone.stage}
              render={(value) => STAGE_LABELS[value]}
            />
          </Fact>
          <Fact label="Evidence">{evidenceSummary(milestone.evidence)}</Fact>
          <Fact label="Security review">
            {review.kind === "available" ? "Published" : "None published"}
          </Fact>
          <Fact label="Last updated">{formatDate(milestone.lastUpdated)}</Fact>
          <div className="col-span-2 sm:col-span-3">
            <Fact label="Next step">
              <SourcedValue
                field={milestone.nextStep}
                render={(value) => value}
              />
            </Fact>
          </div>
        </dl>

        <Disclosure summary="Evidence and full details">
          <div className="flex flex-col gap-6 border-l border-nd-border-prominent pl-5">
            {milestone.evidence.length > 0 && (
              <EvidenceList evidence={milestone.evidence} />
            )}
            <dl className="flex flex-col gap-4">
              <Fact label="About">{milestone.summary}</Fact>
              {milestone.stageNote && (
                <Fact label="About the stage">{milestone.stageNote}</Fact>
              )}
              <Fact label="Does not cover">{milestone.doesNotCover}</Fact>
              <Fact label="Complete when">
                <ul className="list-disc pl-4">
                  {milestone.completionConditions.map((condition) => (
                    <li key={condition}>{condition}</li>
                  ))}
                </ul>
              </Fact>
              <Fact label="Sources checked">
                {formatDate(milestone.lastVerified)}
              </Fact>
            </dl>
          </div>
        </Disclosure>
      </div>
    </article>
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
      <ul className="grid gap-x-12 md:grid-cols-2">
        {QUANTUM_COVERAGE.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-2 border-t border-nd-border-light py-5"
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

/* ── Section ───────────────────────────────────────────────────────────── */

const TRACK_ORDER: Track[] = ["assets", "ecosystem", "consensus"];

const TRACK_INTROS: Record<Track, string> = {
  assets: "Protects accounts and the assets in them.",
  ecosystem:
    "Support in individual wallets, apps, exchanges and custodians, tracked separately from protocol activation.",
  consensus:
    "Protects the signatures validators use to agree on blocks. Separate from key registration.",
};

export function QuantumDashboard({ now }: { now: Date }) {
  return (
    <section
      id="milestones"
      aria-labelledby="milestones-title"
      className={sectionClass}
    >
      <Container className="flex flex-col gap-16 md:gap-20">
        <div className="flex flex-col gap-12">
          <SectionHeader id="milestones-title" title="The roadmap">
            <p>
              Dates are development targets, not guarantees and not deadlines
              for holders. A status changes only when a dated source confirms
              it.
            </p>
          </SectionHeader>
          <Roadmap now={now} />
        </div>

        {TRACK_ORDER.map((track) => (
          <div key={track} className="flex flex-col gap-4">
            <div className="flex max-w-[720px] flex-col gap-2">
              <h3 className="nd-heading-m text-white">{TRACK_LABELS[track]}</h3>
              <p className="text-nd-mid-em-text">{TRACK_INTROS[track]}</p>
            </div>
            <div>
              {milestones
                .filter((milestone) => milestone.track === track)
                .map((milestone) => (
                  <MilestoneRow
                    key={milestone.id}
                    milestone={milestone}
                    now={now}
                  />
                ))}
            </div>
            {track === "assets" && (
              <div className="pt-8">
                <Coverage />
              </div>
            )}
          </div>
        ))}

        <Disclosure summary="How progress stages are defined">
          <div className="flex max-w-[960px] flex-col gap-4">
            <p className="text-sm text-nd-mid-em-text">
              A stage names the current work. It does not mean every earlier
              stage is finished, so security review and mainnet status are shown
              separately.
            </p>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {(Object.keys(STAGE_LABELS) as (keyof typeof STAGE_LABELS)[]).map(
                (stage) => (
                  <div key={stage} className="flex flex-col gap-1">
                    <dt className="text-sm font-medium text-white">
                      {STAGE_LABELS[stage]}
                    </dt>
                    <dd className="text-sm text-nd-mid-em-text">
                      {STAGE_DEFINITIONS[stage]}
                    </dd>
                  </div>
                ),
              )}
            </dl>
          </div>
        </Disclosure>
      </Container>
    </section>
  );
}
