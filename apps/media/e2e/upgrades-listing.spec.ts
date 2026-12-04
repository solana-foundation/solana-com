import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

for (const width of [1280, 390]) {
  test(`translated stage badges stay inside list rows at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/fr/upgrades");

    const badges = page
      .locator("li")
      .getByText("Activation de la fonctionnalité en attente", { exact: true })
      .filter({ visible: true });
    await expect(badges.first()).toBeVisible();
    for (const badge of await badges.all()) {
      const fits = await badge.evaluate((element) => {
        const rowBounds = element.closest("li")!.getBoundingClientRect();
        const badgeBounds = element.getBoundingClientRect();
        return (
          element.scrollWidth <= element.clientWidth &&
          badgeBounds.left >= rowBounds.left &&
          badgeBounds.right <= rowBounds.right
        );
      });
      expect(fits).toBe(true);
    }
    await expectNoOverflow(page);
  });
}

async function expectNoOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
}

async function screenshot(page: Page, name: string) {
  if (process.env.UPGRADES_SCREENSHOTS) {
    await page
      .locator("section")
      .filter({
        has: page.getByRole("heading", { name: "Solana Upgrades", level: 1 }),
      })
      .screenshot({
        path: path.join(process.env.UPGRADES_SCREENSHOTS, `${name}.jpg`),
        quality: 80,
        animations: "disabled",
        style: "nextjs-portal, header { visibility: hidden; }",
      });
  }
}

for (const width of [1440, 390]) {
  test(`stage filter, inline clients and article links at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(() => {
      localStorage.setItem(
        "cookie_consent",
        JSON.stringify({ value: false, timeToExpire: Date.now() + 86400000 }),
      );
    });
    await page.goto("/upgrades");

    // The only filter is a row of small stage buttons.
    await expect(page.locator("select")).toHaveCount(0);
    const stages = page.getByRole("group", { name: "Upgrade stage" });
    const all = stages.getByRole("button", { name: "All stages" });
    await expect(all).toHaveAttribute("aria-pressed", "true");

    await expect(
      page.getByRole("heading", { name: "Solana 2.0", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Unscheduled", exact: true }),
    ).toBeVisible();

    // Supported clients sit in the version header, linking to release notes.
    await expect(
      page.getByRole("link", { name: "Agave v4.5 release notes" }),
    ).toHaveAttribute(
      "href",
      "https://github.com/anza-xyz/agave/wiki/v4.5-Release-Schedule",
    );
    await expect(
      page.getByRole("link", { name: "Firedancer v26.10.8 release notes" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "96 Accounts per V1 Transaction" }),
    ).toBeVisible();
    // Rent reduction's remaining steps are listed under the version they
    // ship in, while its shipped steps stay with Agave 4.2.
    const solana2 = page
      .locator("section")
      .filter({
        has: page.getByRole("heading", { name: "Solana 2.0", exact: true }),
      })
      .last();
    await expect(
      solana2.getByRole("link", { name: "Reduced Rent" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Deeper CPI Nesting", exact: true }),
    ).toBeVisible();
    await expectNoOverflow(page);
    await screenshot(page, `upgrades-all-${width}`);

    await stages
      .getByRole("button", { name: "Pending Feature Activation" })
      .click();
    await expect(
      page.getByRole("link", { name: "sBPFv3 Programs" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Reduced Rent" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Reduced Slot Times" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Solana 3.0", exact: true }),
    ).toHaveCount(0);

    await all.click();
    await expect(
      page.getByRole("heading", { name: "Solana 3.0", exact: true }),
    ).toBeVisible();

    // Pre-1.0 Agave releases are bundled under Solana Beta, and fully live
    // releases collapse to their header row.
    const beta = page.locator("details").filter({
      has: page.getByRole("heading", { name: "Solana Beta", exact: true }),
    });
    await expect(beta).not.toHaveAttribute("open", "");
    await beta.locator("summary").first().click();
    const legacy = beta.locator("details").filter({
      has: page.getByRole("heading", { name: "Agave 4.1", exact: true }),
    });
    await expect(legacy).not.toHaveAttribute("open", "");
    await expect(
      beta.locator("details").filter({
        has: page.getByRole("heading", { name: "Agave 4.2", exact: true }),
      }),
    ).not.toHaveAttribute("open", "");
    await legacy.locator("summary").click();
    await expect(legacy.locator('a[href="/upgrades/p-token"]')).toBeVisible();

    // Both the preserved legacy overview and an individual upgrade still resolve.
    await page.goto("/upgrades/agave-4-2-release-overview");
    await expect(
      page.getByRole("heading", {
        name: "Agave 4.2 Release Overview",
        level: 1,
        exact: true,
      }),
    ).toBeVisible();
    await page.goto("/upgrades/cpi-nesting-depth");
    await expect(
      page.getByRole("heading", {
        name: "Deeper CPI Nesting",
        level: 1,
        exact: true,
      }),
    ).toBeVisible();
  });
}
