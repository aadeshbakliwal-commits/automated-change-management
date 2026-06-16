import { test } from '@playwright/test';

test('debug drawer content', async ({ page }) => {
  page.on('console', msg => console.log('BROWSER:', msg.text()));

  await page.goto('/v4');
  await page.waitForTimeout(2000);

  // Click filter button
  const filterButton = page.getByRole('button').filter({ hasText: 'Filter' });
  await filterButton.click();
  await page.waitForTimeout(1000);

  // Get all HTML content
  const drawerHTML = await page.locator('[role="dialog"]').innerHTML().catch(() => 'No dialog found');
  console.log('\n=== DRAWER HTML ===');
  console.log(drawerHTML);

  // Check for any divs in the drawer
  const allDivs = await page.locator('[role="dialog"] div').count();
  console.log('\nTotal divs in drawer:', allDivs);

  // Check for combobox elements
  const comboboxes = await page.locator('[role="combobox"]').count();
  console.log('Comboboxes found:', comboboxes);

  // Check for any inputs
  const inputs = await page.locator('[role="dialog"] input').count();
  console.log('Inputs in drawer:', inputs);

  // Get the drawer body specifically
  const bodyHTML = await page.locator('[role="dialog"] [class*="Body"]').innerHTML().catch(() => 'No body found');
  console.log('\n=== DRAWER BODY HTML ===');
  console.log(bodyHTML);
});
