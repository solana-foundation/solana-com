import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import messages from "../../../packages/i18n/messages/media/en/common.json";
import type { ReleaseGroup } from "@/lib/upgrades/group-by-release";
import { SupportedClients } from "@/components/upgrades/supported-clients";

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

  it("renders dynamic parent and child filters when protocol, client, legacy, and stage data exist", () => {
    const markup = render([
      {
        ...protocol,
        key: "p-1",
        name: "Solana X",
        clients: [
          { name: "Client One", version: "v1.2", url: null },
          { name: "Client Two", version: "", url: null },
        ],
        upgrades: [
          {
            slug: "feat-1",
            title: "Feature One",
            description: "",
            subtitle: "",
            publishedAt: null,
            stage: "pending_activation",
            metrics: [],
            release: "p-1",
            order: 1,
          },
        ],
      },
      {
        key: "legacy-1",
        name: "Legacy 1",
        kind: "client",
        status: "shipped",
        expectedDate: null,
        overview: null,
        clients: [],
        upgrades: [],
      },
    ]);

    expect(markup).toContain("Legacy client releases");
    expect(markup).toContain("Validator client");
    expect(markup).toContain("Client One");
    expect(markup).toContain("Client Two");
    expect(markup).toContain("Client version");
    expect(markup).toContain("Client One v1.2");
    expect(markup).toContain("Upgrade stage");
    // Every filter is a dropdown, with one button to clear them all.
    expect(markup.match(/<select/g)).toHaveLength(4);
    expect(markup).toContain('<optgroup label="Other releases">');
    expect(markup).toContain("Clear filters");
    expect(markup).not.toContain("aria-pressed");
  });

  it("highlights the matching child client version in SupportedClients", () => {
    const markup = renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
        <SupportedClients
          clients={[
            { name: "Agave", version: "v4.4.1", url: null },
            { name: "Firedancer", version: "v26.10.8", url: null },
          ]}
          selectedClientVersion="Agave::v4.4.1"
        />
      </NextIntlClientProvider>,
    );

    expect(markup).toContain('data-highlighted="true"');
    expect(markup).toContain("opacity-55");
  });
});
