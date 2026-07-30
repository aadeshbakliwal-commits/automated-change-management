import { test, expect } from "@playwright/test";

const TEMPLATE =
  "http://localhost:5199/vision/admin/change-process/templates/CHG-DB-001";

type Page = import("@playwright/test").Page;

async function attach(page: Page, targetId: string, label: string) {
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();
  await page
    .getByRole("button", { name: "Pick a part of the page to ask about" })
    .click();

  const item = page.locator(`[data-copilot-id="${targetId}"]`).first();
  await item.scrollIntoViewIfNeeded();
  await item.hover({ position: { x: 3, y: 3 } });
  await item.click({ position: { x: 3, y: 3 } });
  await expect(page.getByPlaceholder(`Ask about ${label}`)).toBeVisible();
}

async function ask(page: Page, label: string, instruction: string) {
  const input = page.getByPlaceholder(`Ask about ${label}`);
  await input.fill(instruction);
  await input.press("Enter");
}

const strip = '[data-copilot-id="meta-risk"]';

test("changes the risk level", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await expect(page.locator(strip)).toContainText("High");

  await attach(page, "meta-risk", "Risk");
  await ask(page, "Risk", "set this to Low");

  await expect(page.getByText("Risk is now Low.")).toBeVisible({
    timeout: 10000,
  });
  await expect(page.locator(strip)).toContainText("Low");
});

test("changes the change type", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await attach(page, "meta-change-type", "Change type");
  await ask(page, "Change type", "make it an Emergency change");

  await expect(
    page.getByText("This is now an Emergency change."),
  ).toBeVisible({ timeout: 10000 });
  await expect(
    page.locator('[data-copilot-id="meta-change-type"]'),
  ).toContainText("Emergency");
});

test("changes the category", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await attach(page, "meta-category", "Category");
  await ask(page, "Category", "change it to Infrastructure");

  await expect(page.getByText("The category is now “Infrastructure”.")).toBeVisible(
    { timeout: 10000 },
  );
  await expect(
    page.locator('[data-copilot-id="meta-category"]'),
  ).toContainText("Infrastructure");
});

test("refuses a risk level that does not exist", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await attach(page, "meta-risk", "Risk");
  await ask(page, "Risk", "set this to Catastrophic");

  await expect(
    page.getByText("Risk can be Low, Medium, High", { exact: false }),
  ).toBeVisible({ timeout: 10000 });
  // The real value is untouched.
  await expect(page.locator(strip)).toContainText("High");
});
