import { test } from '@playwright/test';

test('debug tag removal', async ({ page }) => {
  page.on('console', msg => console.log('CONSOLE:', msg.text()));
  page.on('pageerror', error => console.log('ERROR:', error.message));

  await page.goto('/v4');
  await page.waitForTimeout(2000);

  // Open filter drawer
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.waitForTimeout(500);

  // Focus on Type input to open dropdown
  const typeCombobox = page.locator('[role="combobox"]').first();
  await typeCombobox.click();
  await page.waitForTimeout(500);

  // Select Standard
  const standardOption = page.getByRole('option', { name: 'Standard' });
  if (await standardOption.isVisible()) {
    await standardOption.click();
    await page.waitForTimeout(1000);
    console.log('Selected Standard');

    // Take screenshot
    await page.screenshot({ path: 'test-results/tag-selected.png' });

    // Try to find and click the tag remove button
    const tagClose = page.locator('button[aria-label*="Remove"], svg[data-garden-id="tags.close"]').first();
    const isVisible = await tagClose.isVisible().catch(() => false);
    console.log('Tag close button visible:', isVisible);

    if (isVisible) {
      await tagClose.click();
      await page.waitForTimeout(1000);
      console.log('Clicked tag close');
      await page.screenshot({ path: 'test-results/after-tag-remove.png' });
    }
  }
});
