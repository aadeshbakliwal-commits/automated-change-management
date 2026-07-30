import { test, expect } from "@playwright/test";

const TEMPLATE =
  "http://localhost:5199/vision/admin/change-process/templates/CHG-ACCESS-001";

type Page = import("@playwright/test").Page;

const IMPLEMENTATION = '[data-copilot-id="phase-Implementation"]';
const FIRST_TASK = '[data-copilot-id^="task-Implementation|"]';

async function openCopilot(page: Page) {
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();
}

/** Picks whatever the selector points at, by its top-left corner. */
async function pick(page: Page, selector: string) {
  await page
    .getByRole("button", { name: "Pick a part of the page to ask about" })
    .click();
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  await target.hover({ position: { x: 3, y: 3 } });
  await target.click({ position: { x: 3, y: 3 } });
}

async function ask(page: Page, instruction: string) {
  const input = page.locator('input[placeholder^="Ask about"]');
  await input.fill(instruction);
  await input.press("Enter");
}

test("renames a task", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await openCopilot(page);
  await pick(page, FIRST_TASK);
  await ask(page, "rename it to Provision the account");

  await expect(
    page.getByText("Renamed the task to “Provision the account”."),
  ).toBeVisible({ timeout: 10000 });
  await expect(
    page.locator(IMPLEMENTATION).getByText("Provision the account"),
  ).toBeVisible();
});

test("changes a task description", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await openCopilot(page);
  await pick(page, FIRST_TASK);
  await ask(page, "change the description to Raise the account in Okta");

  await expect(
    page.getByText("Updated the task's description."),
  ).toBeVisible({ timeout: 10000 });
  await expect(
    page.locator(IMPLEMENTATION).getByText("Raise the account in Okta"),
  ).toBeVisible();
});

test("adds a task to a phase", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await expect(page.locator(IMPLEMENTATION)).toContainText("4 tasks");

  await openCopilot(page);
  await pick(page, IMPLEMENTATION);
  await ask(page, "add a task called Verify access in Okta");

  await expect(
    page.getByText("Added “Verify access in Okta” to the Implementation phase."),
  ).toBeVisible({ timeout: 10000 });
  await expect(page.locator(IMPLEMENTATION)).toContainText("5 tasks");
  await expect(
    page.locator(IMPLEMENTATION).getByText("Verify access in Okta"),
  ).toBeVisible();
});

test("removes a task and renumbers the rest", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await expect(page.locator(IMPLEMENTATION)).toContainText("4 tasks");

  await openCopilot(page);
  await pick(page, FIRST_TASK);
  await ask(page, "remove it");

  await expect(
    page.getByText("Removed the task from the Implementation phase."),
  ).toBeVisible({ timeout: 10000 });
  await expect(page.locator(IMPLEMENTATION)).toContainText("3 tasks");
  await expect(
    page.locator(IMPLEMENTATION).getByText("Create identity record in Okta"),
  ).toHaveCount(0);
});

test("an unsupported task change says what it can do", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await openCopilot(page);
  await pick(page, FIRST_TASK);
  await ask(page, "assign this to the security team");

  await expect(
    page.getByText("I can't make that change to that task yet", {
      exact: false,
    }),
  ).toBeVisible({ timeout: 10000 });
});
