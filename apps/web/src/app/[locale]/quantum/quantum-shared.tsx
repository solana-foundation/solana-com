import type { ComponentType, ReactNode, SVGProps } from "react";
import { AlertTriangle } from "@boxicons/react/AlertTriangle";
import { CheckCircle } from "@boxicons/react/CheckCircle";
import { CircleDashed } from "@boxicons/react/CircleDashed";
import { Hourglass } from "@boxicons/react/Hourglass";
import {
  QUANTUM_SOURCES,
  type IsoDate,
  type QuantumSourceId,
} from "@/data/quantum";

export const eyebrowClass =
  "font-brand-mono text-xs uppercase tracking-[0.2em] text-nd-mid-em-text";

export const labelClass =
  "font-brand-mono text-[11px] uppercase tracking-[0.12em] text-nd-mid-em-text";

export const sectionClass =
  "scroll-mt-24 border-b border-nd-border-light py-16 md:py-24";

export const cardClass =
  "rounded-2xl border border-nd-border-prominent bg-white/[0.03]";

export const focusRingClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const inlineLinkClass = `underline decoration-nd-border-hovered underline-offset-4 transition-colors hover:text-nd-highlight-lavendar hover:decoration-nd-highlight-lavendar ${focusRingClass}`;

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: IsoDate) {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}

export function isExternal(href: string) {
  return /^https?:\/\//.test(href);
}

export function SmartLink({
  href,
  children,
  className = inlineLinkClass,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  if (!isExternal(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function SourceLinks({
  ids,
  label = "Source",
}: {
  ids: readonly QuantumSourceId[];
  label?: string;
}) {
  if (!ids.length) return null;
  return (
    <p className="text-xs leading-relaxed text-nd-mid-em-text">
      {ids.length > 1 ? `${label}s` : label}:{" "}
      {ids.map((id, index) => {
        const source = QUANTUM_SOURCES[id];
        const published =
          "published" in source ? `, ${formatDate(source.published)}` : "";
        return (
          <span key={id}>
            {index > 0 && "; "}
            <SmartLink href={source.url}>
              {source.publisher}
              {published}
            </SmartLink>
          </span>
        );
      })}
    </p>
  );
}

export type StatusTone = "confirmed" | "pending" | "unknown" | "attention";

const TONES: Record<
  StatusTone,
  { className: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }
> = {
  confirmed: {
    className: "border-nd-highlight-green/40 text-nd-highlight-green",
    Icon: CheckCircle,
  },
  pending: {
    className: "border-nd-highlight-blue/40 text-nd-highlight-blue",
    Icon: Hourglass,
  },
  unknown: {
    className: "border-nd-border-hovered text-nd-mid-em-text",
    Icon: CircleDashed,
  },
  attention: {
    className: "border-nd-highlight-gold/40 text-nd-highlight-gold",
    Icon: AlertTriangle,
  },
};

/** Status chip. The text carries the meaning; icon and colour only repeat it. */
export function StatusChip({
  tone,
  children,
}: {
  tone: StatusTone;
  children: ReactNode;
}) {
  const { className, Icon } = TONES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${className}`}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {children}
    </span>
  );
}

export function SectionHeader({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex max-w-[860px] flex-col gap-4">
      <p className={eyebrowClass}>{eyebrow}</p>
      <h2 id={id} className="nd-heading-l">
        {title}
      </h2>
      {children && (
        <div className="nd-body-l text-nd-mid-em-text">{children}</div>
      )}
    </div>
  );
}
