import { test, expect } from '@playwright/test';

// Every release ships side by side, so each route has to render its own version
// rather than falling through to the latest one.
const routes = [
  { path: '/v7', versionLabel: 'v7.0' },
  { path: '/v8', versionLabel: 'v8.0' },
  { path: '/v9', versionLabel: 'v9.0' },
  { path: '/latest', versionLabel: 'v9.0' },
  { path: '/vision', versionLabel: 'Vision' },
  { path: '/v8/admin/change-process', versionLabel: 'v8.0' },
  { path: '/v9/admin/change-process', versionLabel: 'v9.0' },
];

for (const { path, versionLabel } of routes) {
  test(`${path} renders ${versionLabel}`, async ({ page }) => {
    const crashes: string[] = [];
    page.on('pageerror', error => crashes.push(error.message));

    await page.goto(path);
    await page.waitForLoadState('networkidle');

    await expect(
      page.getByRole('button', { name: versionLabel, exact: true }),
    ).toBeVisible();
    expect(crashes).toEqual([]);
  });
}
