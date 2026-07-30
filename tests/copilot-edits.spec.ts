import { test, expect } from "@playwright/test";

const TEMPLATE =
  "http://localhost:5199/vision/admin/change-process/templates/CHG-ACCESS-001";

type Page = import("@playwright/test").Page;

/** Picks a request form field. Assumes the copilot panel is already open. */
async function pickField(page: Page, fieldName: string) {
  await page
    .getByRole("button", { name: "Pick a part of the page to ask about" })
    .click();

  const card = page.locator("li").filter({ hasText: fieldName }).first();
  await card.hover({ position: { x: 3, y: 3 } });
  await expect(page.getByTestId("copilot-picker-label")).toHaveText(
    `${fieldName} field`,
  );
  await card.click({ position: { x: 3, y: 3 } });
}

/** Opens the copilot, then attaches a field. */
async function attachField(page: Page, fieldName: string) {
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();
  await pickField(page, fieldName);
}

async function ask(page: Page, fieldName: string, instruction: string) {
  const input = page.getByPlaceholder(`Ask about ${fieldName} field`);
  await input.fill(instruction);
  await input.press("Enter");
}

test("making a field optional changes the form", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);

  const titleCard = page.locator("li").filter({ hasText: "Title" }).first();
  await expect(titleCard).toContainText("(required)");

  await attachField(page, "Title");
  await ask(page, "Title", "make it optional");

  await expect(page.getByText("is now optional", { exact: false })).toBeVisible({
    timeout: 10000,
  });
  // The card itself has to have lost its required marker.
  await expect(titleCard).not.toContainText("(required)");
});

test("moving a field puts it under a different step", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);

  await attachField(page, "Business justification");
  await ask(page, "Business justification", "move it to the schedule step");

  await expect(
    page.getByText("Moved “Business justification” to the Schedule step."),
  ).toBeVisible({ timeout: 10000 });

  // The By steps view is what actually proves it moved.
  await page.getByText("By steps").click();
  const scheduleStep = page
    .locator("li")
    .filter({ hasText: "Schedule" })
    .first();
  await expect(scheduleStep).toContainText("Business justification");
});

const RENAME_PHRASINGS = [
  "change name tu Dupa",
  "change the name to Dupa",
  "rename it to Dupa",
  'call it "Dupa"',
];

for (const phrasing of RENAME_PHRASINGS) {
  test(`renames from "${phrasing}"`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto(TEMPLATE);

    await attachField(page, "Title");
    await ask(page, "Title", phrasing);

    await expect(
      page.getByText("Renamed “Title” to “Dupa”."),
    ).toBeVisible({ timeout: 10000 });
  });
}

test("a field can be renamed twice", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);

  await attachField(page, "Title");
  await ask(page, "Title", "rename it to Dupa");
  await expect(page.getByText("Renamed “Title” to “Dupa”.")).toBeVisible({
    timeout: 10000,
  });
  await expect(
    page.locator("li").filter({ hasText: "Dupa" }).first(),
  ).toBeVisible();

  // The card now reads "Dupa", so attaching it again has to still resolve to
  // the same underlying field.
  await page
    .getByRole("button", { name: "Remove Title field from the question" })
    .click();
  await pickField(page, "Dupa");
  await ask(page, "Dupa", "rename it to Reason");

  await expect(
    page.locator("li").filter({ hasText: "Reason" }).first(),
  ).toBeVisible({ timeout: 10000 });
});

test("an auto-filled field cannot be moved between steps", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);

  await attachField(page, "Requester");
  await ask(page, "Requester", "move it to the basics step");

  await expect(
    page.getByText("filled in when the draft is created", { exact: false }),
  ).toBeVisible({ timeout: 10000 });

  // It stays where it was. "Change request" is unique to the Draft step.
  await page.getByText("By steps").click();
  const draftStep = page
    .locator("li")
    .filter({ hasText: "Change request" })
    .first();
  await expect(draftStep).toContainText("Requester");
});

test("an auto-filled field can still be renamed", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);

  await attachField(page, "Requester");
  await ask(page, "Requester", "rename it to Raised by");

  await expect(
    page.getByText("Renamed “Requester” to “Raised by”."),
  ).toBeVisible({ timeout: 10000 });
});

test("an instruction it cannot apply says so and offers what it can", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(TEMPLATE);

  await attachField(page, "Severity");
  await ask(page, "Severity", "turn this into a colour picker");

  // Names the limit instead of asking again for a change already described.
  await expect(
    page.getByText("I can't make that change to “Severity” yet", {
      exact: false,
    }),
  ).toBeVisible({ timeout: 10000 });
});
