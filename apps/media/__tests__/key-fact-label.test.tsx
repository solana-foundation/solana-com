import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import messages from "../../../packages/i18n/messages/media/en/common.json";
import { KeyFactLabel } from "@/components/upgrades/key-fact-label";
import { keyFactHint } from "@/lib/upgrades/key-facts";

describe("key-facts labels", () => {
  it("explains the date rows and nothing else", () => {
    expect(keyFactHint("Mainnet Adoption")).toBe("mainnetAdoption");
    expect(keyFactHint(" Expected Mainnet Activation Date ")).toBe(
      "expectedActivation",
    );
    expect(keyFactHint("Breaking Change?")).toBeNull();
  });

  it("links the explanation to its button as a tooltip", () => {
    const markup = renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={messages}>
        <KeyFactLabel label="Mainnet Adoption" hint="mainnetAdoption" />
      </NextIntlClientProvider>,
    );

    // The last word and the icon stay together when the label wraps.
    expect(markup).toContain(
      'Mainnet <span class="whitespace-nowrap">Adoption<',
    );
    expect(markup).toContain('role="tooltip"');
    expect(markup).toContain("When validators are asked to run");
    expect(markup).toMatch(/aria-describedby="([^"]+)"[\s\S]*id="\1"/);
  });
});
