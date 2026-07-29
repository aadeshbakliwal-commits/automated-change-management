import { test, expect } from "@playwright/test";

const TEMPLATE =
  "http://localhost:5199/vision/admin/change-process/templates/CHG-ACCESS-001";

const grid = 'ul[aria-label="Request form field cards"]';

async function columnCount(page: import("@playwright/test").Page) {
  return page
    .locator(grid)
    .first()
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
}

/**
 * The copilot panel narrows the grid without narrowing the window, so these
 * assert the container query rather than a viewport breakpoint.
 */
test("keeps three columns while the grid is wide", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(TEMPLATE);

  expect(await columnCount(page)).toBe(3);
});

test("drops to two columns once the copilot panel squeezes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(TEMPLATE);
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();
  await page.waitForTimeout(400);

  expect(await columnCount(page)).toBe(2);
});

test("an opened tile stacks its two halves when squeezed", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(TEMPLATE);

  const card = page.locator("li").filter({ hasText: "Severity" }).first();
  const openTile = async () => {
    await card.getByRole("button").first().click();
    await page.waitForTimeout(700);
  };

  // Wide: setup and preview sit side by side.
  await openTile();
  await expect(card).toHaveCSS(
    "grid-template-areas",
    /"heading preview close"/,
  );

  // Squeezed: they stack, and the rule between them turns horizontal.
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();
  await page.waitForTimeout(600);
  await expect(card).toHaveCSS("grid-template-areas", /"preview preview"/);

  const side = card.locator("[data-preview-side]");
  await expect(side).toHaveCSS("border-top-width", "1px");
  await expect(side).toHaveCSS("border-left-width", "0px");
});

test("an opened tile still spans the squeezed grid", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(TEMPLATE);
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();
  await page.waitForTimeout(400);

  await page
    .locator("li")
    .filter({ hasText: "Severity" })
    .first()
    .getByRole("button")
    .first()
    .click();
  await page.waitForTimeout(700);

  const { gridWidth, widest } = await page
    .locator(grid)
    .first()
    .evaluate((el) => ({
      gridWidth: el.getBoundingClientRect().width,
      widest: Math.max(
        ...Array.from(el.children).map((c) => c.getBoundingClientRect().width),
      ),
    }));

  expect(widest).toBeGreaterThan(gridWidth * 0.8);
});
