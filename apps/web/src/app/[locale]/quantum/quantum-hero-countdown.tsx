"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  createCountdownFormatter,
  getRemaining,
  getWholeDays,
  resolveCountdownTarget,
  type CountdownConfig,
  type CountdownFormat,
} from "./quantum-countdown";

const CLOCK: CountdownFormat = { kind: "clock" };

type Props = CountdownConfig & {
  /** Short line under the countdown saying what it counts to. */
  label?: string;
  /** Replaces the label once the target time is reached. */
  reachedLabel?: string;
  /** Drawn in the field in place of the zeros after the target time. */
  completionMessage?: string;
  className?: string;
};

/**
 * Hero countdown for /quantum. The numerals are drawn by the WebGL scene in
 * `quantum-countdown-field`, which loads after the hero text. Screen readers
 * get the day count as text, updated only when it changes. Without WebGL the
 * countdown falls back to plain text.
 */
export function QuantumHeroCountdown({
  date,
  time,
  timeZone,
  format = CLOCK,
  label,
  reachedLabel,
  completionMessage,
  className = "",
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const target = useMemo(
    () => resolveCountdownTarget({ date, time, timeZone }),
    [date, time, timeZone],
  );
  // Read from the clock after mount, so server and client markup agree.
  const [remaining, setRemaining] = useState<number | null>(null);
  const [fallback, setFallback] = useState(false);
  const formatKey = format.kind === "single" ? format.unit : "clock";

  useEffect(() => {
    const mount = mountRef.current;
    if (target === null || !mount) return;

    const read = () => getRemaining(target, Date.now());
    const formatRemaining = createCountdownFormatter(
      formatKey === "clock" ? CLOCK : { kind: "single", unit: formatKey },
      read(),
    );
    setRemaining(read());
    const interval = window.setInterval(() => setRemaining(read()), 1000);

    let disposed = false;
    let dispose: (() => void) | undefined;
    // three.js loads after the hero text, and only in the browser.
    import("./quantum-countdown-field")
      .then(({ createCountdownField }) => {
        if (disposed) return;
        const field = createCountdownField(
          mount,
          () => {
            const left = read();
            return {
              text: formatRemaining(left),
              complete: left === 0,
              completionMessage,
            };
          },
          {
            reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
              .matches,
          },
        );
        if (field) dispose = field.dispose;
        else setFallback(true);
      })
      .catch(() => setFallback(true));

    return () => {
      disposed = true;
      window.clearInterval(interval);
      dispose?.();
    };
  }, [target, formatKey, completionMessage]);

  if (target === null) {
    return (
      <p
        role="alert"
        className={`rounded-xl border border-nd-border-light p-6 text-sm leading-relaxed text-nd-mid-em-text ${className}`}
      >
        Countdown not configured. Set a valid target date (YYYY-MM-DD), time
        (HH:MM) and IANA time zone.
      </p>
    );
  }

  const reached = remaining === 0;
  const days = remaining === null ? null : getWholeDays(remaining);
  const fallbackText =
    remaining === null
      ? ""
      : createCountdownFormatter(format, remaining)(remaining);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div
        ref={mountRef}
        className="relative -mx-[6%] aspect-[4/3] w-[112%] max-w-none sm:aspect-[16/9] xl:aspect-[5/4]"
      >
        {fallback && (
          <p
            aria-hidden="true"
            className="absolute inset-0 m-0 flex items-center justify-center text-[clamp(2rem,9vw,4rem)] font-light tabular-nums tracking-[-0.02em] text-white xl:text-[3.5rem]"
          >
            {reached && completionMessage ? completionMessage : fallbackText}
          </p>
        )}
      </div>
      {days !== null && (
        <p className="sr-only">
          {reached
            ? "The target date has been reached."
            : `${days} ${days === 1 ? "day" : "days"} to the target date.`}
        </p>
      )}
      {(label || reachedLabel) && (
        <p className="m-0 max-w-sm text-center text-sm leading-relaxed text-nd-mid-em-text">
          {reached ? (reachedLabel ?? label) : label}
        </p>
      )}
    </div>
  );
}
