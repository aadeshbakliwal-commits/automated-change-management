import { test } from '@playwright/test';

test('test tag removal', async ({ page }) => {
  const errors: string[] = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
      console.log('ERROR:', msg.text());
    }
  });

  page.on('pageerror', error => {
    errors.push(`Page error: ${error.message}`);
    console.log('PAGE ERROR:', error.message);
  });

  await page.goto('/v4');
  await page.waitForTimeout(2000);

  // Open filter drawer
  await page.getByRole('button').filter({ hasText: 'Filter' }).click();
  await page.waitForTimeout(500);

  // Click into Type combobox
  const typeInput = page.locator('input').first();
  await typeInput.click();
  await page.waitForTimeout(300);

  // Select an option
  const option = page.getByRole('option', { name: 'Standard' }).first();
  if (await option.isVisible()) {
    await option.click();
    await page.waitForTimeout(500);
    console.log('Selected Standard');

    // Try to remove the tag
    const tag = page.locator('[data-garden-id="tags.close"]').first();
    if (await tag.isVisible()) {
      console.log('Clicking tag close button...');
      await tag.click();
      await page.waitForTimeout(1000);
      console.log('Tag removed');
    }
  }

  if (errors.length > 0) {
    console.log('\n=== ERRORS ===');
    errors.forEach(err => console.log(err));
  }
});
