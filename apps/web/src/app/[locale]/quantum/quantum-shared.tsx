import type { ReactNode } from "react";
import { useLocale } from "next-intl";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { ChevronDown } from "@boxicons/react/ChevronDown";
import type { IsoDate } from "@/data/quantum";

/** `scroll-mt` clears the site header and the sticky section bar. */
export const sectionClass = "scroll-mt-32 py-16 md:py-24 xl:py-32";

/** Small sentence-case label for a field. */
export const fieldLabelClass = "text-sm text-nd-mid-em-text";

export const focusRingClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nd-highlight-lavendar";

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

/** Preserve the visitor's chosen language across a full load into Media. */
export function localizeInternalHref(href: string, locale: string) {
  if (locale === "en" || !href.startsWith("/") || href.startsWith("//")) {
    return href;
  }
  if (href === `/${locale}` || href.startsWith(`/${locale}/`)) return href;
  return `/${locale}${href}`;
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
  const locale = useLocale();
  if (!isExternal(href)) {
    return (
      <a href={localizeInternalHref(href, locale)} className={className}>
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

/** A link as a discrete, tappable pill. External links carry an arrow. */
export function LinkPill({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const locale = useLocale();
  const external = isExternal(href);
  return (
    <a
      href={localizeInternalHref(href, locale)}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={`group inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border border-nd-border-prominent px-4 py-2 text-left text-sm font-medium leading-snug text-white no-underline transition-colors hover:border-nd-border-hovered hover:bg-nd-border-light hover:text-white ${focusRingClass}`}
    >
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
      {external && (
        <>
          <ArrowUpRight
            className="size-4 shrink-0 text-nd-mid-em-text transition-colors group-hover:text-white"
            aria-hidden="true"
          />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </a>
  );
}

/** A wrapping row of link pills, in place of a comma-separated sentence. */
export function LinkPillList({
  links,
  label,
}: {
  links: readonly { label: string; url: string }[];
  label?: string;
}) {
  return (
    <ul aria-label={label} className="m-0 flex list-none flex-wrap gap-2 p-0">
      {links.map((link) => (
        <li key={link.url} className="max-w-full">
          <LinkPill href={link.url}>{link.label}</LinkPill>
        </li>
      ))}
    </ul>
  );
}

export type StatusTone = "confirmed" | "pending" | "unknown" | "attention";

const DOTS: Record<StatusTone, string> = {
  confirmed: "bg-nd-highlight-green",
  pending: "bg-nd-highlight-lavendar",
  unknown: "border border-nd-mid-em-text",
  attention: "bg-nd-highlight-gold",
};

/** Status as text with a small dot. The words carry the meaning. */
export function Status({
  tone,
  children,
}: {
  tone: StatusTone;
  children: ReactNode;
}) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <span
        aria-hidden="true"
        className={`inline-block size-2 shrink-0 translate-y-[-1px] rounded-full ${DOTS[tone]}`}
      />
      <span>{children}</span>
    </span>
  );
}

/** A dot with a slow pulse: "this is where things are now". */
export function PulseDot({
  colorClass = "bg-nd-highlight-lavendar",
  sizeClass = "size-2.5",
}: {
  colorClass?: string;
  sizeClass?: string;
}) {
  return (
    <span aria-hidden="true" className={`relative inline-flex ${sizeClass}`}>
      <span
        className={`absolute inset-0 rounded-full opacity-75 motion-safe:animate-ping ${colorClass}`}
      />
      <span className={`relative rounded-full ${sizeClass} ${colorClass}`} />
    </span>
  );
}

export function SectionHeader({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="max-w-3xl">
      <h2 id={id} className="nd-heading-l">
        {title}
      </h2>
      {children && (
        <div className="nd-body-xl !mt-5 text-nd-mid-em-text md:!mt-6">
          {children}
        </div>
      )}
    </header>
  );
}

/** Native disclosure for secondary detail; works without JavaScript. */
export function Disclosure({
  summary,
  children,
}: {
  summary: ReactNode;
  children: ReactNode;
}) {
  return (
    <details className="group">
      <summary
        className={`inline-flex cursor-pointer list-none items-center gap-1.5 rounded text-sm text-nd-mid-em-text transition-colors hover:text-white [&::-webkit-details-marker]:hidden ${focusRingClass}`}
      >
        {summary}
        <ChevronDown
          className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      <div className="pt-4">{children}</div>
    </details>
  );
}
