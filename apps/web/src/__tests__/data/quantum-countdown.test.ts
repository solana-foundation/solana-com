import { describe, expect, it } from "vitest";
import {
  createCountdownFormatter,
  getRemaining,
  resolveCountdownTarget,
} from "@/app/[locale]/quantum/quantum-countdown";

const DAY = 86_400_000;

describe("resolveCountdownTarget", () => {
  it("reads the date and time in the configured time zone", () => {
    expect(
      resolveCountdownTarget({ date: "2027-03-31", time: "23:59:59" }),
    ).toBe(Date.UTC(2027, 2, 31, 23, 59, 59));
    expect(
      resolveCountdownTarget({
        date: "2027-03-31",
        time: "09:00",
        timeZone: "America/New_York",
      }),
    ).toBe(Date.UTC(2027, 2, 31, 13, 0, 0));
    expect(
      resolveCountdownTarget({
        date: "2027-01-15",
        time: "09:00",
        timeZone: "Asia/Kolkata",
      }),
    ).toBe(Date.UTC(2027, 0, 15, 3, 30, 0));
  });

  it("returns null for a missing or invalid target", () => {
    expect(resolveCountdownTarget({ date: "" })).toBeNull();
    expect(resolveCountdownTarget({ date: "2027-02-31" })).toBeNull();
    expect(
      resolveCountdownTarget({ date: "2027-03-31", time: "25:00" }),
    ).toBeNull();
    expect(
      resolveCountdownTarget({ date: "2027-03-31", timeZone: "Mars/Olympus" }),
    ).toBeNull();
  });
});

describe("createCountdownFormatter", () => {
  it("formats a clock with fixed digit positions", () => {
    const start = 112 * DAY + 3 * 3_600_000 + 4 * 60_000 + 5000;
    const format = createCountdownFormatter({ kind: "clock" }, start);
    expect(format(start)).toBe("112:03:04:05");
    expect(format(99 * DAY)).toBe("099:00:00:00");
    expect(format(0)).toBe("000:00:00:00");
    expect(createCountdownFormatter({ kind: "clock" }, 5 * DAY)(5 * DAY)).toBe(
      "05:00:00:00",
    );
  });

  it("formats a single unit, rounded down, at a fixed width", () => {
    const format = createCountdownFormatter(
      { kind: "single", unit: "hours" },
      100 * 3_600_000,
    );
    expect(format(100 * 3_600_000)).toBe("100");
    expect(format(99 * 3_600_000 + 3_599_999)).toBe(" 99");
  });
});

describe("getRemaining", () => {
  it("clamps at zero once the target has passed", () => {
    expect(getRemaining(1000, 400)).toBe(600);
    expect(getRemaining(1000, 5000)).toBe(0);
  });
});
