import { test, expect } from '@playwright/test';

test('capture console errors', async ({ page }) => {
  const errors: string[] = [];
  const warnings: string[] = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
    if (msg.type() === 'warning') {
      warnings.push(msg.text());
    }
  });

  page.on('pageerror', error => {
    errors.push(`Page error: ${error.message}`);
  });

  await page.goto('/v4');
  await page.waitForTimeout(3000);

  console.log('\n=== CONSOLE ERRORS ===');
  errors.forEach(err => console.log(err));

  console.log('\n=== CONSOLE WARNINGS ===');
  warnings.forEach(warn => console.log(warn));

  if (errors.length > 0) {
    console.log(`\nTotal errors: ${errors.length}`);
  }
});
