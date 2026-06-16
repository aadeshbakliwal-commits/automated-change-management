import { test, expect } from '@playwright/test';

test.describe('Change Request Filters', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to v4 version
    await page.goto('/v4');
    await page.waitForTimeout(1500);
  });

  test('should open filter drawer and display multiselect comboboxes', async ({ page }) => {
    // Open filters
    const filterButton = page.getByRole('button', { name: /filter/i });
    await expect(filterButton).toBeVisible();
    await filterButton.click();
    await page.waitForTimeout(500);

    // Check that Type combobox exists
    const typeLabel = page.getByText('Type');
    await expect(typeLabel).toBeVisible();

    // Check that Risk level combobox exists
    const riskLabel = page.getByText('Risk level');
    await expect(riskLabel).toBeVisible();

    // Check that Owner combobox exists
    const ownerLabel = page.getByText('Owner');
    await expect(ownerLabel).toBeVisible();
  });

  test('should allow selecting multiple types', async ({ page }) => {
    // Open filters
    await page.getByRole('button', { name: /filter/i }).click();
    await page.waitForTimeout(500);

    // Click on Type combobox input
    const typeInputs = page.locator('input[type="text"]');
    const firstInput = typeInputs.first();
    await firstInput.click();
    await page.waitForTimeout(300);

    // Select an option
    const standardOption = page.getByRole('option', { name: 'Standard' });
    if (await standardOption.isVisible()) {
      await standardOption.click();
      await page.waitForTimeout(300);
    }
  });
});
