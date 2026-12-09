"use client";

import { useId, useMemo, useState } from "react";
import { Search } from "@boxicons/react/Search";
import {
  CATEGORY_LABELS,
  ENVIRONMENT_LABELS,
  EVIDENCE_TYPE_LABELS,
  IMPLEMENTATION_LABELS,
  QUANTUM_DIRECTORY,
  QUANTUM_REVIEW_POLICY,
  STAGE_LABELS,
  filterDirectory,
  getCapabilityLabels,
  getFreshness,
  isFeaturedShipped,
  type Capability,
  type DirectoryCategory,
  type DirectoryEntry,
  type QuantumSourceId,
} from "@/data/quantum";
import {
  Disclosure,
  LinkPill,
  SmartLink,
  Status,
  fieldLabelClass,
  focusRingClass,
  formatDate,
} from "./quantum-shared";
import { SourceLinks } from "./quantum-sources";

type Entry = DirectoryEntry<QuantumSourceId>;
type QuantumCapability = Capability<QuantumSourceId>;

const entries: readonly Entry[] = QUANTUM_DIRECTORY;

const CATEGORIES = Object.keys(CATEGORY_LABELS) as DirectoryCategory[];

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className={fieldLabelClass}>{label}</dt>
      <dd className="text-sm leading-relaxed text-white">{children}</dd>
    </div>
  );
}

function CapabilityRow({
  capability,
  now,
}: {
  capability: QuantumCapability;
  now: Date;
}) {
  const labels = getCapabilityLabels(capability);
  const freshness = getFreshness(capability, QUANTUM_REVIEW_POLICY, now);
  const verification = capability.independentVerification;
  return (
    <li className="flex flex-col gap-3 border-t border-white/10 py-5">
      <div className="flex flex-col gap-1">
        <h4 className="font-medium text-white">{capability.name}</h4>
        <p className="text-sm leading-relaxed text-nd-mid-em-text">
          {capability.scope}
        </p>
      </div>

      <ul
        aria-label="Status"
        className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-white"
      >
        <li>
          {labels.verification === "independentlyVerified" ? (
            <Status tone="confirmed">Independently verified deployment</Status>
          ) : (
            <Status tone="unknown">Team-reported</Status>
          )}
        </li>
        {labels.testedSuccessfully && (
          <li>
            <Status tone="pending">Tested successfully</Status>
          </li>
        )}
        <li>
          {labels.availableToUsers ? (
            <Status tone="confirmed">Available to users</Status>
          ) : (
            <Status tone="unknown">Availability not established</Status>
          )}
        </li>
        <li className="text-nd-mid-em-text">
          {ENVIRONMENT_LABELS[capability.environment]}
        </li>
      </ul>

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

      <Disclosure summary="Evidence and details">
        <dl className="flex flex-col gap-4 border-l border-nd-border-prominent pl-5">
          <Detail label="What it protects">{capability.protects}</Detail>
          <Detail label="Implementation">
            {IMPLEMENTATION_LABELS[capability.implementation]}
            {capability.stage.status === "confirmed" &&
              `, current stage: ${STAGE_LABELS[capability.stage.value]}`}
          </Detail>
          {capability.environmentNote && (
            <Detail label="Environment">{capability.environmentNote}</Detail>
          )}
          <Detail label="Reported status">
            <span className="flex flex-col gap-1">
              <span>{capability.reportedBy.statement}</span>
              <SourceLinks ids={[capability.reportedBy.sourceId]} />
            </span>
          </Detail>
          {verification && (
            <Detail label="Verification">
              <span className="flex flex-col items-start gap-1.5">
                <LinkPill href={verification.url}>
                  {verification.check}
                </LinkPill>
                <span className="text-nd-mid-em-text">
                  {verification.verifier}, {formatDate(verification.date)}
                </span>
              </span>
            </Detail>
          )}
          <Detail label="Evidence">
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {capability.evidence.map((item) => (
                <li
                  key={item.url}
                  className="flex flex-col items-start gap-1.5"
                >
                  <LinkPill href={item.url}>{item.label}</LinkPill>
                  <span className="text-nd-mid-em-text">
                    {EVIDENCE_TYPE_LABELS[item.type]}
                    {item.limitations && `. ${item.limitations}`}
                  </span>
                </li>
              ))}
            </ul>
          </Detail>
          <Detail label="Last verified">
            {formatDate(capability.lastVerified)}
          </Detail>
        </dl>
      </Disclosure>
    </li>
  );
}

export function QuantumDirectory({
  logos,
  today,
}: {
  /** Entry id → logo src, resolved on the server. */
  logos: Readonly<Record<string, string>>;
  today: string;
}) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DirectoryCategory | "all">("all");
  const now = useMemo(() => new Date(`${today}T00:00:00Z`), [today]);

  const results = useMemo(
    () => filterDirectory(entries, { query, category }),
    [query, category],
  );
  const featured = entries.flatMap((entry) =>
    entry.capabilities
      .filter(isFeaturedShipped)
      .map((capability) => ({ entry, capability })),
  );
  const emptyCategories = CATEGORIES.filter(
    (item) => !entries.some((entry) => entry.category === item),
  );

  return (
    <div className="flex flex-col gap-10">
      {featured.length === 0 && (
        <p className="max-w-[720px] text-sm text-nd-mid-em-text">
          Shipped capabilities are featured here once a deployment on mainnet is
          independently verified. None is yet.
        </p>
      )}
      {featured.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="nd-heading-xs text-white">Shipped on mainnet</h3>
          <ul className="flex flex-col gap-1 text-sm">
            {featured.map(({ entry, capability }) => (
              <li key={capability.id}>
                <Status tone="confirmed">
                  {entry.name}: {capability.name}
                </Status>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-4">
        <label htmlFor={searchId} className="sr-only">
          Search teams and products
        </label>
        <div className="relative max-w-[560px]">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-nd-mid-em-text"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search teams and products"
            className={`h-12 w-full rounded-full border border-nd-border-prominent bg-transparent pl-11 pr-4 text-white placeholder:text-nd-mid-em-text ${focusRingClass}`}
          />
        </div>
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-1"
        >
          {(["all", ...CATEGORIES] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${focusRingClass} ${
                category === item
                  ? "border-nd-border-hovered bg-white/5 text-white"
                  : "border-transparent text-nd-mid-em-text hover:text-white"
              }`}
            >
              {item === "all" ? "All" : CATEGORY_LABELS[item]}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {results.length === 1
          ? "1 team shown"
          : `${results.length} teams shown`}
      </p>

      {results.length === 0 ? (
        <div className="flex max-w-[640px] flex-col gap-2 border-t border-nd-border-light pt-6">
          <p className="font-medium text-white">No matching entries</p>
          <p className="text-sm leading-relaxed text-nd-mid-em-text">
            This directory lists only teams with published evidence. A team that
            is missing here may still be preparing; its readiness is unknown,
            not unsupported.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-12">
          {results.map((entry) => (
            <li key={entry.id}>
              <article
                aria-labelledby={`directory-${entry.id}`}
                className="grid gap-4 rounded-xl bg-nd-border-light p-6 md:p-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12"
              >
                <header className="flex items-center gap-4 self-start lg:pt-5">
                  {logos[entry.id] ? (
                    <img
                      src={logos[entry.id]}
                      alt=""
                      className="size-10 rounded-lg bg-white/5 object-contain p-1"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex size-10 items-center justify-center rounded-lg bg-white/5 font-medium text-white"
                    >
                      {entry.name.charAt(0)}
                    </span>
                  )}
                  <div className="flex flex-col">
                    <h3
                      id={`directory-${entry.id}`}
                      className="nd-heading-xs text-white"
                    >
                      <SmartLink href={entry.url}>{entry.name}</SmartLink>
                    </h3>
                    <p className="text-sm text-nd-mid-em-text">
                      {CATEGORY_LABELS[entry.category]}
                    </p>
                  </div>
                </header>
                <ul>
                  {entry.capabilities.map((capability) => (
                    <CapabilityRow
                      key={capability.id}
                      capability={capability}
                      now={now}
                    />
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ul>
      )}

      {emptyCategories.length > 0 && (
        <p className="max-w-[720px] text-sm text-nd-mid-em-text">
          No evidence recorded yet for{" "}
          {emptyCategories
            .map((item) => CATEGORY_LABELS[item].toLowerCase())
            .join(", ")}
          . That means unknown, not unsupported.
        </p>
      )}
    </div>
  );
}
