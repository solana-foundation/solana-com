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

function upgrade(
  slug: string,
  stage: ReleaseGroup["upgrades"][number]["stage"],
): ReleaseGroup["upgrades"][number] {
  return {
    slug,
    title: slug,
    description: "",
    subtitle: "",
    publishedAt: null,
    stage,
    metrics: [],
    release: null,
    order: null,
    phases: [],
  };
}

const protocol: ReleaseGroup = {
  key: "future-protocol",
  name: "Future protocol",
  kind: "protocol",
  status: "shipped",
  expectedDate: null,
  overview: null,
  clients: [{ name: "New validator", version: "", url: null }],
  tentative: false,
  upgrades: [],
};

describe("upgrade listing", () => {
  it("shows unknown client versions without a fabricated release link", () => {
    const markup = render([protocol]);
    expect(markup).toContain("New validator");
    expect(markup).toContain("Version TBA");
    expect(markup).toContain("Shipped");
    expect(markup).toContain("Upgrade details are TBA.");
    expect(markup).not.toContain("<a ");
    expect(markup).not.toContain("Read the overview");
  });

  it("says supporting clients are TBA when none are known", () => {
    const markup = render([{ ...protocol, clients: [] }]);
    expect(markup).toContain("Supporting client versions are TBA.");
  });

  it("offers only small stage buttons as filters", () => {
    const markup = render([
      {
        ...protocol,
        key: "p-1",
        name: "Solana X",
        clients: [{ name: "Client One", version: "v1.2", url: null }],
        upgrades: [
          upgrade("feat-1", "pending_activation"),
          upgrade("feat-2", "in_development"),
        ],
      },
    ]);

    expect(markup).not.toContain("<select");
    expect(markup).not.toContain("Validator client");
    expect(markup).not.toContain("Protocol version");
    expect(markup.match(/aria-pressed/g)).toHaveLength(3);
    expect(markup).toContain("All stages");
    expect(markup).toContain("Client One");
  });

  it("bundles client releases under Solana Beta after protocol versions", () => {
    const markup = render([
      { ...protocol, upgrades: [upgrade("feat-1", "live")] },
      {
        ...protocol,
        key: "agave-4-1",
        name: "Agave 4.1",
        kind: "client",
        clients: [],
        upgrades: [upgrade("feat-2", "live")],
      },
    ]);

    const betaIndex = markup.indexOf("Solana Beta");
    expect(betaIndex).toBeGreaterThan(markup.indexOf("Future protocol"));
    expect(markup.indexOf("Agave 4.1")).toBeGreaterThan(betaIndex);
    expect(markup).toContain("1 release");
    expect(markup).toContain('<h4 class="m-0');
  });

  it("leads with the soonest versions and lists completed ones newest first", () => {
    const live = [upgrade("feat-live", "live")];
    const markup = render([
      { ...protocol, key: "done-old", name: "Done Old", upgrades: live },
      { ...protocol, key: "done-new", name: "Done New", upgrades: live },
      {
        ...protocol,
        key: "next",
        name: "Next Version",
        upgrades: [upgrade("feat-next", "pending_activation")],
      },
      {
        ...protocol,
        key: "later",
        name: "Later Version",
        status: "planned",
        upgrades: [upgrade("feat-later", "in_development")],
      },
      {
        ...protocol,
        key: "unscheduled",
        name: "Unscheduled",
        kind: null,
        status: null,
        clients: [],
        upgrades: [upgrade("feat-someday", "planned")],
      },
    ]);

    const order = [
      "Next Version",
      "Later Version",
      "Unscheduled",
      "Completed",
      "Done New",
      "Done Old",
    ].map((text) => markup.indexOf(text));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("lists a roadmap item without a page, linking out to its proposal", () => {
    const markup = render([
      {
        ...protocol,
        upgrades: [
          {
            ...upgrade("roadmap-shreds", "planned"),
            title: "Stricter Shred Validation",
            subtitle: "SIMD-0504",
            wip: true,
            externalUrl: "https://github.com/example/simd/pull/504",
          },
          {
            ...upgrade("roadmap-unnamed", "planned"),
            title: "No Proposal Yet",
            wip: true,
            externalUrl: null,
          },
        ],
      },
    ]);

    expect(markup).toContain("Guide in progress");
    expect(markup).toContain('href="https://github.com/example/simd/pull/504"');
    expect(markup).not.toContain('href="/upgrades/roadmap-');
    expect(markup).toContain("No Proposal Yet");
  });

  it("dims a version whose scope is still to be decided", () => {
    const markup = render([
      {
        ...protocol,
        status: "planned",
        tentative: true,
        upgrades: [{ ...upgrade("roadmap-later", "planned"), wip: true }],
      },
    ]);

    expect(markup).toContain("To be decided");
    expect(markup).not.toContain("Guide in progress");
    expect(markup).not.toContain(">Planned<");
    expect(markup).toContain("opacity-60");
  });

  it("hides the stage filter when every upgrade is in the same stage", () => {
    const markup = render([
      { ...protocol, upgrades: [upgrade("feat-1", "live")] },
    ]);
    expect(markup).not.toContain("aria-pressed");
  });

  it("renders supported clients inline in compact mode", () => {
    const markup = renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
        <SupportedClients
          clients={[{ name: "Agave", version: "v4.4.1", url: null }]}
          compact
        />
      </NextIntlClientProvider>,
    );

    expect(markup).toContain("Supported clients");
    expect(markup).not.toContain("<h3");
  });
});
