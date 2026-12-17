import { fireEvent, render, screen, within } from "@testing-library/react";
import type { AbstractIntlMessages } from "next-intl";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { NextIntlClientProvider } from "@workspace/i18n/client";
import { loadMergedMessages } from "@workspace/i18n/messages";

import { DevelopersChainMigrationPage } from "@/app/[locale]/developers/migrate-to-solana/developers-chain-migration";
import {
  INTAKE_FORM_URL,
  PARTNERS,
  buildIntakeUrl,
  sanitizeReferral,
} from "@/app/[locale]/developers/migrate-to-solana/migration-program";
import {
  CASE_STUDY_EXAMPLES,
  MIGRATION_EXAMPLES,
  RESOURCE_GROUPS,
} from "@/app/[locale]/developers/migrate-to-solana/migration-resources";
import {
  WHY_METRICS,
  WHY_REASONS,
  type WhyMetricKey,
} from "@/app/[locale]/developers/migrate-to-solana/why-solana";

// Background animations aren't part of what these tests cover.
vi.mock("next/dynamic", () => ({ default: () => () => null }));

let messages: AbstractIntlMessages;

beforeAll(async () => {
  messages = await loadMergedMessages({ app: "web", locale: "en" });
});

function renderPage(locale = "en") {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <DevelopersChainMigrationPage />
    </NextIntlClientProvider>,
  );
}

describe("Migrate to Solana hub", () => {
  it("renders every program section", () => {
    renderPage();

    for (const heading of [
      "Move to Solana. We'll help you launch.",
      "Migrate on your own or with a partner",
      "Do it yourself",
      "Work with a migration partner",
      "Get hands-on help from ecosystem partners",
      "Funding for the engineering work",
      "Announce your launch on Solana",
      "Questions about migrating",
      "Start your migration",
    ]) {
      expect(screen.getByRole("heading", { name: heading })).toBeTruthy();
    }
    expect(screen.getAllByText(/case by case/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/\$1M/)).toBeNull();
    expect(screen.getByText("How do you measure TVL and users?")).toBeTruthy();
    expect(screen.getByText(/We check TVL, monthly active users/)).toBeTruthy();
  });

  it("shows the why-Solana reasons and registry stats with sources", () => {
    const metric = (key: WhyMetricKey, value: string) => ({
      key,
      value,
      status: "snapshot" as const,
      source: {
        name: `Source for ${key}`,
        href: "https://solana.com/data",
        period: "As of Oct 29, 2026",
        status: "snapshot" as const,
      },
    });
    const whyMetrics = Object.fromEntries(
      WHY_METRICS.map((key, i) => [key, metric(key, `$${i + 1}B`)]),
    ) as Record<WhyMetricKey, ReturnType<typeof metric>>;

    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <DevelopersChainMigrationPage whyMetrics={whyMetrics} />
      </NextIntlClientProvider>,
    );

    const section = within(
      screen
        .getByRole("heading", { name: "Why teams migrate to Solana" })
        .closest("section")!,
    );
    for (const value of ["$1B", "$2B", "$3B", "$4B"])
      expect(section.getByText(value)).toBeTruthy();
    for (const label of [
      "in spot DEX volume over the last 12 months",
      "in circulating stablecoins",
      "in tokenized real-world assets",
      "daily active signers, 30-day average",
    ])
      expect(section.getAllByText(label).length).toBeGreaterThan(0);
    expect(section.queryByText(/developers-migrate-hub\./)).toBeNull();
    expect(section.getAllByRole("heading", { level: 3 })).toHaveLength(
      WHY_REASONS.length,
    );
    for (const title of [
      "Liquidity from day one",
      "A community that keeps shipping",
      "Post-quantum readiness",
    ])
      expect(section.getByRole("heading", { name: title })).toBeTruthy();
    expect(
      section.getByRole("link", { name: /Read the roadmap/ }),
    ).toBeTruthy();

    fireEvent.click(section.getByRole("button", { name: /Sources/ }));
    const sources = screen.getByRole("dialog");
    for (const key of WHY_METRICS) {
      const link = within(sources).getByRole("link", {
        name: new RegExp(`Source for ${key.replace(".", "\\.")}`),
      });
      expect(link.closest("li")?.textContent).toContain("As of Oct 29, 2026");
    }
  });

  it("leaves the stat tiles out without registry stats", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "Why teams migrate to Solana" }),
    ).toBeTruthy();
    expect(screen.queryByText("in circulating stablecoins")).toBeNull();
  });

  it("lists visible partners once and leaves hidden ones out", () => {
    renderPage();
    for (const partner of PARTNERS) {
      const link = screen.queryByRole("link", {
        name: `Visit ${partner.name}`,
      });
      if (partner.hidden) expect(link).toBeNull();
      else expect(link).toBeTruthy();
    }
    expect(new Set(PARTNERS.map((p) => p.id)).size).toBe(PARTNERS.length);
    expect(screen.queryByText("Pending")).toBeNull();
    expect(
      screen.getByText(/Partners with an offer listed have agreed/),
    ).toBeTruthy();
  });

  it("opens the intake form from the partner CTAs", () => {
    renderPage();
    const links = screen.getAllByRole("link", {
      name: "Tell us about your launch",
    });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) {
      expect(link.getAttribute("href")).toBe(`${INTAKE_FORM_URL}?ref=website`);
      expect(link.getAttribute("target")).toBe("_blank");
    }
  });

  it("offers self-serve and the launch form from the hero", () => {
    renderPage();
    expect(
      screen
        .getByRole("link", { name: "Start migrating" })
        .getAttribute("href"),
    ).toBe("#choose-your-chain");
    expect(document.getElementById("choose-your-chain")).not.toBeNull();
  });

  it("links the chain selector to the migration guides in the docs", () => {
    renderPage();
    const section = document.getElementById("choose-your-chain")!;
    const hrefs = within(section)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    expect(hrefs).toContain("/developers/docs/migrate-to-solana");
    expect(hrefs).toContain("/developers/docs/migrate-to-solana/ethereum");
    expect(hrefs).toContain(
      "/developers/docs/migrate-to-solana/ethereum/complete-guide",
    );
    expect(hrefs).toContain(
      "/developers/docs/migrate-to-solana/cosmos/app-chain/halt-and-claim",
    );
    for (const href of hrefs) {
      expect(href).toMatch(/^\/developers\/docs\/migrate-to-solana/);
    }
  });

  it("keeps the visitor's language on internal links", () => {
    renderPage("ja");
    const section = document.getElementById("choose-your-chain")!;
    const hrefs = within(section)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    for (const href of hrefs) {
      expect(href).toMatch(/^\/ja\/developers\/docs\/migrate-to-solana/);
    }
    // External and same-page links are left alone.
    expect(
      screen
        .getByRole("link", { name: "Start migrating" })
        .getAttribute("href"),
    ).toBe("#choose-your-chain");
    expect(
      screen
        .getAllByRole("link", { name: /Solana Developer MCP/ })
        .map((link) => link.getAttribute("href")),
    ).toContain("https://mcp.solana.com/");
  });

  it("links the AI tools from the do-it-yourself path", () => {
    renderPage();
    const hrefs = screen
      .getAllByRole("link", {
        name: /Solana Developer MCP|Solana AI Agent Skills/,
      })
      .map((link) => link.getAttribute("href"));
    expect(hrefs).toContain("https://mcp.solana.com/");
    expect(hrefs).toContain("/skills");
  });

  it("points the launch step at the launch support section", () => {
    renderPage();
    expect(
      screen
        .getByRole("link", { name: "See launch support" })
        .getAttribute("href"),
    ).toBe("#launch");
    const launch = document.getElementById("launch")!;
    expect(launch).not.toBeNull();
    expect(
      within(launch)
        .getByRole("link", { name: "Tell us about your launch" })
        .getAttribute("href"),
    ).toBe(`${INTAKE_FORM_URL}?ref=website`);
    expect(
      screen.getByText(/help coordinate the announcement/, { selector: "p" }),
    ).toBeTruthy();
  });

  it("links the partners step to the partners section", () => {
    renderPage();
    const link = screen.getByRole("link", { name: "See migration partners" });
    expect(link.getAttribute("href")).toBe("#partners");
    expect(document.getElementById("partners")).not.toBeNull();
  });

  it("lists partners in a table with what they support", () => {
    renderPage();
    const table = screen.getByRole("table");
    for (const column of ["Partner", "Supports with", "Offer and resources"]) {
      expect(
        within(table).getByRole("columnheader", { name: column }),
      ).toBeTruthy();
    }
    const helius = within(table)
      .getByRole("link", { name: "Visit Helius" })
      .closest("tr")!;
    expect(helius.textContent).toContain("RPC and data");
    expect(helius.textContent).toContain("Privacy");
    expect(within(table).getAllByRole("row")).toHaveLength(
      PARTNERS.filter((p) => !p.hidden).length + 1,
    );
  });

  it("links Helius's guides and privacy docs", () => {
    renderPage();
    expect(
      screen.getByRole("link", { name: "Visit Helius" }).getAttribute("href"),
    ).toBe("https://www.helius.dev");
    expect(
      screen.getByRole("link", { name: "Privacy docs" }).getAttribute("href"),
    ).toBe("https://www.helius.dev/docs/privacy");
    expect(
      screen
        .getByRole("link", { name: "Solana vs Ethereum guide" })
        .getAttribute("href"),
    ).toBe("https://www.helius.dev/solana-vs-ethereum");
    expect(
      screen
        .getByRole("link", { name: "Wallet integration guide" })
        .getAttribute("href"),
    ).toBe("https://www.helius.dev/docs/privacy/integration/wallet");
  });

  it("shows the Harmonic Aristotle credits offer and claim form", () => {
    renderPage();
    expect(
      screen.getByText(
        "1,000 Aristotle credits to formally verify your Solana programs.",
      ),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Claim your credits" })
        .getAttribute("href"),
    ).toBe("https://form.typeform.com/to/kXEFtTiu");
  });

  it("shows Cantina as an audit partner", () => {
    renderPage();
    const row = screen
      .getByRole("link", { name: "Visit Cantina" })
      .closest("tr")!;
    expect(
      within(row)
        .getByRole("link", { name: "Visit Cantina" })
        .getAttribute("href"),
    ).toBe("https://www.cantina.security/");
    expect(row.textContent).toContain("Security audits");
  });

  it("points to the RPC and wallet directories instead of listing them", () => {
    renderPage();
    expect(
      screen
        .getByRole("link", { name: "Compare Solana RPC providers" })
        .getAttribute("href"),
    ).toBe("/rpc");
    expect(
      screen
        .getByRole("link", { name: "Browse Solana wallets" })
        .getAttribute("href"),
    ).toBe("/wallets");
    for (const name of ["Triton One", "Solflare", "Backpack", "Phantom"]) {
      expect(screen.queryByRole("link", { name: `Visit ${name}` })).toBeNull();
    }
  });

  it("lists Moonsong Labs for migration engineering", () => {
    renderPage();
    const row = screen
      .getByRole("link", { name: "Visit Moonsong Labs" })
      .closest("tr")!;
    expect(row.textContent).toContain("Migration engineering");
    expect(row.textContent).toContain(
      "Engineering team with experience in Starknet and EVM migrations.",
    );
  });

  it("lists Ethereal Labs for migrations from Base", () => {
    renderPage();
    const row = screen
      .getByRole("link", { name: "Visit Ethereal Labs" })
      .closest("tr")!;
    expect(row.textContent).toContain("Migration engineering");
    expect(row.textContent).toContain("migrate from Base to Solana");
  });

  it("lists Exo Technologies for migration engineering", () => {
    renderPage();
    const link = screen.getByRole("link", { name: "Visit Exo Technologies" });
    expect(link.getAttribute("href")).toBe("https://exotechnologies.xyz");
    expect(link.querySelector("img")).not.toBeNull();
    const row = link.closest("tr")!;
    expect(row.textContent).toContain("Migration engineering");
    expect(row.textContent).toContain(
      "Solana engineering firm whose founders have built on Solana since 2020, specializing in EVM-to-Solana migrations, DeFi protocols, custom vaults, and RWA infrastructure.",
    );
  });

  it("shows Exo's migration assessment offer and contact link", () => {
    renderPage();
    const row = screen
      .getByRole("link", { name: "Visit Exo Technologies" })
      .closest("tr")!;
    expect(row.textContent).toContain(
      "Free migration assessment: we review your EVM contracts and send you a high-level Solana architecture doc and effort estimate.",
    );
    expect(
      within(row)
        .getByRole("link", { name: "Request your assessment" })
        .getAttribute("href"),
    ).toBe("https://exotechnologies.xyz/contact");
  });

  it("links QuickNode's Solana RPC page without tracking parameters", () => {
    renderPage();
    expect(
      screen
        .getByRole("link", { name: "Solana RPC on QuickNode" })
        .getAttribute("href"),
    ).toBe("https://www.quicknode.com/chains/solana");
  });

  it("sends grant requests to the intake form", () => {
    renderPage();
    const grant = document.getElementById("grant")!;
    expect(
      within(grant)
        .getByRole("link", { name: "Ask about migration funding" })
        .getAttribute("href"),
    ).toBe(`${INTAKE_FORM_URL}?ref=website`);
    expect(screen.queryByText("View Solana Foundation grants")).toBeNull();
  });

  it("invites companies to add themselves with a GitHub pull request", () => {
    renderPage();
    const link = screen.getByRole("link", { name: "Open a pull request" });
    expect(link.getAttribute("href")).toBe(
      "https://github.com/solana-foundation/solana-com/edit/main/apps/web/src/app/%5Blocale%5D/developers/migrate-to-solana/migration-program.ts",
    );
    expect(link.getAttribute("target")).toBe("_blank");
    // Sits under the partner table.
    const table = screen.getByRole("table");
    expect(
      link.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy();
  });

  it("links Squads to its free multisig plan", () => {
    renderPage();
    expect(
      screen.getByRole("link", { name: "Visit Squads" }).getAttribute("href"),
    ).toBe("https://squads.xyz/multisig");
    expect(screen.getByText(/one-time 0\.05 SOL deployment fee/)).toBeTruthy();
  });

  it("lists ecosystem guides and migration examples", () => {
    renderPage();
    expect(
      screen.getByRole("heading", {
        name: "Guides and migrations from the ecosystem",
      }),
    ).toBeTruthy();
    for (const name of ["Helium", "Render Network", "GEODNET"]) {
      expect(screen.getByRole("heading", { name })).toBeTruthy();
    }

    const items = [...RESOURCE_GROUPS, ...MIGRATION_EXAMPLES].flatMap(
      (group) => group.items,
    );
    for (const item of items) {
      expect(item.url).toMatch(/^(\/[a-z0-9]|https:\/\/)/);
      // Some tools (MCP, skills) are also linked elsewhere on the page.
      const link = screen
        .getAllByRole("link", { name: new RegExp(item.title) })
        .find((el) => el.getAttribute("href") === item.url);
      expect(link, item.title).toBeTruthy();
      if (item.url.startsWith("https://")) {
        expect(link!.getAttribute("target")).toBe("_blank");
      }
    }
  });

  it("lists the AI tools first with a description", () => {
    expect(RESOURCE_GROUPS[0]!.key).toBe("ai");
    renderPage();
    const section = document.getElementById("migration-resources")!;
    const headings = within(section)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(headings[0]).toBe("AI tools");
    expect(
      within(section).getByText(/Connect your coding agent to the Solana/),
    ).toBeTruthy();
  });

  it("links real case studies under launch support", () => {
    renderPage();
    for (const study of CASE_STUDY_EXAMPLES) {
      expect(
        screen
          .getByRole("link", { name: new RegExp(study.title) })
          .getAttribute("href"),
      ).toBe(study.url);
    }
    expect(screen.queryByText(/@solana_devs/)).toBeNull();
  });

  it("drops the generic developer resources band", () => {
    renderPage();
    expect(
      screen.queryByRole("heading", {
        name: /Next steps for Solana developers/,
      }),
    ).toBeNull();
  });

  it("adds the referral code to the intake form URL", () => {
    expect(buildIntakeUrl("https://tally.so/r/abc", "jh")).toBe(
      "https://tally.so/r/abc?ref=jh",
    );
    expect(buildIntakeUrl("https://tally.so/r/abc", "")).toBe(
      "https://tally.so/r/abc?ref=website",
    );
    expect(buildIntakeUrl("", "jh")).toBe("");
  });

  it("accepts only short staff codes as referrals", () => {
    expect(sanitizeReferral(" JH ")).toBe("jh");
    expect(sanitizeReferral("jonas-h_2")).toBe("jonas-h_2");
    expect(sanitizeReferral("<script>")).toBe("");
    expect(sanitizeReferral("a".repeat(33))).toBe("");
    expect(sanitizeReferral(null)).toBe("");
  });
});
