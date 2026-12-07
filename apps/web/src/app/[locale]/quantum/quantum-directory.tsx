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
  SmartLink,
  SourceLinks,
  StatusChip,
  cardClass,
  focusRingClass,
  formatDate,
  labelClass,
} from "./quantum-shared";

type Entry = DirectoryEntry<QuantumSourceId>;
type QuantumCapability = Capability<QuantumSourceId>;

const entries: readonly Entry[] = QUANTUM_DIRECTORY;

const CATEGORIES = Object.keys(CATEGORY_LABELS) as DirectoryCategory[];

function CapabilityCard({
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
    <li className="flex flex-col gap-4 border-t border-nd-border-light pt-4">
      <div className="flex flex-col gap-1">
        <h4 className="font-medium text-white">{capability.name}</h4>
        <p className="text-sm leading-relaxed text-nd-mid-em-text">
          {capability.scope}
        </p>
      </div>

      <ul className="flex flex-wrap gap-2" aria-label="Status">
        <li>
          {labels.verification === "independentlyVerified" ? (
            <StatusChip tone="confirmed">
              Independently verified deployment
            </StatusChip>
          ) : (
            <StatusChip tone="unknown">Team-reported</StatusChip>
          )}
        </li>
        {labels.testedSuccessfully && (
          <li>
            <StatusChip tone="pending">Tested successfully</StatusChip>
          </li>
        )}
        <li>
          {labels.availableToUsers ? (
            <StatusChip tone="confirmed">Available to users</StatusChip>
          ) : (
            <StatusChip tone="unknown">Availability not established</StatusChip>
          )}
        </li>
        {freshness.needsReverification && (
          <li>
            <StatusChip tone="attention">
              Re-verification due. Last verified{" "}
              {formatDate(freshness.lastVerified)}
            </StatusChip>
          </li>
        )}
      </ul>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <dt className={labelClass}>Implementation</dt>
          <dd>{IMPLEMENTATION_LABELS[capability.implementation]}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className={labelClass}>Environment</dt>
          <dd>
            {ENVIRONMENT_LABELS[capability.environment]}
            {capability.environmentNote && (
              <span className="block text-nd-mid-em-text">
                {capability.environmentNote}
              </span>
            )}
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className={labelClass}>Current stage</dt>
          <dd>
            {capability.stage.status === "confirmed"
              ? STAGE_LABELS[capability.stage.value]
              : "Unconfirmed"}
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className={labelClass}>What it protects</dt>
          <dd className="text-nd-mid-em-text">{capability.protects}</dd>
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <dt className={labelClass}>Reported status</dt>
          <dd className="text-nd-mid-em-text">
            {capability.reportedBy.statement}
            <SourceLinks ids={[capability.reportedBy.sourceId]} />
          </dd>
        </div>
        {verification && (
          <div className="flex flex-col gap-1 sm:col-span-2">
            <dt className={labelClass}>Verification</dt>
            <dd className="text-nd-mid-em-text">
              {verification.verifier}, {formatDate(verification.date)}:{" "}
              <SmartLink href={verification.url}>
                {verification.check}
              </SmartLink>
            </dd>
          </div>
        )}
        <div className="flex flex-col gap-1 sm:col-span-2">
          <dt className={labelClass}>Evidence</dt>
          <dd>
            <ul className="flex flex-col gap-2">
              {capability.evidence.map((item) => (
                <li key={item.url} className="flex flex-col">
                  <span>
                    <span className="text-nd-mid-em-text">
                      {EVIDENCE_TYPE_LABELS[item.type]}:{" "}
                    </span>
                    <SmartLink href={item.url}>{item.label}</SmartLink>
                  </span>
                  {item.limitations && (
                    <span className="text-nd-mid-em-text">
                      {item.limitations}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>

      {freshness.conflict && (
        <p className="text-sm text-nd-highlight-gold">
          Sources disagree, under review: {freshness.conflict.note}
        </p>
      )}
      <p className="text-xs text-nd-mid-em-text">
        Last verified {formatDate(capability.lastVerified)}
      </p>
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
    <div className="flex flex-col gap-8">
      {featured.length > 0 && (
        <div className={`${cardClass} flex flex-col gap-3 p-6`}>
          <h3 className="nd-heading-xs text-white">Shipped on mainnet</h3>
          <ul className="flex flex-col gap-1 text-sm">
            {featured.map(({ entry, capability }) => (
              <li key={capability.id}>
                {entry.name}: {capability.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor={searchId} className={labelClass}>
            Search teams and products
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-nd-mid-em-text"
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. Squads, Falcon, vault"
              className={`h-12 w-full rounded-full border border-nd-border-prominent bg-transparent pl-11 pr-4 text-white placeholder:text-nd-mid-em-text ${focusRingClass}`}
            />
          </div>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className={`${labelClass} mb-2`}>Category</legend>
          <div className="flex flex-wrap gap-2">
            {(["all", ...CATEGORIES] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${focusRingClass} ${
                  category === item
                    ? "border-white bg-white text-black"
                    : "border-nd-border-light text-nd-mid-em-text hover:border-nd-border-hovered hover:text-white"
                }`}
              >
                {item === "all" ? "All" : CATEGORY_LABELS[item]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {results.length === 1
          ? "1 team shown"
          : `${results.length} teams shown`}
      </p>

      {results.length === 0 ? (
        <div className={`${cardClass} flex flex-col gap-2 p-6`}>
          <p className="font-medium text-white">No matching entries</p>
          <p className="text-sm leading-relaxed text-nd-mid-em-text">
            This directory lists only teams with published evidence. A team that
            is missing here may still be preparing; its readiness is unknown,
            not unsupported.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {results.map((entry) => (
            <li key={entry.id}>
              <article
                aria-labelledby={`directory-${entry.id}`}
                className={`${cardClass} flex h-full flex-col gap-4 p-6 md:p-8`}
              >
                <header className="flex items-center gap-4">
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
                <ul className="flex flex-col gap-4">
                  {entry.capabilities.map((capability) => (
                    <CapabilityCard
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
        <p className="text-sm text-nd-mid-em-text">
          No evidence recorded yet for:{" "}
          {emptyCategories.map((item) => CATEGORY_LABELS[item]).join(", ")}.
          That means unknown, not unsupported.
        </p>
      )}
    </div>
  );
}
