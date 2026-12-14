import { describe, expect, it } from "vitest";

import {
  compareTooltipValues,
  formatValue,
  getAxisValueFormatter,
  getLogTickValues,
  getLogValueDomain,
  getSeriesDashPatterns,
  getValueDomain,
  getYAxisTickValues,
  getZoomedOutValueDomain,
  type ChartSeries,
} from "@/app/[locale]/data/time-series-chart";

function makeSeries(id: string, values: number[]): ChartSeries {
  return {
    id,
    label: id,
    color: "#FFFFFF",
    points: values.map((value, index) => ({
      date: new Date(Date.UTC(2026, 0, index + 1)),
      value,
    })),
  };
}

describe("getSeriesDashPatterns", () => {
  it("returns no patterns when series differ", () => {
    const patterns = getSeriesDashPatterns([
      makeSeries("a", [1, 2, 3]),
      makeSeries("b", [4, 5, 6]),
    ]);

    expect(patterns.size).toBe(0);
  });

  it("dashes a series that duplicates an earlier one", () => {
    const patterns = getSeriesDashPatterns([
      makeSeries("a", [1, 2, 3]),
      makeSeries("b", [1, 2, 3]),
    ]);

    expect(patterns.has("a")).toBe(false);
    expect(patterns.get("b")).toBe("6 4");
  });

  it("assigns distinct patterns when three series coincide", () => {
    const patterns = getSeriesDashPatterns([
      makeSeries("a", [1, 2, 3]),
      makeSeries("b", [1, 2, 3]),
      makeSeries("c", [1, 2, 3]),
    ]);

    expect(patterns.has("a")).toBe(false);
    expect(patterns.get("b")).toBe("6 4");
    expect(patterns.get("c")).toBe("2 4");
  });

  it("treats float-noise differences as coincident", () => {
    const patterns = getSeriesDashPatterns([
      makeSeries("a", [1 / 3, 2 / 3]),
      makeSeries("b", [(1 / 3) * (1 + 1e-12), (2 / 3) * (1 - 1e-12)]),
    ]);

    expect(patterns.get("b")).toBe("6 4");
  });

  it("does not dash series with matching values on different dates", () => {
    const a = makeSeries("a", [1, 2, 3]);
    const b = makeSeries("b", [1, 2, 3]);
    b.points = b.points.map((point) => ({
      ...point,
      date: new Date(point.date.getTime() + 86_400_000),
    }));

    const patterns = getSeriesDashPatterns([a, b]);

    expect(patterns.size).toBe(0);
  });
});

describe("compareTooltipValues", () => {
  it("sorts tooltip rows by value descending", () => {
    const values = [
      { color: "#FFFFFF", label: "Allium", value: 15.4 },
      { color: "#FFFFFF", label: "Artemis", value: 16.1 },
      { color: "#FFFFFF", label: "Blockworks", value: 17 },
    ];

    expect(values.sort(compareTooltipValues).map((item) => item.label)).toEqual(
      ["Blockworks", "Artemis", "Allium"],
    );
  });

  it("sorts equal values by label", () => {
    const values = [
      { color: "#FFFFFF", label: "Dune", value: 15.6 },
      { color: "#FFFFFF", label: "DeFiLlama", value: 15.6 },
    ];

    expect(values.sort(compareTooltipValues).map((item) => item.label)).toEqual(
      ["DeFiLlama", "Dune"],
    );
  });
});

describe("getAxisValueFormatter", () => {
  it("rounds percent axis labels to whole numbers and caps them at 100", () => {
    const ticks = [98.4, 99.5, 100, 100.4, 100.6];
    const formatter = getAxisValueFormatter("Percent");

    expect(ticks.map(formatter)).toEqual([
      "98%",
      "100%",
      "100%",
      "100%",
      "100%",
    ]);
  });

  it("keeps non-percent axis labels unchanged", () => {
    const formatter = getAxisValueFormatter("Milliseconds");

    expect(formatter(10.4)).toBe("10.4");
  });
});

describe("formatValue", () => {
  it("preserves sub-millisecond lag precision and zero values", () => {
    expect(formatValue(0.0123, "Milliseconds")).toBe("0.012");
    expect(formatValue(0, "Milliseconds")).toBe("0.0");
    expect(formatValue(10.42, "Milliseconds")).toBe("10.4");
  });

  it("rounds percent values to whole numbers and caps them at 100", () => {
    expect(formatValue(99.4, "Percent")).toBe("99%");
    expect(formatValue(99.5, "Percent")).toBe("100%");
    expect(formatValue(100.6, "Percent")).toBe("100%");
  });

  it("keeps sub-cent USD values readable instead of rounding them to $0", () => {
    expect(formatValue(0.000417, "USD")).toBe("$0.000417");
    expect(formatValue(0.00123456, "USD")).toBe("$0.00123");
    expect(formatValue(0, "USD")).toBe("$0");
    expect(formatValue(1.234, "USD")).toBe("$1.23");
  });

  it("shows small axis ticks with significant digits", () => {
    const formatter = getAxisValueFormatter("USD");

    expect([0, 0.0002, 0.0004].map(formatter)).toEqual([
      "0",
      "0.0002",
      "0.0004",
    ]);
  });
});

describe("percent y-axis domain", () => {
  it("rounds tight percent ranges near 100 to whole-number bounds capped at 100", () => {
    const domain = getValueDomain(
      makeSeries("a", [99.99996, 100.00004]).points,
      "Percent",
    );

    expect(domain).toEqual([99, 100]);
  });

  it("returns whole-number percent ticks for tight ranges near 100", () => {
    const ticks = getYAxisTickValues(
      [99.99996, 100, 100.00004],
      [99, 100],
      "Percent",
    );

    expect(ticks).toEqual([99, 100]);
  });
});

describe("zoomed-out y-axis domain", () => {
  function getDomain(values: number[], valueLabel = "USD") {
    return getZoomedOutValueDomain(makeSeries("a", values).points, valueLabel);
  }

  it("pads the min and max by 10% and rounds outward to whole display units", () => {
    expect(getDomain([11e9, 15e9])).toEqual([9e9, 17e9]);
    expect(getDomain([130, 140])).toEqual([117, 154]);
  });

  it("does not round up because of float noise", () => {
    expect(getDomain([10e9, 10e9])).toEqual([9e9, 11e9]);
  });

  it("keeps small values readable instead of rounding to whole units", () => {
    const [billionsMin, billionsMax] = getDomain([1.2e9, 1.3e9]);
    expect(billionsMin).toBeCloseTo(1e9);
    expect(billionsMax).toBeCloseTo(1.5e9);

    const [feeMin, feeMax] = getDomain([0.0004, 0.0005]);
    expect(feeMin).toBeGreaterThan(0.0003);
    expect(feeMax).toBeLessThan(0.0006);
  });

  it("keeps percent values between 0 and 100", () => {
    expect(getDomain([60, 70], "Percent")).toEqual([54, 77]);
    expect(getDomain([80, 95], "Percent")).toEqual([72, 100]);
  });

  it("handles zero, negative and missing values", () => {
    expect(getDomain([0, 50])).toEqual([0, 55]);
    expect(getDomain([-20, 50])).toEqual([-22, 55]);
    expect(getDomain([0, 0])).toEqual([0, 1]);
    expect(getDomain([])).toEqual([0, 1]);
  });
});

describe("log y-axis domain", () => {
  it("uses enclosing powers of ten for positive values", () => {
    expect(getLogValueDomain(makeSeries("a", [23, 9_850]).points)).toEqual([
      10, 10_000,
    ]);
  });

  it("ignores non-positive values and returns major power-of-ten ticks", () => {
    const domain = getLogValueDomain(makeSeries("a", [-1, 0, 12]).points);

    expect(domain).toEqual([10, 100]);
    expect(getLogTickValues(domain)).toEqual([10, 100]);
  });
});
