import { test, expect } from '@playwright/test';

test('test filter drawer interaction', async ({ page }) => {
  await page.goto('/v4');
  await page.waitForTimeout(2000);

  // Take screenshot of initial state
  await page.screenshot({ path: 'test-results/01-initial.png', fullPage: true });

  // Find and click filter button
  const filterButton = page.getByRole('button').filter({ hasText: 'Filter' });
  console.log('Looking for filter button...');
  const isVisible = await filterButton.isVisible();
  console.log('Filter button visible:', isVisible);

  if (isVisible) {
    await filterButton.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'test-results/02-drawer-open.png', fullPage: true });

    // Try to find the comboboxes
    const labels = await page.locator('label').allTextContents();
    console.log('Labels found:', labels);

    const inputs = await page.locator('input').count();
    console.log('Input count:', inputs);
  } else {
    console.log('Filter button not found');
  }
});
