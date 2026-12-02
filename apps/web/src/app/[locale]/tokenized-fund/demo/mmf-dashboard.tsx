"use client";

import { Link as ChromeLink } from "@solana-com/ui-chrome/link";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ABL_GATE,
  MMF_ADMIN,
  PROGRAM_NAMES,
  MMF_HOOK,
  PARTY_KEYS,
  PRESET,
  SHARE,
  TOKEN_ACL,
  type PartyKey,
} from "@/lib/mmf-demo/config";
import source from "@/lib/mmf-demo/programs-source.json";
import {
  STAGE_ACTIONS,
  type Run,
  type StageKey,
} from "@/lib/mmf-demo/solana/mmf";
import type { FundView } from "@/lib/mmf-demo/solana/state";
import type { TxRecord } from "@/lib/mmf-demo/svm/chain";
import { GUARDRAILS, PARTY_META, STAGES, type StageState } from "./demo-state";
import type { ChainStatus, Mode } from "./mmf-demo";

const captionClass = "font-brand-mono text-[10px] uppercase tracking-[0.12em]";
const focusClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nd-highlight-green";

function amount(value: bigint) {
  return (Number(value) / 10 ** SHARE.decimals).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
}
const short = (s: string) => `${s.slice(0, 4)}…${s.slice(-4)}`;

function Icon({
  d,
  className = "size-3.5",
}: {
  d: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
const ARROW_RIGHT = "M3 8h10M9 4l4 4-4 4";
const ARROW_LEFT = "M13 8H3M7 4L3 8l4 4";
const CHECK = "M3.5 8.5l3 3 6-7";

/** A shortened address that copies the full one. */
function AddressChip({
  value,
  light = false,
  label,
}: {
  value: string;
  light?: boolean;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      title={value}
      aria-label={`Copy ${label ?? "address"} ${value}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
        } catch {
          // Clipboard blocked; the full address is in the tooltip.
        }
      }}
      className={`inline-flex shrink-0 items-center gap-1 font-brand-mono text-[11px] underline-offset-4 hover:underline ${focusClass} ${light ? "text-black/70" : "text-nd-high-em-text"}`}
    >
      {copied ? "Copied" : short(value)}
    </button>
  );
}

/** Program name for an address in the logs. */
const programName = (id: string) => PROGRAM_NAMES[id] ?? short(id);

/** The call tree and logs of one transaction, as the in-browser chain recorded them. */
function TxDetails({ record }: { record: TxRecord | undefined }) {
  if (!record) return null;
  const calls = record.logs
    .map((l) => l.match(/^Program (\w+) invoke \[(\d+)\]$/))
    .filter(
      (m): m is RegExpMatchArray =>
        !!m && m[1] !== "ComputeBudget111111111111111111111111111111",
    )
    .map((m) => ({ program: programName(m[1]), depth: Number(m[2]) }));
  return (
    <div className="mt-1.5 rounded-lg border border-nd-border-light bg-black/40 p-2.5">
      <div className="flex flex-wrap justify-between gap-2 font-brand-mono text-[10px] text-nd-mid-em-text">
        <span
          className={
            record.ok ? "text-nd-highlight-green" : "text-nd-highlight-orange"
          }
        >
          {record.ok ? "Landed" : "Refused, nothing changed"}
        </span>
        <span>
          {record.unitsConsumed.toLocaleString("en-US")} compute units
        </span>
      </div>
      <div className="mt-2 space-y-0.5 font-brand-mono text-[10px] text-white">
        {calls.map((c, i) => (
          <div key={i} style={{ paddingLeft: (c.depth - 1) * 12 }}>
            {c.depth > 1 ? "↳ " : ""}
            {c.program}
          </div>
        ))}
      </div>
      <pre className="m-0 mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all border-t border-nd-border-light pt-2 font-brand-mono text-[9.5px] leading-relaxed text-nd-mid-em-text">
        {record.logs
          .map((l) =>
            l.replace(
              /Program (\w{32,44})/g,
              (_, id: string) => `Program ${programName(id)}`,
            ),
          )
          .join("\n")}
      </pre>
    </div>
  );
}

function TxLine({
  label,
  signature,
  getRecord,
  tone,
}: {
  label: ReactNode;
  signature: string;
  getRecord: (s: string) => TxRecord | undefined;
  tone: "ok" | "refused";
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`flex w-full flex-wrap items-start justify-between gap-x-2 text-left ${focusClass}`}
      >
        <span
          className={
            tone === "refused"
              ? "text-nd-highlight-orange"
              : "text-nd-mid-em-text"
          }
        >
          {label}
        </span>
        <span className="shrink-0 font-brand-mono text-[10px] text-white underline-offset-4 hover:underline">
          {open ? "Hide" : "Logs"}
        </span>
      </button>
      {open && <TxDetails record={getRecord(signature)} />}
    </div>
  );
}

function Bars({
  filled,
  total = 24,
  color,
  pulse,
}: {
  filled: number;
  total?: number;
  color: string;
  pulse?: boolean;
}) {
  return (
    <div
      className={`flex h-10 gap-[5px] sm:h-12 ${pulse ? "animate-pulse motion-reduce:animate-none" : ""}`}
      aria-hidden="true"
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-full min-w-0 flex-1 rounded-full transition-colors duration-500 motion-reduce:transition-none ${i < filled ? color : "bg-black/[0.13]"}`}
        />
      ))}
    </div>
  );
}

// ---- the fund ticket ------------------------------------------------------------------

// Each extension on the share mint, with its page in the developer docs.
const EXTENSION_DOCS = "/developers/docs/tokens/extensions";
const EXTENSIONS = [
  { label: "Transfer hook", slug: "transfer-hook" },
  { label: "Permanent delegate", slug: "permanent-delegate" },
  { label: "Frozen by default", slug: "default-state" },
  { label: "Pausable", slug: "pausable" },
  { label: "Permissioned burn", slug: "permissioned-burn" },
];
const extensionLinkClass =
  "rounded-sm text-black/70 underline decoration-black/30 underline-offset-[3px] transition-colors hover:text-black hover:decoration-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

function SharesCard({
  fund,
  stages,
}: {
  fund: FundView | null;
  stages: Record<StageKey, StageState>;
}) {
  const supply = fund?.supply ?? 0n;
  const h = fund?.holders;
  const total = 24;
  const share = (v: bigint) =>
    supply > 0n ? Math.round((Number(v) / Number(supply)) * total) : 0;
  const a = h ? share(h.investorA.balance) : 0;
  const b = h ? share(h.investorB.balance) : 0;
  const t = h
    ? Math.max(0, Math.min(total - a - b, share(h.issuer.balance)))
    : 0;
  const status = fund?.paused
    ? "Paused"
    : stages.launch.status === "complete"
      ? supply > 0n
        ? "Live"
        : "Launched, no shares yet"
      : stages.launch.status === "running"
        ? "Launching…"
        : "Not launched";
  return (
    <section
      aria-label="Fund shares"
      className="rounded-[16px] bg-white/[0.92] px-5 py-4 text-black sm:px-6 sm:py-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 font-brand text-[15px] font-normal tracking-[-0.02em]">
          Shares <span className="ml-1.5 text-black/50">/ Supply</span>
        </h3>
        <span className="flex items-center gap-1.5 text-[11px] text-black/65">
          <span
            className={`size-1.5 rounded-full ${fund?.paused ? "bg-nd-highlight-orange" : supply > 0n ? "bg-emerald-500" : "bg-black/30"}`}
            aria-hidden="true"
          />
          {status}
        </span>
      </div>
      <div className="mt-2 grid items-center gap-x-7 gap-y-4 sm:grid-cols-[1fr_1fr]">
        <div className="flex items-baseline gap-2.5 whitespace-nowrap">
          <span className="text-[clamp(40px,4.6vw,62px)] leading-none tracking-[-0.065em] tabular-nums">
            {amount(supply)}
          </span>
          <span className="text-[16px] tracking-[-0.03em]">{SHARE.symbol}</span>
        </div>
        <div>
          <div
            className="flex h-10 gap-[5px] sm:h-12"
            role="img"
            aria-label="How the supply is held"
          >
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className={`h-full min-w-0 flex-1 rounded-full transition-colors duration-500 motion-reduce:transition-none ${i < a ? "bg-nd-highlight-blue" : i < a + b ? "bg-nd-highlight-green" : i < a + b + t ? "bg-nd-highlight-lavendar" : "bg-black/[0.13]"}`}
              />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 font-brand-mono text-[10px] text-black/60">
            <span>A {h ? amount(h.investorA.balance) : "0"}</span>
            <span>B {h ? amount(h.investorB.balance) : "0"}</span>
            <span>Treasury {h ? amount(h.issuer.balance) : "0"}</span>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-black/[0.12] pt-3 text-[11px] text-black/55">
        {EXTENSIONS.map((x) => (
          <ChromeLink
            key={x.slug}
            href={`${EXTENSION_DOCS}/${x.slug}`}
            hrefLang="en"
            className={extensionLinkClass}
          >
            {x.label}
          </ChromeLink>
        ))}
        <ChromeLink
          href={EXTENSION_DOCS}
          hrefLang="en"
          className={`ml-auto text-[10px] ${extensionLinkClass}`}
        >
          Token-2022 extensions
        </ChromeLink>
      </div>
    </section>
  );
}

function HoldingsCard({ fund }: { fund: FundView | null }) {
  const supply = fund?.supply ?? 0n;
  const investors: Array<{ key: "investorA" | "investorB"; label: string }> = [
    { key: "investorA", label: "Investor A" },
    { key: "investorB", label: "Investor B" },
  ];
  return (
    <section
      aria-label="Investor holdings"
      className="rounded-[16px] bg-white/[0.92] px-5 py-4 text-black sm:px-6 sm:py-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 font-brand text-[15px] font-normal tracking-[-0.02em]">
          Holdings <span className="ml-1.5 text-black/50">/ Investors</span>
        </h3>
        <span className="text-[11px] text-black/65">
          Read from each token account
        </span>
      </div>
      <div className="mt-2 grid gap-y-4 sm:grid-cols-2 sm:divide-x sm:divide-black/[0.12]">
        {investors.map(({ key, label }, i) => {
          const h = fund?.holders[key];
          const balance = h?.balance ?? 0n;
          const pct =
            supply > 0n
              ? Math.round((Number(balance) / Number(supply)) * 100)
              : 0;
          return (
            <div
              key={key}
              className={i > 0 ? "sm:pl-7" : "sm:pr-7"}
              data-holding={key}
            >
              <div className="flex items-center gap-2 text-[13px] text-black/70">
                <span
                  className={`size-1.5 rounded-full ${PARTY_META[key].dotClass}`}
                  aria-hidden="true"
                />
                {label}
              </div>
              <div className="mt-1 flex items-baseline gap-2.5 whitespace-nowrap">
                <span className="text-[clamp(40px,4.6vw,62px)] leading-none tracking-[-0.065em] tabular-nums">
                  {amount(balance)}
                </span>
                <span className="text-[16px] tracking-[-0.03em]">
                  {SHARE.symbol}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-brand-mono text-[10px] text-black/60">
                <span>{pct}% of supply</span>
                <span>
                  {!h?.ataExists
                    ? "No account yet"
                    : `${h.allowlisted ? "Allowlisted" : "Not listed"} · ${h.frozen ? "Frozen" : "Thawed"}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CapCard({
  fund,
  stages,
}: {
  fund: FundView | null;
  stages: Record<StageKey, StageState>;
}) {
  const cap = fund?.rateCap ?? PRESET.rateCap;
  const used = fund?.investorAUsed ?? 0n;
  const refused = stages.transfer.events.some((e) => e.kind === "refused");
  const total = 20;
  const filled = Math.min(
    total,
    Math.round((Number(used) / Number(cap)) * total),
  );
  const clockMoved = stages.enforce.events.some((e) => e.kind === "clock");
  const status =
    clockMoved && used === 0n
      ? "Window reset by the 24 h fast-forward"
      : refused
        ? "Over-cap transfer refused"
        : used > 0n
          ? "Metered by the hook"
          : "No transfers yet";
  return (
    <section
      aria-label="Transfer cap"
      className="rounded-[16px] bg-white/[0.92] px-5 py-4 text-black sm:px-6 sm:py-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 font-brand text-[15px] font-normal tracking-[-0.02em]">
          Transfer cap{" "}
          <span className="ml-1.5 text-black/50">/ Investor A</span>
        </h3>
        <span className="flex items-center gap-1 text-[11px] text-black/65">
          {refused && <Icon d={CHECK} />}
          {status}
        </span>
      </div>
      <div className="mt-2 grid items-center gap-x-7 gap-y-4 sm:grid-cols-[1fr_1fr]">
        <div className="flex items-baseline gap-2.5 whitespace-nowrap">
          <span className="text-[clamp(40px,4.6vw,62px)] leading-none tracking-[-0.065em] tabular-nums">
            {amount(used)}
          </span>
          <span className="text-[16px] tracking-[-0.03em]">
            / {amount(cap)} {SHARE.symbol}
          </span>
        </div>
        <div>
          <Bars
            filled={filled}
            total={total}
            color="bg-nd-highlight-blue"
            pulse={stages.transfer.status === "running"}
          />
          <div className="mt-2 flex justify-between gap-2 font-brand-mono text-[10px] text-black/60">
            <span>Sent this window</span>
            <span>
              {fund?.rateWindow
                ? `${fund.rateWindow / 3600} h window`
                : "1 h window"}
            </span>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-black/[0.12] pt-3 text-[11px] text-black/55">
        <span>
          Token-2022 calls the hook on every transfer. Force transfers by the
          permanent delegate skip the cap.
        </span>
        <span className="text-[10px]">mmf_transfer_hook</span>
      </div>
    </section>
  );
}

function Guardrails({ stages }: { stages: Record<StageKey, StageState> }) {
  const held = GUARDRAILS.map((g) => {
    const e = stages[g.stage].events.find((x) => x.kind === "refused");
    return {
      ...g,
      step: STAGES.findIndex((s) => s.key === g.stage) + 1,
      error: e && e.kind === "refused" ? e.error : null,
    };
  });
  const count = held.filter((g) => g.error).length;
  return (
    <section
      aria-label="Guardrails"
      className="rounded-[16px] border border-nd-border-light bg-white/[0.035] px-5 py-5 sm:px-6"
    >
      <div className="flex items-start justify-between gap-6">
        <div>
          <h3 className="m-0 text-[17px] font-normal tracking-[-0.03em]">
            Every rule, tested by breaking it.
          </h3>
          <p className="m-0 mt-2 max-w-[520px] text-xs leading-relaxed text-nd-mid-em-text">
            Each step also attempts the thing its rule forbids. The programs
            refuse every attempt, and the run checks the reason.
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[42px] leading-none tracking-[-0.06em] tabular-nums">
            {count}/{GUARDRAILS.length}
          </div>
          <div className="mt-2 text-[10px] text-nd-mid-em-text">rules held</div>
        </div>
      </div>
      <ul className="m-0 mt-5 list-none divide-y divide-nd-border-light border-t border-nd-border-light p-0">
        {held.map((g) => (
          <li
            key={g.expected}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 text-xs"
          >
            <span className="flex min-w-0 items-baseline gap-2.5">
              <span className="shrink-0 rounded-full border border-nd-border-light px-1.5 py-0.5 font-brand-mono text-[10px] leading-none text-nd-mid-em-text">
                Step {String(g.step).padStart(2, "0")}
              </span>
              <span className={g.error ? "text-white" : "text-nd-mid-em-text"}>
                {g.rule}
              </span>
            </span>
            <span
              className={`flex items-center gap-1.5 font-brand-mono text-[10px] ${g.error ? "text-nd-highlight-green" : "text-nd-mid-em-text/70"}`}
            >
              {g.error ? (
                <Icon d={CHECK} className="size-3" />
              ) : (
                <span
                  className="size-1 rounded-full bg-current"
                  aria-hidden="true"
                />
              )}
              {g.error ? `Refused · ${g.error.name}` : g.expected}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Stats({
  fund,
  stages,
}: {
  fund: FundView | null;
  stages: Record<StageKey, StageState>;
}) {
  const jumped = stages.enforce.events.some((e) => e.kind === "clock");
  const time = fund
    ? new Date(fund.chainTime * 1000).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
  const items: Array<{ k: string; v: ReactNode; sub?: string }> = [
    { k: "Timelock delay", v: "24", sub: "h" },
    { k: "Chain clock", v: time, sub: jumped ? "+24 h" : undefined },
    {
      k: "Fund state",
      v: fund?.paused
        ? "Paused"
        : stages.launch.status === "complete"
          ? "Live"
          : "—",
    },
  ];
  return (
    <div className="grid rounded-[16px] border border-nd-border-light bg-white/[0.035] sm:grid-cols-3">
      {items.map((it, i) => (
        <div
          key={it.k}
          className={`px-5 py-4 ${i > 0 ? "border-t border-nd-border-light sm:border-l sm:border-t-0" : ""}`}
        >
          <div className={`${captionClass} text-nd-mid-em-text`}>{it.k}</div>
          <div className="mt-2 flex items-baseline gap-1.5 text-[23px] leading-none tracking-[-0.04em] tabular-nums">
            {it.v}
            {it.sub && (
              <span className="text-[12px] tracking-normal text-nd-mid-em-text">
                {it.sub}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function Balances({ fund }: { fund: FundView | null }) {
  const rows: Array<{
    key: "issuer" | "investorA" | "investorB";
    party: PartyKey;
    label: string;
  }> = [
    { key: "investorA", party: "investorA", label: "Investor A" },
    { key: "investorB", party: "investorB", label: "Investor B" },
    { key: "issuer", party: "issuer", label: "Issuer · Treasury" },
  ];
  return (
    <section aria-label="Holder balances" className="mt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className={`${captionClass} m-0 font-normal text-nd-mid-em-text`}>
          Token accounts
        </h3>
        <span className="text-[10px] text-nd-mid-em-text">
          Read from the chain after every step
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {rows.map(({ key, party, label }) => {
          const h = fund?.holders[key];
          const status = !h?.ataExists
            ? "No account"
            : h.frozen
              ? "Frozen"
              : "Thawed";
          return (
            <div
              key={key}
              className="rounded-[14px] border border-nd-border-light bg-white/[0.035] p-4"
            >
              <div className="mb-4 flex items-center gap-2 text-[13px]">
                <span
                  className={`size-1.5 rounded-full ${PARTY_META[party].dotClass}`}
                  aria-hidden="true"
                />
                {label}
              </div>
              <div className="font-brand-mono text-[10px] text-nd-mid-em-text">
                {SHARE.symbol}
              </div>
              <div className="m-0 mt-1 text-[26px] leading-none tracking-[-0.04em] tabular-nums">
                {h?.ataExists ? amount(h.balance) : "—"}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-nd-mid-em-text">
                <span
                  className={
                    h?.allowlisted ? "text-nd-highlight-green" : undefined
                  }
                >
                  {h?.allowlisted ? "Allowlisted" : "Not listed"}
                </span>
                <span
                  className={
                    h?.ataExists && h.frozen
                      ? "text-nd-highlight-orange"
                      : undefined
                  }
                >
                  {status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Accounts({ run }: { run: Run | null }) {
  const [open, setOpen] = useState(false);
  const rows: Array<{ label: string; value: string }> = [
    { label: "mmf_admin program", value: MMF_ADMIN },
    { label: "mmf_transfer_hook program", value: MMF_HOOK },
    { label: "Token ACL program (sRFC-37)", value: TOKEN_ACL },
    { label: "ABL gate program", value: ABL_GATE },
    ...(run
      ? [
          { label: "MMF mint", value: run.parties.mint.address as string },
          { label: "Allow list", value: run.listConfig as string },
          ...PARTY_KEYS.map((k) => ({
            label: PARTY_META[k].label,
            value: run.parties[k].address as string,
          })),
        ]
      : []),
  ];
  const commit = source.commit;
  return (
    <section className="mt-6 rounded-[14px] border border-nd-border-light">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-3 px-5 py-4 text-left ${focusClass}`}
      >
        <span className="flex items-baseline gap-3">
          <span className="text-sm">Onchain accounts & program source</span>
          <span className="text-[11px] text-nd-mid-em-text">
            {rows.length} accounts
          </span>
        </span>
        <span
          className={`text-base leading-none text-nd-mid-em-text transition-transform duration-200 ${open ? "rotate-45" : ""}`}
          aria-hidden="true"
        >
          +
        </span>
      </button>
      {open && (
        <div className="border-t border-nd-border-light px-5 pb-4">
          <dl className="m-0 divide-y divide-nd-border-light">
            {rows.map((r) => (
              <div
                key={r.label + r.value}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <dt className="text-xs text-nd-mid-em-text">{r.label}</dt>
                <dd className="m-0">
                  <AddressChip value={r.value} label={r.label} />
                </dd>
              </div>
            ))}
          </dl>
          {commit && (
            <p className="m-0 mt-3 text-[11px] leading-relaxed text-nd-mid-em-text">
              Programs built from{" "}
              <a
                href={`${source.repo}/tree/${commit}/${source.path}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-brand-mono text-white underline-offset-4 hover:underline ${focusClass}`}
              >
                solana-enterprise-training@{commit.slice(0, 7)}
              </a>
              . The demo rebuilds and retests whenever those programs change.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

// ---- the lifecycle -----------------------------------------------------------------------

function Lifecycle({
  stages,
  running,
  error,
  next,
  onRunNext,
  getRecord,
}: {
  stages: Record<StageKey, StageState>;
  running: boolean;
  error: string | null;
  /** In step-by-step mode, the action waiting for a click. */
  next: { key: StageKey; action: number } | null;
  onRunNext: () => void;
  getRecord: (signature: string) => TxRecord | undefined;
}) {
  const [expanded, setExpanded] = useState<StageKey | "none" | null>(null);
  const nextKey = next?.key ?? null;
  // When the next step changes, let it open on its own again.
  useEffect(() => setExpanded(null), [nextKey]);
  const completed = STAGES.filter(
    ({ key }) => stages[key].status === "complete",
  ).length;
  const auto =
    STAGES.find(
      ({ key }) =>
        stages[key].status === "running" || stages[key].status === "error",
    )?.key ??
    nextKey ??
    undefined;
  return (
    <aside
      aria-label="Fund lifecycle"
      className="self-start rounded-[16px] border border-nd-border-light bg-white/[0.035] p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="m-0 text-[18px] font-normal tracking-[-0.03em]">
          The fund lifecycle
        </h2>
        <span className="font-brand-mono text-xs text-nd-mid-em-text">
          {completed}
          <span className="text-nd-mid-em-text/60"> / {STAGES.length}</span>
        </span>
      </div>
      <div className="mb-6 flex gap-1.5" aria-hidden="true">
        {STAGES.map(({ key }) => (
          <span
            key={key}
            className={`h-1 flex-1 rounded-full ${stages[key].status === "complete" ? "bg-nd-highlight-green" : stages[key].status === "running" ? "animate-pulse bg-white motion-reduce:animate-none" : stages[key].status === "error" ? "bg-nd-highlight-orange" : stages[key].status === "partial" ? "bg-white/45" : "bg-white/15"}`}
          />
        ))}
      </div>
      <ol className="m-0 list-none p-0">
        {STAGES.map((stage, index) => {
          const state = stages[stage.key];
          const complete = state.status === "complete";
          const active = state.status === "running";
          const failed = state.status === "error";
          const isNext = nextKey === stage.key && !running;
          const isOpen =
            expanded === null ? auto === stage.key : expanded === stage.key;
          const meta = PARTY_META[stage.actor];
          return (
            <li
              key={stage.key}
              data-stage={stage.key}
              data-status={state.status}
              className="relative pb-5 last:pb-0"
            >
              {index < STAGES.length - 1 && (
                <div
                  className={`absolute bottom-0 left-[13px] top-7 w-px ${complete ? "bg-nd-highlight-green/30" : "bg-nd-border-prominent"}`}
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? "none" : stage.key)}
                aria-expanded={isOpen}
                className={`flex w-full gap-3 rounded-sm text-left ${focusClass}`}
              >
                <span
                  className={`relative grid size-7 shrink-0 place-items-center rounded-full border font-brand-mono text-[10px] ${complete ? "border-nd-highlight-green bg-nd-highlight-green text-black" : active ? "border-white bg-white text-black" : failed ? "border-nd-highlight-orange text-nd-highlight-orange" : isNext ? "border-white bg-nd-bg text-white" : "border-nd-border-prominent bg-nd-bg text-nd-mid-em-text"}`}
                >
                  {complete ? (
                    <Icon d={CHECK} className="size-4" />
                  ) : failed ? (
                    "!"
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>
                <span className="min-w-0 flex-1 pt-0.5">
                  <span
                    className={`block text-[13px] ${active || complete || isNext ? "text-white" : "text-nd-mid-em-text"}`}
                  >
                    {stage.title}
                  </span>
                  <span
                    className={`mt-1 flex items-center gap-1.5 text-[10px] ${meta.textClass}`}
                  >
                    <span
                      className={`size-1 rounded-full ${meta.dotClass}`}
                      aria-hidden="true"
                    />
                    {stage.actorLabel}
                  </span>
                </span>
                <span
                  className={`grid size-5 shrink-0 place-items-center text-base leading-none text-nd-mid-em-text transition-transform duration-200 ${isOpen ? "rotate-45" : ""}`}
                  aria-hidden="true"
                >
                  +
                </span>
              </button>
              {isOpen && (
                <div className="ml-10 mt-2">
                  <p className="m-0 text-xs leading-relaxed text-nd-mid-em-text">
                    {stage.description}
                  </p>
                  {active && state.events.length === 0 && (
                    <p className="mb-0 mt-2 text-[11px] text-white">Running…</p>
                  )}
                  <ul className="m-0 list-none p-0">
                    {state.events.map((e, i) => (
                      <li key={i} className="mt-2 text-[10px] leading-relaxed">
                        {e.kind === "tx" ? (
                          <TxLine
                            label={e.label}
                            signature={e.signature}
                            getRecord={getRecord}
                            tone="ok"
                          />
                        ) : e.kind === "refused" ? (
                          <TxLine
                            label={
                              <>
                                {e.label}
                                <span className="mt-0.5 block font-brand-mono text-nd-highlight-green">
                                  Refused · {e.error.name}
                                </span>
                              </>
                            }
                            signature={e.signature}
                            getRecord={getRecord}
                            tone="refused"
                          />
                        ) : (
                          <span className="block text-nd-highlight-gold">
                            {e.label}
                            <span className="mt-0.5 block font-brand-mono text-nd-mid-em-text">
                              The in-browser chain&apos;s clock moves; a real
                              cluster just waits
                            </span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {isNext && next && (
                    <ol
                      className="m-0 mt-3 list-none space-y-2 p-0"
                      aria-label="Actions in this step"
                    >
                      {STAGE_ACTIONS[stage.key].map((a, i) => {
                        if (i < next.action) return null;
                        if (i > next.action) {
                          return (
                            <li
                              key={a.label}
                              className="flex items-center gap-2 text-[11px] text-nd-mid-em-text/70"
                            >
                              <span
                                className={`size-1 rounded-full ${a.expect === "refusal" ? "bg-nd-highlight-orange/60" : "bg-white/30"}`}
                                aria-hidden="true"
                              />
                              Then: {a.label}
                            </li>
                          );
                        }
                        return (
                          <li key={a.label}>
                            <button
                              type="button"
                              onClick={onRunNext}
                              className={`inline-flex max-w-full items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5 text-left text-[12px] transition-colors ${focusClass} ${a.expect === "refusal" ? "border border-nd-highlight-orange/60 text-nd-highlight-orange hover:bg-nd-highlight-orange/10" : "bg-nd-cta text-black hover:bg-nd-highlight-green"}`}
                            >
                              <span>{a.label}</span>
                              <span
                                className={`grid size-6 shrink-0 place-items-center rounded-full ${a.expect === "refusal" ? "bg-nd-highlight-orange text-black" : "bg-black text-white"}`}
                              >
                                <Icon d={ARROW_RIGHT} className="size-3.5" />
                              </span>
                            </button>
                            {a.expect === "refusal" && (
                              <p className="m-0 mt-1.5 pl-4 font-brand-mono text-[10px] text-nd-highlight-orange/80">
                                Should be refused ·{" "}
                                {
                                  GUARDRAILS.find((g) => g.stage === stage.key)
                                    ?.expected
                                }
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                  {state.error && (
                    <p className="mb-0 mt-2 break-words text-xs text-nd-highlight-orange">
                      {state.error}
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-6 border-t border-nd-border-light pt-4 text-xs leading-relaxed text-nd-mid-em-text">
        {error
          ? "The run stopped at the highlighted step. Confirmed steps remain visible."
          : nextKey
            ? "Step by step: run each action when you are ready. White buttons should land; orange ones break the step's rule on purpose and should be refused."
            : running
              ? "Follow along as each party takes its turn. Select a step to see its transactions."
              : completed === STAGES.length
                ? "Every step is confirmed and every rule held. Select a step to revisit its transactions."
                : "One click runs all six steps against the real programs, in your browser."}
      </div>
    </aside>
  );
}

// ---- page ----------------------------------------------------------------------------------

function ChainNotice({ status }: { status: ChainStatus }) {
  if (status.state === "ready") return null;
  if (status.state === "loading") {
    return (
      <p
        role="status"
        className="mb-7 flex items-center gap-2 text-xs text-nd-mid-em-text"
      >
        <span
          className="size-3 animate-spin rounded-full border border-white/30 border-t-white motion-reduce:animate-none"
          aria-hidden="true"
        />
        Loading the Solana VM and the fund&apos;s programs into your browser…
      </p>
    );
  }
  return (
    <div
      role="alert"
      className="mb-7 rounded-[16px] border border-nd-highlight-orange/40 bg-nd-highlight-orange/[0.06] p-5"
    >
      <p className="m-0 text-sm">The in-browser chain could not start.</p>
      <p className="m-0 mt-1 break-words text-xs text-nd-mid-em-text">
        {status.message}
      </p>
    </div>
  );
}

export function MmfDashboard({
  chainStatus,
  mode,
  next,
  stages,
  running,
  finished,
  error,
  run,
  fund,
  getRecord,
  onRunAll,
  onStepByStep,
  onRunNext,
  onRunRest,
}: {
  chainStatus: ChainStatus;
  mode: Mode;
  next: { key: StageKey; action: number } | null;
  stages: Record<StageKey, StageState>;
  running: boolean;
  finished: boolean;
  error: string | null;
  run: Run | null;
  fund: FundView | null;
  getRecord: (signature: string) => TxRecord | undefined;
  onRunAll: () => void;
  onStepByStep: () => void;
  onRunNext: () => void;
  onRunRest: () => void;
}) {
  const [inspected, setInspected] = useState<PartyKey | null>(null);
  const activeStage = STAGES.find(
    ({ key }) =>
      stages[key].status === "running" || stages[key].status === "error",
  );
  const nextIndex = next ? STAGES.findIndex((s) => s.key === next.key) : -1;
  const nextStage = nextIndex >= 0 ? STAGES[nextIndex] : null;
  const nextActions = next ? STAGE_ACTIONS[next.key] : [];
  const nextAction = next ? nextActions[next.action] : null;
  const stepping = mode === "step" && nextStage !== null;
  const stepLabel = (i: number) => String(i + 1).padStart(2, "0");
  const selected =
    inspected ?? activeStage?.actor ?? nextStage?.actor ?? "issuer";
  const meta = PARTY_META[selected];
  const ready = chainStatus.state === "ready";
  const refusals = Object.values(stages)
    .flatMap((s) => s.events)
    .filter((e) => e.kind === "refused").length;
  const status = error
    ? "Run interrupted"
    : finished
      ? "Lifecycle complete"
      : running
        ? `${activeStage ? STAGES.find((s) => s.key === activeStage.key)?.title : "Preparing"}…`
        : nextAction
          ? `Next: ${nextAction.label}`
          : "Ready when you are";

  return (
    <div className="min-h-screen bg-nd-bg pt-7 font-brand text-nd-high-em-text sm:pt-9">
      <main className="mx-auto max-w-[1240px] px-5 pb-20 md:px-8 xl:px-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/solutions/tokenization"
            className={`inline-flex items-center gap-2 text-xs text-nd-mid-em-text hover:text-white ${focusClass}`}
          >
            <Icon d={ARROW_LEFT} />
            Tokenization
          </Link>
          <span
            className={`flex items-center gap-2 text-nd-mid-em-text ${captionClass}`}
          >
            <span
              className={`size-1.5 rounded-full ${ready ? "bg-nd-highlight-green" : "bg-nd-highlight-orange"}`}
              aria-hidden="true"
            />
            In-browser Solana VM
          </span>
        </div>

        <header className="flex flex-col justify-between gap-6 pb-8 pt-9 lg:flex-row lg:items-end lg:gap-10">
          <div>
            <p className={`${captionClass} m-0 mb-3 text-nd-mid-em-text`}>
              Tokenized money-market fund / Live demo
            </p>
            <h1 className="m-0 text-[clamp(38px,4.4vw,58px)] font-normal leading-[1.02] tracking-[-0.055em]">
              Compliance, built into the token.
            </h1>
            <p className="mb-0 mt-4 max-w-[620px] text-[15px] leading-relaxed text-nd-mid-em-text">
              Follow a fund share from launch to a timelocked compliance action.
              Every rule is enforced by Solana programs, and every rule is
              tested by trying to break it.
            </p>
          </div>
          <div className="shrink-0 lg:pb-1 lg:text-right">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:justify-end">
              <button
                type="button"
                onClick={() => {
                  setInspected(null);
                  if (stepping) onRunNext();
                  else onRunAll();
                }}
                disabled={running || !ready}
                className={`inline-flex h-12 w-full items-center justify-between rounded-full bg-nd-cta pl-6 pr-2 text-[13px] text-black transition-colors hover:bg-nd-highlight-green disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-nd-cta sm:w-auto ${focusClass}`}
              >
                {stepping && nextAction
                  ? running
                    ? `Running step ${stepLabel(nextIndex)}…`
                    : `Step ${stepLabel(nextIndex)}: ${nextAction.label}`
                  : running
                    ? "Running the lifecycle…"
                    : finished || error
                      ? "Run it again"
                      : "Run the demo"}
                <span className="ml-3 grid size-8 place-items-center rounded-full bg-black text-white">
                  {running ? (
                    <span
                      className="size-3.5 animate-spin rounded-full border border-white/30 border-t-white motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : (
                    <Icon d={ARROW_RIGHT} className="size-4" />
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInspected(null);
                  if (stepping) onRunRest();
                  else onStepByStep();
                }}
                disabled={running || !ready}
                className={`inline-flex h-12 w-full items-center justify-center rounded-full border border-nd-border-prominent px-6 text-[13px] text-white transition-colors hover:border-nd-border-hovered hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${focusClass}`}
              >
                {stepping ? "Run the rest" : "Step by step"}
              </button>
            </div>
            <p className="mb-0 mt-2.5 text-[11px] text-nd-mid-em-text">
              {stepping
                ? `Step ${nextIndex + 1} of ${STAGES.length}${nextActions.length > 1 ? ` · action ${(next?.action ?? 0) + 1} of ${nextActions.length}` : ""}${nextAction?.expect === "refusal" ? " · should be refused" : ""}`
                : "No wallet needed · Runs in your browser · Fast-forwards the clock"}
            </p>
          </div>
        </header>

        <ChainNotice status={chainStatus} />

        <section
          aria-label="Fund parties"
          className="mb-7 border-y border-nd-border-light py-5"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2
              className={`${captionClass} m-0 font-normal text-nd-mid-em-text`}
            >
              Meet the four parties
            </h2>
            <span className="text-[11px] text-nd-mid-em-text">
              Select a party to explore its role
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PARTY_KEYS.map((party) => {
              const m = PARTY_META[party];
              const isSelected = selected === party;
              return (
                <button
                  type="button"
                  key={party}
                  onClick={() => setInspected(party)}
                  aria-pressed={isSelected}
                  aria-controls="party-detail"
                  className={`min-w-0 rounded-xl border px-3.5 py-3.5 text-left transition-colors motion-reduce:transition-none sm:px-4 ${focusClass} ${isSelected ? m.selectedClass : "border-nd-border-light bg-white/[0.025] hover:border-nd-border-hovered"}`}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span className="flex items-center gap-2 text-[13px]">
                      <span
                        className={`size-1.5 shrink-0 rounded-full ${m.dotClass}`}
                        aria-hidden="true"
                      />
                      {m.label}
                    </span>
                    {running && activeStage?.actor === party && (
                      <span
                        className="size-1.5 shrink-0 animate-pulse rounded-full bg-white motion-reduce:animate-none"
                        aria-label="Active party"
                      />
                    )}
                  </span>
                  <span className="mt-1.5 block text-[11px] text-nd-mid-em-text">
                    {m.action}
                  </span>
                </button>
              );
            })}
          </div>
          <div
            id="party-detail"
            className="mt-4 flex min-h-[40px] flex-col justify-between gap-3 sm:flex-row sm:items-center"
            aria-live="polite"
          >
            <p className="m-0 max-w-[830px] text-xs leading-relaxed text-nd-mid-em-text">
              <span className={`${meta.textClass} mr-1`}>{meta.name}.</span>{" "}
              {meta.description}
            </p>
            {run ? (
              <AddressChip
                value={run.parties[selected].address}
                label={meta.label}
              />
            ) : (
              <span className="shrink-0 font-brand-mono text-[10px] text-nd-mid-em-text">
                Wallet created on run
              </span>
            )}
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <section aria-label="Fund ticket">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2
                  className={`${captionClass} m-0 font-normal text-nd-mid-em-text`}
                >
                  Fund ticket
                </h2>
                <span
                  role="status"
                  className={`flex items-center gap-1.5 text-[11px] ${error ? "text-nd-highlight-orange" : finished ? "text-nd-highlight-green" : "text-nd-mid-em-text"}`}
                >
                  <span
                    className={`size-1.5 rounded-full ${error ? "bg-nd-highlight-orange" : finished ? "bg-nd-highlight-green" : "bg-nd-mid-em-text"}`}
                    aria-hidden="true"
                  />
                  {status}
                  {refusals > 0 && !error && (
                    <span className="text-nd-mid-em-text">
                      {" "}
                      · {refusals} refused as expected
                    </span>
                  )}
                </span>
              </div>
              <div className="space-y-3">
                <SharesCard fund={fund} stages={stages} />
                <HoldingsCard fund={fund} />
                <CapCard fund={fund} stages={stages} />
                <Guardrails stages={stages} />
                <Stats fund={fund} stages={stages} />
              </div>
            </section>
            <Balances fund={fund} />
          </div>
          <Lifecycle
            stages={stages}
            running={running}
            error={error}
            next={next}
            onRunNext={onRunNext}
            getRecord={getRecord}
          />
        </div>

        <Accounts run={run} />

        <p className="mb-0 mt-8 text-center text-[11px] text-nd-mid-em-text">
          Runs entirely in your browser, executing the fund&apos;s real
          programs. MMF shares here are test tokens with no real-world value.
        </p>
      </main>
    </div>
  );
}
