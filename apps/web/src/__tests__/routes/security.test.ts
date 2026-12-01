import { describe, expect, it } from "vitest";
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
  STRIDE_STEPS,
} from "@/data/security";

type Copy = Record<string, any>;

const loadCopy = async () =>
  (await loadAppMessages("web", defaultLocale)).security as Copy;

const strings = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : Object.values(value as object).flatMap(strings);

describe("/security destinations", () => {
  it("links programs only to sections that exist on the page", () => {
    for (const { section } of PROGRAMS) expect(SECTIONS).toContain(section);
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
