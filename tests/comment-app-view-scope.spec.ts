import { test, expect } from '@playwright/test';

// Comments remain globally readable in the panel, while saved-coordinate pins
// only appear on the route/view where they were dropped.

const PROJECT_KEY = 'change-management-prototype';
const STORE_KEY = `dc:data:${PROJECT_KEY}`;

const seed = {
  threads: [
    {
      // Anchored to the list's <h1> — exists on the list view → pin should show.
      id: '11111111-1111-4111-8111-111111111111',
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
      // The element was removed, but this is still the captured list view. The
      // durable page coordinate should keep the pin visible.
      id: '22222222-2222-4222-8222-222222222222',
      project_key: PROJECT_KEY,
      route: '/v6',
      anchor: {
        version: 2,
        selector: '#removed-list-action',
        tag: 'button',
        elementText: 'Removed list action',
        relX: 0.5, relY: 0.5, pageRelX: 0.5, pageRelY: 0.5,
        pageX: 420, pageY: 240,
        view: {
          s: '',
          h: '',
          sig: 'change requests \u2016 ',
          heads: ['change requests'],
        },
      },
      resolved: false,
      created_by: 'Tester',
      created_at: '2026-01-01T00:00:01.000Z',
    },
    {
      // Same URL, different state-only view (the create wizard). Its unresolved
      // fallback must not leak onto the requests list.
      id: '33333333-3333-4333-8333-333333333333',
      project_key: PROJECT_KEY,
      route: '/v6',
      anchor: {
        version: 2,
        selector: '#removed-wizard-action',
        tag: 'button',
        elementText: 'Removed wizard action',
        relX: 0.5, relY: 0.5, pageRelX: 0.5, pageRelY: 0.5,
        pageX: 560, pageY: 320,
        view: {
          s: '',
          h: '',
          sig: 'create change request \u2016 ',
          heads: ['create change request'],
        },
      },
      resolved: false,
      created_by: 'Tester',
      created_at: '2026-01-01T00:00:02.000Z',
    },
  ],
  comments: [
    { id: '44444444-4444-4444-8444-444444444444', thread_id: '11111111-1111-4111-8111-111111111111', project_key: PROJECT_KEY, body: 'present', created_by: 'Tester', created_at: '2026-01-01T00:00:00.000Z' },
    { id: '55555555-5555-4555-8555-555555555555', thread_id: '22222222-2222-4222-8222-222222222222', project_key: PROJECT_KEY, body: 'saved fallback', created_by: 'Tester', created_at: '2026-01-01T00:00:01.000Z' },
    { id: '66666666-6666-4666-8666-666666666666', thread_id: '33333333-3333-4333-8333-333333333333', project_key: PROJECT_KEY, body: 'other view', created_by: 'Tester', created_at: '2026-01-01T00:00:02.000Z' },
  ],
};

test.describe('Design Comments — persistent pins remain scoped to their view', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((payload) => {
      window.localStorage.setItem(payload.key, payload.data);
      window.localStorage.setItem('dc:hidden', '0');
    }, { key: STORE_KEY, data: JSON.stringify(seed) });
  });

  test('shows saved coordinates on the captured view and hides another view', async ({ page }) => {
    await page.goto('/v6');
    await page.waitForFunction(() => {
      const app = (window as typeof window & { CommentApp?: { version?: string } }).CommentApp;
      return app?.version === '0.3.0';
    });

    const present = page.locator('.dc-pin[data-id="11111111-1111-4111-8111-111111111111"]');
    const fallback = page.locator('.dc-pin[data-id="22222222-2222-4222-8222-222222222222"]');
    const otherView = page.locator('.dc-pin[data-id="33333333-3333-4333-8333-333333333333"]');

    await expect(present).toBeVisible();
    await expect(present).toHaveAttribute('data-position-source', 'element');
    await expect(fallback).toBeVisible();
    await expect(fallback).toHaveAttribute('data-position-source', 'saved');
    await expect.poll(async () => {
      const box = await fallback.boundingBox();
      return box ? {
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
      } : null;
    }).toEqual({ x: 420, y: 240 });
    await expect(otherView).toBeHidden();

    await page.locator('.dc-list').click();
    await expect(page.locator('.dc-item')).toHaveCount(3);
  });
});
