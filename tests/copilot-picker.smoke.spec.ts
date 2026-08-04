import { test, expect } from "@playwright/test";

const BASE = "http://localhost:5199";
const TEMPLATE = "/vision/admin/change-process/templates/CHG-ACCESS-001";

async function armPicker(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();
  await page
    .getByRole("button", { name: "Pick a part of the page to ask about" })
    .click();
}

test("names a curated part by its own label", async ({ page }) => {
  await page.goto(`${BASE}${TEMPLATE}`);
  await armPicker(page);

  // The card's own edge resolves to the card, which carries a curated name.
  const card = page.locator("li").filter({ hasText: "Title" }).first();
  await card.hover({ position: { x: 3, y: 3 } });
  await expect(page.getByTestId("copilot-picker-label")).toHaveText(
    "Title field",
  );

  await card.click({ position: { x: 3, y: 3 } });
  const input = page.getByPlaceholder("Ask about Title field");
  await expect(input).toBeVisible();

  // The caret is already in the input, so typing can start straight away.
  await expect(input).toBeFocused();
  await page.keyboard.type("make it optional");
  await expect(input).toHaveValue("make it optional");
});

test("goes granular into the text inside a curated part", async ({ page }) => {
  await page.goto(`${BASE}${TEMPLATE}`);
  await armPicker(page);

  // Pointing at the text inside the card resolves to the text, not the card.
  const card = page.locator("li").filter({ hasText: "Title" }).first();
  await card.getByText("No default value", { exact: true }).hover();
  await expect(page.getByTestId("copilot-picker-label")).toHaveText(
    "No default value",
  );
});

test("names an arbitrary part by the text it shows", async ({ page }) => {
  await page.goto(`${BASE}${TEMPLATE}`);
  await armPicker(page);

  // Nothing in the code knows about this node — it is labelled by its text.
  const category = page
    .getByText("Identity and Access Management", { exact: true })
    .first();
  await category.hover();
  await category.click({ force: true });

  const input = page.getByPlaceholder(
    "Ask about Identity and Access Management",
  );
  await expect(input).toBeVisible();

  await input.fill("Why this category?");
  await input.press("Enter");
  await expect(
    page.getByText("Identity and Access Management", { exact: false }).last(),
  ).toBeVisible({ timeout: 10000 });
});

test("picking never targets the copilot panel itself", async ({ page }) => {
  await page.goto(`${BASE}${TEMPLATE}`);
  await armPicker(page);

  await page.getByText("How can I help?").hover();
  // No chip appears, so the placeholder stays in its picking state.
  await expect(page.getByPlaceholder("Pick a part of the page")).toBeVisible();
});

test("field cards still render outside the copilot layout", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(`${BASE}/lab/components`);
  await expect(
    page.getByRole("list", { name: "Request form field cards" }).first(),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("v8 admin has no picker button", async ({ page }) => {
  await page.goto(`${BASE}/admin/change-process/templates/CHG-ACCESS-001`);
  await page.getByRole("button", { name: "Admin copilot", exact: true }).click();

  await expect(
    page.getByRole("button", { name: "Pick a part of the page to ask about" }),
  ).toHaveCount(0);
});
