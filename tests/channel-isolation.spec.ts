import { test, expect } from '@playwright/test';

// GA, EAP, and Vision are one build served from three paths, so they share an
// origin and therefore share browser storage unless every key is named after
// its channel. A demo that publishes a policy in one channel must not change
// what the other two show.

const POLICY_PAGE = '/admin/change-process';

const channels = [
  { name: 'GA', path: `/v9${POLICY_PAGE}`, key: 'v9:changeProcessActiveVersion', version: '4.4' },
  { name: 'EAP', path: `/eap${POLICY_PAGE}`, key: 'v9-eap:changeProcessActiveVersion', version: '5.5' },
  { name: 'Vision', path: `/vision${POLICY_PAGE}`, key: 'vision:changeProcessActiveVersion', version: '6.6' },
];

test('each channel reads its own published policy version', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(seeds => {
    seeds.forEach(({ key, version }) => localStorage.setItem(key, version));
  }, channels.map(({ key, version }) => ({ key, version })));

  for (const { name, path, version } of channels) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');

    await expect(
      page.getByText(version, { exact: false }).first(),
      `${name} should show its own version ${version}`,
    ).toBeVisible();

    const others = channels.filter(channel => channel.version !== version);
    for (const other of others) {
      await expect(
        page.getByText(other.version, { exact: false }),
        `${name} must not show ${other.name}'s version ${other.version}`,
      ).toHaveCount(0);
    }
  }
});

test('the bare unprefixed key no longer reaches any channel', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('changeProcessActiveVersion', '9.9');
  });

  for (const { name, path } of channels) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');

    await expect(
      page.getByText('9.9', { exact: false }),
      `${name} must ignore the unscoped key`,
    ).toHaveCount(0);
  }
});

test('the product tray keeps each channel inside itself', async ({ page }) => {
  for (const { name, path, expected } of [
    { name: 'EAP', path: '/eap/admin', expected: '/eap/admin' },
    { name: 'Vision', path: '/vision/admin', expected: '/vision/admin' },
  ]) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');

    // The tray is collapsed behind the first control in the admin chrome.
    await page.locator('button').first().click();

    const href = await page
      .locator('a', { hasText: 'Admin Center' })
      .first()
      .getAttribute('href');

    expect(href, `${name}'s tray should point at ${expected}`).toBe(expected);
  }
});
