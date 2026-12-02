import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

for (const width of [1280, 390]) {
  test(`translated stage badges stay inside list rows at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/fr/upgrades");

    const badges = page
      .getByText("Activation de la fonctionnalité en attente", { exact: true })
      .filter({ visible: true });
    await expect(badges.first()).toBeVisible();
    for (const badge of await badges.all()) {
      const fits = await badge.evaluate((element) => {
        const rowBounds = element.closest("tr")!.getBoundingClientRect();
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
  test(`protocol selection, reset and article links at ${width}px`, async ({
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
    const protocol = page.getByLabel("Protocol version", { exact: true });
    const client = page.getByLabel("Validator client", { exact: true });
    const clientVersion = page.getByLabel("Client version", { exact: true });
    const clear = page.getByRole("button", {
      name: "Clear filters",
      exact: true,
    });
    const selectedLabel = (select: typeof protocol) =>
      select.evaluate(
        (element: HTMLSelectElement) => element.selectedOptions[0]?.label,
      );
    // Filters are dropdowns only: no toggle buttons and no list/grid switch.
    await expect(
      page.getByRole("button", { name: "Solana 2.0", exact: true }),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Grid" })).toHaveCount(0);
    expect(await selectedLabel(protocol)).toBe("All versions");
    await expect(clear).toBeDisabled();
    await expect(
      page.getByRole("heading", { name: "Unscheduled", exact: true }),
    ).toBeVisible();
    await expectNoOverflow(page);
    await screenshot(page, `upgrades-all-${width}`);

    await protocol.selectOption({ label: "Solana 2.0" });
    await expect(clear).toBeEnabled();
    await expect(
      page.getByRole("heading", { name: "Solana 2.0", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Solana 1.0", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByText("Version TBA", { exact: true }).filter({ visible: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Agave v4.5 release notes" }),
    ).toHaveAttribute(
      "href",
      "https://github.com/anza-xyz/agave/wiki/v4.5-Release-Schedule",
    );
    await expect(
      page.getByRole("link", { name: "More Accounts per Transaction" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Unscheduled", exact: true }),
    ).toHaveCount(0);
    await expectNoOverflow(page);
    await screenshot(page, `upgrades-solana2-${width}`);

    await protocol.selectOption({ label: "Solana 1.0" });
    await expect(
      page.getByRole("link", { name: "Agave v4.4.1 release notes" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Firedancer v26.10.8 release notes" }),
    ).toBeVisible();
    await expect(
      page
        .getByText("Protocol: Shipped", { exact: true })
        .filter({ visible: true }),
    ).toBeVisible();
    await expect(
      page
        .getByText("Pending Feature Activation", { exact: true })
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Agave v4.5 release notes" }),
    ).toHaveCount(0);

    await expect(
      page.getByRole("link", { name: "Deeper CPI Nesting", exact: true }),
    ).toBeVisible();
    await expectNoOverflow(page);
    await screenshot(page, `upgrades-solana1-${width}`);

    await protocol.selectOption({ label: "All versions" });
    await expect(clear).toBeDisabled();
    await expect(
      page.getByRole("heading", { name: "Unscheduled", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Agave v4.5 release notes" }),
    ).toBeVisible();

    // Child client and client-version filters narrow protocol versions and highlight matches.
    await client.selectOption({ label: "Firedancer" });
    await expect(
      page.getByRole("heading", { name: "Solana 2.0", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Solana 1.0", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Unscheduled", exact: true }),
    ).toHaveCount(0);

    await clientVersion.selectOption({ label: "Firedancer v26.10.8" });
    await expect(
      page.getByRole("heading", { name: "Solana 1.0", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Solana 2.0", exact: true }),
    ).toHaveCount(0);
    await expect(
      page
        .locator('li[data-highlighted="true"]')
        .filter({ hasText: "Firedancer" })
        .filter({ visible: true }),
    ).toHaveCount(1);
    await expectNoOverflow(page);

    await clear.click();
    expect(await selectedLabel(protocol)).toBe("All versions");
    expect(await selectedLabel(client)).toBe("All clients");
    expect(await selectedLabel(clientVersion)).toBe("All client versions");
    await expect(
      page.getByRole("heading", { name: "Unscheduled", exact: true }),
    ).toBeVisible();

    // Legacy option and stage filter isolate legacy and stage-specific work.
    await protocol.selectOption({ label: "Legacy client releases" });
    await expect(
      page.getByRole("heading", { name: "Agave 4.2", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Solana 1.0", exact: true }),
    ).toHaveCount(0);

    await page.getByLabel("Upgrade stage").selectOption("partially_active");
    await expect(
      page.getByRole("link", { name: "Reduced Rent" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Reduced Slot Times" }),
    ).toHaveCount(0);

    await clear.click();

    const legacy = page
      .locator("details")
      .filter({
        has: page.getByRole("heading", { name: "Agave 4.1", exact: true }),
      })
      .filter({ visible: true });
    await legacy.locator("summary").click();
    await expect(
      legacy.getByText("Legacy client release", { exact: true }),
    ).toBeVisible();
    await expect(legacy.locator('a[href="/upgrades/p-token"]')).toBeVisible();

    // Completed section toggle expands and collapses completed releases.
    const expandCompleted = page
      .getByRole("button", { name: "Expand all", exact: true })
      .filter({ visible: true });
    await expandCompleted.click();
    await expect(
      page
        .getByRole("button", { name: "Collapse all", exact: true })
        .filter({ visible: true }),
    ).toBeVisible();
    await expect(
      page.locator('a[href="/upgrades/alpenglow"]').filter({ visible: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Collapse all", exact: true })
      .filter({ visible: true })
      .click();
    await expect(legacy).not.toHaveAttribute("open", "");
    await expect(
      page
        .getByRole("button", { name: "Expand all", exact: true })
        .filter({ visible: true }),
    ).toBeVisible();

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
