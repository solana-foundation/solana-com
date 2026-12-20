import { describe, expect, it } from "vitest";
import { isDocsHref, localizeDocsHref } from "@/lib/docs/docs-href";

describe("localizeDocsHref", () => {
  it("keeps a translated page's docs links in its locale", () => {
    expect(localizeDocsHref("/developers/docs/core/fees", "es")).toBe(
      "/es/developers/docs/core/fees",
    );
    expect(
      localizeDocsHref("/developers/docs/core/fees#fee-structure", "ja"),
    ).toBe("/ja/developers/docs/core/fees#fee-structure");
    expect(localizeDocsHref("/developers/docs?q=pda", "de")).toBe(
      "/de/developers/docs?q=pda",
    );
    expect(
      localizeDocsHref("/developers/cookbook/accounts/create-account", "zh"),
    ).toBe("/zh/developers/cookbook/accounts/create-account");
  });

  it("leaves English pages, unknown locales and missing locales alone", () => {
    const href = "/developers/docs/core/fees";
    expect(localizeDocsHref(href, "en")).toBe(href);
    expect(localizeDocsHref(href, undefined)).toBe(href);
    expect(localizeDocsHref(href, "xx")).toBe(href);
  });

  it("keeps links that already name a locale", () => {
    expect(localizeDocsHref("/fr/developers/docs/core/fees", "es")).toBe(
      "/fr/developers/docs/core/fees",
    );
  });

  it("keeps links outside the docs and Markdown twins", () => {
    for (const href of [
      "/developers/templates",
      "/learn/what-is-a-wallet",
      "/developers/docs/core/fees.md",
      "#fee-structure",
      "https://solana.com/developers/docs",
    ])
      expect(localizeDocsHref(href, "es")).toBe(href);
  });

  it("gives docs hrefs that stay docs hrefs", () => {
    expect(isDocsHref(localizeDocsHref("/developers/docs", "ko"))).toBe(true);
  });
});
