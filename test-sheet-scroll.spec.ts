import { test, expect } from '@playwright/test';

test('sheet should not cause root-level horizontal scrolling', async ({ page }) => {
  // Navigate to the draft page
  await page.goto('http://localhost:5173/admin/change-process/draft');
  
  // Wait for page to load
  await page.waitForLoadState('networkidle');
  
  // Check initial state - no horizontal scroll
  const initialScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  const initialClientWidth = await page.evaluate(() => document.documentElement.clientWidth);
  
  console.log('Initial scrollWidth:', initialScrollWidth);
  console.log('Initial clientWidth:', initialClientWidth);
  console.log('Initial horizontal overflow:', initialScrollWidth > initialClientWidth);
  
  // Find and click "View policy" button
  const viewPolicyButton = page.getByRole('button', { name: 'View policy' });
  await viewPolicyButton.click();
  
  // Wait for sheet to open
  await page.waitForTimeout(500);
  
  // Check with sheet open - should still have no horizontal scroll
  const sheetScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  const sheetClientWidth = await page.evaluate(() => document.documentElement.clientWidth);
  
  console.log('Sheet open scrollWidth:', sheetScrollWidth);
  console.log('Sheet open clientWidth:', sheetClientWidth);
  console.log('Sheet open horizontal overflow:', sheetScrollWidth > sheetClientWidth);
  
  // Verify no horizontal scrolling
  expect(sheetScrollWidth).toBeLessThanOrEqual(sheetClientWidth + 1); // +1 for rounding
});
