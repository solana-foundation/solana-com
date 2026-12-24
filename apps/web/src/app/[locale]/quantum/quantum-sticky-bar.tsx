"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown } from "@boxicons/react/ArrowDown";
import { Container } from "@/component-library/container";
import {
  getRemaining,
  getWholeDays,
  resolveCountdownTarget,
  type CountdownConfig,
} from "./quantum-countdown";
import { PulseDot, focusRingClass } from "./quantum-shared";

const pad2 = (value: number) => String(value).padStart(2, "0");

function formatCompact(remaining: number) {
  const seconds = Math.floor(remaining / 1000);
  return `${getWholeDays(remaining)}d ${pad2(Math.floor(seconds / 3600) % 24)}h ${pad2(
    Math.floor(seconds / 60) % 60,
  )}m ${pad2(seconds % 60)}s`;
}

type Props = {
  sections: readonly { href: string; label: string }[];
  countdown: CountdownConfig;
  /** Element holding the hero countdown. The bar's copy shows once it leaves. */
  heroId: string;
  /** Where the countdown links to. */
  href: string;
  /** What the countdown counts to, such as "to the asset security target". */
  label: string;
  /** Short enough for a phone, such as "Target date reached". */
  reachedLabel: string;
  /** The rest of the notice. Wide screens show it; others read it aloud. */
  reachedDetail: string;
};

/**
 * Section links that stay under the site header. Once the hero countdown
 * scrolls out of view, the same countdown appears at the end of the bar.
 */
export function QuantumStickyBar({
  sections,
  countdown,
  heroId,
  href,
  label,
  reachedLabel,
  reachedDetail,
}: Props) {
  const { date, time, timeZone } = countdown;
  const target = useMemo(
    () => resolveCountdownTarget({ date, time, timeZone }),
    [date, time, timeZone],
  );
  // Read from the clock after mount, so server and client markup agree.
  const [remaining, setRemaining] = useState<number | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry?.isIntersecting ?? true),
      // The site header and this bar cover about the top 120px of the
      // viewport, so a hero that is only behind them counts as gone.
      { rootMargin: "-120px 0px 0px 0px" },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [heroId]);

  const showCountdown = target !== null && !heroVisible;
  useEffect(() => {
    if (target === null || !showCountdown) return;
    const read = () => setRemaining(getRemaining(target, Date.now()));
    read();
    const interval = window.setInterval(read, 1000);
    return () => window.clearInterval(interval);
  }, [target, showCountdown]);

  const shown = showCountdown && remaining !== null;
  const reached = remaining === 0;
  const days = remaining === null ? 0 : getWholeDays(remaining);

  return (
    <div className="sticky top-14 z-40 border-b border-nd-border-light bg-nd-bg/85 backdrop-blur-xl">
      <Container className="flex items-center gap-3 py-2 md:py-3">
        <nav aria-label="On this page" className="min-w-0 flex-1">
          <ul className="-mx-1 m-0 flex list-none gap-1 overflow-x-auto p-1">
            {sections.map((section) => (
              <li key={section.href} className="shrink-0">
                <a
                  href={section.href}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-nd-border-light px-4 py-2 text-sm font-medium text-white transition-colors hover:border-nd-border-hovered hover:bg-nd-border-light ${focusRingClass}`}
                >
                  {section.label}
                  <ArrowDown
                    pack="filled"
                    className="!size-4 text-nd-highlight-green"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* Width, not display, changes, so the bar keeps its height. */}
        <a
          href={href}
          tabIndex={shown ? undefined : -1}
          aria-hidden={shown ? undefined : true}
          className={`flex min-h-11 shrink-0 items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full text-sm text-white no-underline transition-[max-width,opacity,padding] duration-300 hover:text-white motion-reduce:transition-none ${focusRingClass} ${
            shown
              ? "max-w-[32rem] border border-nd-border-prominent px-4 opacity-100 hover:border-nd-border-hovered"
              : "pointer-events-none max-w-0 px-0 opacity-0"
          }`}
        >
          {reached ? (
            <>
              <span className="font-medium">{reachedLabel}</span>
              <span className="hidden text-nd-mid-em-text xl:inline">
                {reachedDetail}
              </span>
              <span className="sr-only xl:hidden">{reachedDetail}</span>
            </>
          ) : (
            <>
              <PulseDot />
              <span aria-hidden="true" className="font-medium tabular-nums">
                {remaining === null ? "" : formatCompact(remaining)}
              </span>
              <span className="sr-only">
                {days} {days === 1 ? "day" : "days"}
              </span>
              <span className="hidden text-nd-mid-em-text xl:inline">
                {label}
              </span>
              <span className="sr-only xl:hidden">{label}</span>
            </>
          )}
        </a>
      </Container>
    </div>
  );
}
