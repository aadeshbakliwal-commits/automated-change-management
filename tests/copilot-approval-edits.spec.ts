import { test, expect } from "@playwright/test";

// Database Schema Update is one of the playbooks that requires sign-off.
const TEMPLATE =
  "http://localhost:5199/vision/admin/change-process/templates/CHG-DB-001";

type Page = import("@playwright/test").Page;

async function attachApprovals(page: Page) {
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();
  await page
    .getByRole("button", { name: "Pick a part of the page to ask about" })
    .click();

  const section = page.locator('[data-copilot-id="approvals"]').first();
  await section.scrollIntoViewIfNeeded();
  await section.hover({ position: { x: 3, y: 3 } });
  await section.click({ position: { x: 3, y: 3 } });
}

async function ask(page: Page, instruction: string) {
  const input = page.getByPlaceholder("Ask about Approvals");
  await input.fill(instruction);
  await input.press("Enter");
}

test("adds an approver to a step", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await attachApprovals(page);
  await ask(page, "add an approver Security lead to step 1");

  await expect(
    page.getByText("Added “Security lead” as an approver on step 1."),
  ).toBeVisible({ timeout: 10000 });
  await expect(page.getByText("Security lead").last()).toBeVisible();
});

test("removes an approver", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await expect(page.getByText("Security reviewer").first()).toBeVisible();

  await attachApprovals(page);
  await ask(page, "remove Security reviewer");

  await expect(
    page.getByText("Removed “Security reviewer” from the approvers."),
  ).toBeVisible({ timeout: 10000 });

  // Scoped to the page, since the copilot's own reply names the approver too.
  await expect(
    page
      .locator('[data-copilot-id="approvals"]')
      .last()
      .getByText("Security reviewer"),
  ).toHaveCount(0);
});

test("changes the approval request subject", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await attachApprovals(page);
  await ask(page, "change the subject to Please approve the schema change");

  await expect(
    page.getByText("The approval request subject is now"),
  ).toBeVisible({ timeout: 10000 });
  await expect(
    page.getByText("Please approve the schema change").last(),
  ).toBeVisible();
});

test("changes the approval request description", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await attachApprovals(page);
  await ask(page, "change the description to Review the migration plan first");

  await expect(
    page.getByText("Updated the approval request description."),
  ).toBeVisible({ timeout: 10000 });
  await expect(
    page.getByText("Review the migration plan first").last(),
  ).toBeVisible();
});

test("makes approvals optional for the playbook", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await expect(page.getByText("No approvals required")).toHaveCount(0);

  await attachApprovals(page);
  await ask(page, "approvals are not required for this playbook");

  await expect(
    page.getByText("Approvals are no longer required", { exact: false }),
  ).toBeVisible({ timeout: 10000 });
  // The section swaps to the pre-approved notice.
  await expect(page.getByText("No approvals required")).toBeVisible();
});

test("an unsupported approval change says what it can do", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);
  await attachApprovals(page);
  await ask(page, "route this through the change advisory board on Fridays");

  await expect(
    page.getByText("I can't make that change to the approvals yet", {
      exact: false,
    }),
  ).toBeVisible({ timeout: 10000 });
});
