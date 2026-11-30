import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import messages from "../../../packages/i18n/messages/media/en/common.json";
import type { ReleaseGroup } from "@/lib/upgrades/group-by-release";

vi.mock("@workspace/i18n/routing", () => ({
  Link: ({ href, children, ...props }: React.ComponentProps<"a">) =>
    React.createElement("a", { href, ...props }, children),
}));

const { default: UpgradesClientPage } =
  await import("@/app/[locale]/upgrades/client-page");

function render(groups: ReleaseGroup[]) {
  return renderToStaticMarkup(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <UpgradesClientPage groups={groups} />
    </NextIntlClientProvider>,
  );
}

const protocol: ReleaseGroup = {
  key: "future-protocol",
  name: "Future protocol",
  kind: "protocol",
  status: "shipped",
  expectedDate: null,
  overview: null,
  clients: [{ name: "New validator", version: "", url: null }],
  upgrades: [],
};

describe("upgrade listing fallbacks", () => {
  it("shows unknown client versions without a fabricated release link or client shipping state", () => {
    const markup = render([protocol]);
    expect(markup).toContain("New validator");
    expect(markup).toContain("Version TBA");
    expect(markup).toContain("Protocol: Shipped");
    expect(markup).toContain("Future protocol overview");
    expect(markup).toContain("Upgrade details are TBA.");
    expect(markup).not.toContain("<a ");
    expect(markup).not.toContain("Read the overview");
  });

  it("keeps a supported-clients section when no client releases are known", () => {
    const markup = render([{ ...protocol, clients: [] }]);
    expect(markup).toContain("Supported validator clients");
    expect(markup).toContain("Supporting client versions are TBA.");
  });
});
