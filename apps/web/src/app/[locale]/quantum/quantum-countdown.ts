/**
 * Countdown math for the /quantum hero. Pure functions with no DOM access:
 * the remaining time always comes from the target timestamp and the current
 * time, so nothing drifts and a resumed tab is correct at once.
 */

export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";

export type CountdownFormat =
  /** `DD:HH:MM:SS`. Days may run past two digits. */
  | { kind: "clock" }
  /** One number in the given unit, rounded down. */
  | { kind: "single"; unit: CountdownUnit };

export type CountdownConfig = {
  /** Calendar date of the target, `YYYY-MM-DD`. */
  date: string;
  /** Wall-clock time on that date, `HH:MM` or `HH:MM:SS`. Defaults to 00:00. */
  time?: string;
  /** IANA time zone the date and time are read in. Defaults to UTC. */
  timeZone?: string;
  format?: CountdownFormat;
};

const UNIT_MS: Record<CountdownUnit, number> = {
  days: 86_400_000,
  hours: 3_600_000,
  minutes: 60_000,
  seconds: 1000,
};

/** Milliseconds `timeZone` is ahead of UTC at the instant `at`. */
function getZoneOffset(at: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(at);
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  const wall = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return wall - Math.floor(at / 1000) * 1000;
}

/**
 * The target as a UTC timestamp, or `null` when the date, time or time zone
 * is missing or invalid.
 */
export function resolveCountdownTarget(config: CountdownConfig): number | null {
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(config.date ?? "");
  const time = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(config.time ?? "00:00");
  if (!date || !time) return null;
  const [year, month, day] = date.slice(1).map(Number) as [
    number,
    number,
    number,
  ];
  const hour = Number(time[1]);
  const minute = Number(time[2]);
  const second = Number(time[3] ?? 0);
  if (hour > 23 || minute > 59 || second > 59) return null;

  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  const check = new Date(wall);
  // Rejects dates that roll over, such as February 31.
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }

  const timeZone = config.timeZone ?? "UTC";
  try {
    // Two passes settle the offset when the target sits near a DST change.
    const first = wall - getZoneOffset(wall, timeZone);
    return wall - getZoneOffset(first, timeZone);
  } catch {
    return null;
  }
}

/** Remaining milliseconds, clamped at zero. */
export function getRemaining(target: number, now: number): number {
  return Math.max(0, target - now);
}

const pad2 = (value: number) => String(value).padStart(2, "0");

/**
 * Returns a formatter with a fixed character count, so digits keep their
 * positions as the value shrinks. The width is taken from the first reading.
 */
export function createCountdownFormatter(
  format: CountdownFormat,
  initialRemaining: number,
): (_remaining: number) => string {
  if (format.kind === "single") {
    const unit = UNIT_MS[format.unit];
    const width = String(Math.floor(initialRemaining / unit)).length;
    return (remaining) =>
      String(Math.floor(remaining / unit)).padStart(width, " ");
  }
  const dayWidth = Math.max(
    2,
    String(Math.floor(initialRemaining / UNIT_MS.days)).length,
  );
  return (remaining) => {
    const seconds = Math.floor(remaining / 1000);
    const days = Math.floor(seconds / 86_400);
    return [
      String(days).padStart(dayWidth, "0"),
      pad2(Math.floor(seconds / 3600) % 24),
      pad2(Math.floor(seconds / 60) % 60),
      pad2(seconds % 60),
    ].join(":");
  };
}

export function getWholeDays(remaining: number): number {
  return Math.floor(remaining / UNIT_MS.days);
}
