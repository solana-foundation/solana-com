import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { AnchorHTMLAttributes } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { defaultLocale } from "@workspace/i18n/config";
import { loadAppMessages } from "@workspace/i18n/messages";
import {
  BEDROCK_ITEMS,
  BENEFITS,
  DETECTION_STEPS,
  INCIDENT_TYPES,
  LINKS,
  PROGRAMS,
  SECTIONS,
  SOURCE_NOTES,
  SECURITY_METRICS,
  STRIDE_STEPS,
  type SecurityMetricKey,
} from "@/data/security";
import { SecurityPage } from "@/app/[locale]/security/security";
import type { DisplayMetric } from "@/lib/metrics/present";

// The shared Link reads the router; the page only needs its anchor.
vi.mock("@/utils/Link", () => {
  const Link = ({
    to,
    href,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { to?: string }) => (
    <a href={to ?? href} {...props} />
  );
  return { default: Link, Link };
});

beforeAll(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

type Copy = Record<string, any>;

const loadCopy = async () =>
  (await loadAppMessages("web", defaultLocale)).security as Copy;

const strings = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : Object.values(value as object).flatMap(strings);

describe("/security destinations", () => {
  it("renders every section and points in-page links at rendered ids", async () => {
    const messages = await loadAppMessages("web", defaultLocale);
    const metrics = Object.fromEntries(
      SECURITY_METRICS.map((key) => [
        key,
        { key, value: "1", status: "snapshot" },
      ]),
    ) as Record<SecurityMetricKey, DisplayMetric>;
    const { container } = render(
      <NextIntlClientProvider locale={defaultLocale} messages={messages}>
        <SecurityPage metrics={metrics} figuresAsOf="2026-11-30" />
      </NextIntlClientProvider>,
    );

    for (const id of SECTIONS)
      expect(container.querySelector(`section#${id}`)).not.toBeNull();

    // Dated notes take their month from the figures file, not from copy.
    expect(container.textContent).toContain("program data, November 2026");
    expect(container.textContent).not.toContain("{date}");

    const fragments = [...container.querySelectorAll('a[href^="#"]')].map(
      (link) => link.getAttribute("href")!,
    );
    expect(fragments).toEqual(
      expect.arrayContaining(PROGRAMS.map(({ section }) => `#${section}`)),
    );
    for (const fragment of fragments) {
      expect(fragment.length).toBeGreaterThan(1);
      expect(container.querySelector(fragment)).not.toBeNull();
    }
    expect(container.querySelector('a[href=""], a:not([href])')).toBeNull();
  });

  it("has no placeholder or insecure outbound link", () => {
    for (const href of Object.values(LINKS)) {
      expect(href).toMatch(/^(https:\/\/[a-z0-9.-]+\/?|\/)[^#\s]*$/);
    }
  });
});

describe("/security copy", () => {
  it("has English copy for every id the page renders", async () => {
    const copy = await loadCopy();
    for (const id of SECTIONS) expect(copy.nav[id]).toBeTruthy();
    for (const { id } of PROGRAMS) expect(copy.programs.items[id]).toBeTruthy();
    for (const id of STRIDE_STEPS) expect(copy.stride.steps[id]).toBeTruthy();
    for (const id of BEDROCK_ITEMS) expect(copy.bedrock.items[id]).toBeTruthy();
    for (const id of DETECTION_STEPS)
      expect(copy.detection.steps[id]).toBeTruthy();
    for (const id of INCIDENT_TYPES) expect(copy.sirn.types[id]).toBeTruthy();
    for (const id of BENEFITS) expect(copy.benefits.items[id]).toBeTruthy();
    for (const id of SOURCE_NOTES) expect(copy.sources.items[id]).toBeTruthy();
  });

  it("says STRIDE is open to everyone in the hero and the STRIDE section", async () => {
    const copy = await loadCopy();
    expect(copy.hero.open.title).toMatch(
      /open to everyone building on Solana/i,
    );
    expect(copy.stride.open.title).toMatch(
      /open to everyone building on Solana/i,
    );
  });

  it("keeps TVL limits on the benefits they belong to", async () => {
    const copy = await loadCopy();
    const { items, ...benefitsIntro } = copy.benefits;
    const limited = ["formalVerification", "threatMonitoring"];
    const tvlLimit = /\$\d+M/;

    for (const id of limited) expect(items[id].eligibility).toMatch(tvlLimit);
    for (const id of BENEFITS.filter((id) => !limited.includes(id)))
      expect(strings(items[id]).join(" ")).not.toMatch(tvlLimit);

    const { benefits: _benefits, ...rest } = copy;
    expect(strings({ rest, benefitsIntro }).join(" ")).not.toMatch(tvlLimit);
  });

  it("ships no mockup placeholders or participant content", async () => {
    const text = strings(await loadCopy()).join("\n");
    expect(text).not.toMatch(/\[[A-Z ]{4,}\]/);
    expect(text).not.toMatch(/participant/i);
  });
});
