import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { InlineHtml } from "@workspace/ui/landing";

const messagesDir = resolve(
  __dirname,
  "../../../../../packages/i18n/messages/web",
);

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

function load(locale: string): Record<string, Json> {
  return JSON.parse(
    readFileSync(resolve(messagesDir, locale, "common.json"), "utf8"),
  );
}

function isRecord(value: Json | undefined): value is { [key: string]: Json } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Message merging falls back to English key by key, but it replaces arrays
 * whole. A locale array item that lacks a field therefore renders nothing for
 * it. Collect every such gap.
 */
function arrayGaps(
  source: Json,
  target: Json | undefined,
  path: string,
  inArray = false,
): string[] {
  if (Array.isArray(source) && Array.isArray(target)) {
    return source.flatMap((item, index) =>
      index < target.length
        ? arrayGaps(item, target[index], `${path}.${index}`, true)
        : [],
    );
  }
  if (isRecord(source) && isRecord(target)) {
    return Object.entries(source).flatMap(([key, value]) =>
      key in target
        ? arrayGaps(value, target[key], `${path}.${key}`, inArray)
        : inArray
          ? [`${path}.${key}`]
          : [],
    );
  }
  return [];
}

describe("migration guide catalogs", () => {
  const english = load("en");
  const namespaces = Object.keys(english).filter((namespace) =>
    namespace.startsWith("developers-evm-to-svm"),
  );
  const locales = readdirSync(messagesDir).filter(
    (locale) => locale !== "en" && !locale.startsWith("."),
  );

  it.each(locales)(
    "%s keeps every field inside translated array items",
    (locale) => {
      const messages = load(locale);
      const gaps = namespaces.flatMap((namespace) =>
        arrayGaps(english[namespace]!, messages[namespace], namespace),
      );
      expect(gaps).toEqual([]);
    },
  );
});

describe("inline guide markup", () => {
  it("keeps the inline tags the guides use", () => {
    const html = renderToStaticMarkup(
      <InlineHtml rawHtml='Read <code>count</code> in the <a href="/developers/docs/core/pda">PDA</a> docs' />,
    );
    expect(html).toContain("<code>count</code>");
    expect(html).toContain('href="/developers/docs/core/pda"');
  });

  it("strips event handlers, scripts, and unsafe link targets", () => {
    const html = renderToStaticMarkup(
      <InlineHtml
        rawHtml={
          '<img src="x" onerror="alert(1)"><a href="javascript:alert(1)" onclick="alert(1)">link</a><script>alert(1)</script>'
        }
      />,
    );
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("onclick");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("<script");
    expect(html).toContain("link");
  });
});
