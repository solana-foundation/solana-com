import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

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
    const all = page.getByRole("button", { name: "All versions", exact: true });
    const solana1 = page.getByRole("button", {
      name: "Solana 1.0",
      exact: true,
    });
    const solana2 = page.getByRole("button", {
      name: "Solana 2.0",
      exact: true,
    });
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("heading", { name: "Unscheduled", exact: true }),
    ).toBeVisible();
    await expectNoOverflow(page);
    await screenshot(page, `upgrades-all-${width}`);

    // Native buttons expose state, keep focus, and support keyboard activation.
    await solana2.focus();
    await page.keyboard.press("Enter");
    await expect(solana2).toBeFocused();
    await expect(solana2).toHaveAttribute("aria-pressed", "true");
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

    await solana1.click();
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

    if (width === 1440) {
      await page.getByRole("button", { name: "Grid", exact: true }).click();
      await expect(
        page.getByRole("button", { name: "Grid", exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.getByRole("heading", { name: "Deeper CPI Nesting", exact: true }),
      ).toBeVisible();
      await expectNoOverflow(page);
      await screenshot(page, "upgrades-solana1-grid-1440");
      await page.getByRole("button", { name: "List", exact: true }).click();
    }

    await all.click();
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("heading", { name: "Unscheduled", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Agave v4.5 release notes" }),
    ).toBeVisible();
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
