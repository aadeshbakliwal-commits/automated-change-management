import { test, expect } from '@playwright/test';

// Reproduces the cross-view leak: comments made on the create-request wizard were
// floating on the change-requests list (both share the /v6 URL). A pin must only
// show when its anchored element actually exists on the current screen.

const PROJECT_KEY = 'change-management-prototype';
const STORE_KEY = `dc:data:${PROJECT_KEY}`;

const seed = {
  threads: [
    {
      // Anchored to the list's <h1> — exists on the list view → pin should show.
      id: 'test-present',
      project_key: PROJECT_KEY,
      route: '/v6',
      anchor: {
        selector: 'h1',
        tag: 'h1',
        elementText: 'Change requests',
        relX: 0.5, relY: 0.5, pageRelX: 0.5, pageRelY: 0.05,
        view: { s: '', h: '', sig: '' },
      },
      resolved: false,
      created_by: 'Tester',
      created_at: '2026-01-01T00:00:00.000Z',
    },
    {
      // Anchored to an element that does NOT exist on the list (mimics a comment
      // created on the wizard) → pin must be hidden, not floated.
      id: 'test-absent',
      project_key: PROJECT_KEY,
      route: '/v6',
      anchor: {
        selector: 'div.dc-nonexistent-xyz-12345',
        tag: 'div',
        elementText: 'NONEXISTENT_TEXT_QWERTY_98765',
        relX: 0.5, relY: 0.5, pageRelX: 0.5, pageRelY: 0.5,
        view: { s: '', h: '', sig: '' },
      },
      resolved: false,
      created_by: 'Tester',
      created_at: '2026-01-01T00:00:01.000Z',
    },
  ],
  comments: [
    { id: 'c-present', thread_id: 'test-present', project_key: PROJECT_KEY, body: 'present', created_by: 'Tester', created_at: '2026-01-01T00:00:00.000Z' },
    { id: 'c-absent', thread_id: 'test-absent', project_key: PROJECT_KEY, body: 'absent', created_by: 'Tester', created_at: '2026-01-01T00:00:01.000Z' },
  ],
};

test.describe('Design Comments — pins only render where their element exists', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((payload) => {
      window.localStorage.setItem(payload.key, payload.data);
      window.localStorage.setItem('dc:hidden', '0');
    }, { key: STORE_KEY, data: JSON.stringify(seed) });
  });

  test('hides a comment whose anchored element is not on the current view', async ({ page }) => {
    await page.goto('/v6');
    await page.waitForTimeout(2500); // widget init + reposition loop

    const present = page.locator('.dc-pin[data-id="test-present"]');
    const absent = page.locator('.dc-pin[data-id="test-absent"]');

    // The comment anchored to a real on-screen element is shown...
    await expect(present).toBeVisible();
    // ...the one whose element isn't on this screen is hidden (no floating pin).
    await expect(absent).toBeHidden();
  });
});
