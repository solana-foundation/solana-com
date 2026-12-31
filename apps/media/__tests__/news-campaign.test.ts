import { describe, expect, it } from "vitest";
import { getActiveCampaign } from "../lib/news-campaign";

describe("getActiveCampaign", () => {
  it.each([
    "news-front",
    "category:breakpoint",
    "category:developers",
    "category:ecosystem",
    "category:community",
  ] as const)("returns Breakpoint 2027 for %s", (surface) => {
    const campaign = getActiveCampaign(
      surface,
      new Date("2026-12-26T12:00:00.000Z"),
    );

    expect(campaign?.id).toBe("breakpoint-2027");
    expect(campaign?.primaryCtaUrl).toBe(
      "https://solana.com/breakpoint/registration",
    );
  });

  it("remains active after the previous campaign expires", () => {
    expect(
      getActiveCampaign("news-front", new Date("2027-01-01T00:00:00.000Z"))?.id,
    ).toBe("breakpoint-2027");
  });

  it("does not target unrelated categories", () => {
    expect(
      getActiveCampaign(
        "category:finance",
        new Date("2027-01-01T00:00:00.000Z"),
      ),
    ).toBeNull();
  });

  it("activates at the registration announcement time", () => {
    expect(
      getActiveCampaign("news-front", new Date("2026-11-17T12:38:59.999Z")),
    ).toBeNull();

    expect(
      getActiveCampaign("news-front", new Date("2026-11-17T12:39:00.000Z"))?.id,
    ).toBe("breakpoint-2027");
  });

  it("remains active at the proposed end time", () => {
    expect(
      getActiveCampaign("news-front", new Date("2027-09-11T02:00:00.000Z"))?.id,
    ).toBe("breakpoint-2027");
  });

  it("expires after the proposed end time", () => {
    expect(
      getActiveCampaign("news-front", new Date("2027-09-11T02:00:00.001Z")),
    ).toBeNull();
  });
});
