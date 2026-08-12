import { test, expect } from '@playwright/test';

// Every release ships side by side, so each route has to render its own version
// rather than falling through to the latest one. The latest release names its
// channel, since GA and EAP are the same version read two ways.
const routes = [
  { path: '/v7', versionLabel: 'v7.0' },
  { path: '/v8', versionLabel: 'v8.0' },
  { path: '/v9', versionLabel: 'V9.0 GA' },
  { path: '/latest', versionLabel: 'V9.0 GA' },
  { path: '/eap', versionLabel: 'V9.0 EAP' },
  { path: '/vision', versionLabel: 'Vision' },
  { path: '/v8/admin/change-process', versionLabel: 'v8.0' },
  { path: '/v9/admin/change-process', versionLabel: 'V9.0 GA' },
  { path: '/eap/admin/change-process', versionLabel: 'V9.0 EAP' },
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

// Landing on a channel isn't enough — the admin nav has to keep it. A subnav
// item that navigates without the prefix drops the reader onto GA.
test('admin subnav keeps the EAP channel', async ({ page }) => {
  await page.goto('/eap/admin');
  await page.waitForLoadState('networkidle');

  await page.getByRole('button', { name: 'Change playbooks' }).click();

  await expect(page).toHaveURL(/\/eap\/admin\/change-process\/templates/);
  await expect(
    page.getByRole('button', { name: 'V9.0 EAP', exact: true }),
  ).toBeVisible();
});
