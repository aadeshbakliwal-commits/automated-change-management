import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const PROJECT_KEY = 'change-management-prototype';
const STORE_KEY = `dc:data:${PROJECT_KEY}`;

type StoredAnchor = {
  context?: unknown;
  fixed?: boolean;
  inShadow?: boolean;
  pageRelX: number;
  pageRelY: number;
  pageX?: number;
  pageY?: number;
  relX: number;
  relY: number;
  repeatedText?: boolean;
  selector?: string;
  stableSelector?: string;
  scrollContext?: {
    attrs?: Record<string, string>;
    contentX: number;
    contentY: number;
    inShadow?: boolean;
    selector?: string;
    stableSelector?: string;
    tag?: string;
  };
  surface?: boolean;
  tag?: string;
  version?: number;
  view?: {
    h?: string;
    heads?: string[];
    key?: string;
    s?: string;
    sig?: string;
  };
  viewportRelX?: number;
  viewportRelY?: number;
};

type StoredThread = {
  id: string;
  anchor: StoredAnchor;
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(({ storeKey }) => {
    if (!window.sessionStorage.getItem('dc:test-initialized')) {
      window.localStorage.removeItem(storeKey);
      window.sessionStorage.setItem('dc:test-initialized', '1');
    }
    window.localStorage.setItem('dc:name', 'Pin Tester');
    window.localStorage.setItem('dc:hidden', '0');
  }, { storeKey: STORE_KEY });

  await page.goto('/v6');
  await page.waitForFunction(() => {
    const app = (window as typeof window & { CommentApp?: { version?: string } }).CommentApp;
    return app?.version === '0.3.0';
  });
});

async function setFixture(page: Page, html: string, css: string) {
  await page.evaluate(({ fixtureHtml, fixtureCss }) => {
    document.querySelector('#dc-test-fixture')?.remove();
    document.querySelector('#dc-test-fixture-style')?.remove();

    const style = document.createElement('style');
    style.id = 'dc-test-fixture-style';
    style.textContent = fixtureCss;
    document.head.appendChild(style);

    const fixture = document.createElement('div');
    fixture.id = 'dc-test-fixture';
    fixture.innerHTML = fixtureHtml;
    document.body.appendChild(fixture);
  }, { fixtureHtml: html, fixtureCss: css });
}

async function dropPin(page: Page, target: Locator, body: string): Promise<StoredThread> {
  await page.locator('.dc-toggle').click();
  await target.click();
  await expect(page.locator('.dc-body')).toBeVisible();
  await page.locator('.dc-body').fill(body);
  await page.locator('[data-send]').click();

  await page.waitForFunction(({ storeKey, commentBody }) => {
    const data = JSON.parse(window.localStorage.getItem(storeKey) || '{"threads":[],"comments":[]}');
    return data.comments.some((comment: { body: string }) => comment.body === commentBody);
  }, { storeKey: STORE_KEY, commentBody: body });

  const thread = await page.evaluate(({ storeKey, commentBody }) => {
    const data = JSON.parse(window.localStorage.getItem(storeKey) || '{"threads":[],"comments":[]}');
    const comment = data.comments.find(
      (item: { body: string; thread_id: string }) => item.body === commentBody,
    );
    return data.threads.find((item: StoredThread) => item.id === comment.thread_id);
  }, { storeKey: STORE_KEY, commentBody: body }) as StoredThread;

  await expect(page.locator(`.dc-pin[data-id="${thread.id}"]`)).toHaveCount(1);
  return thread;
}

async function anchorDistance(pin: Locator, target: Locator, anchor: StoredAnchor) {
  const [pinBox, targetBox] = await Promise.all([pin.boundingBox(), target.boundingBox()]);
  if (!pinBox || !targetBox) return Number.POSITIVE_INFINITY;

  const pinX = pinBox.x + pinBox.width / 2;
  const pinY = pinBox.y + pinBox.height / 2;
  const targetX = targetBox.x + anchor.relX * targetBox.width;
  const targetY = targetBox.y + anchor.relY * targetBox.height;
  return Math.hypot(pinX - targetX, pinY - targetY);
}

async function expectAttached(pin: Locator, target: Locator, anchor: StoredAnchor) {
  await expect(pin).toBeVisible();
  await expect.poll(() => anchorDistance(pin, target, anchor)).toBeLessThan(3);
}

async function savedPointDistance(page: Page, pin: Locator, anchor: StoredAnchor) {
  const pinBox = await pin.boundingBox();
  if (!pinBox) return Number.POSITIVE_INFINITY;
  const pageMetrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    scrollX: window.scrollX,
    scrollY: window.scrollY,
  }));
  const expectedX = anchor.fixed && anchor.viewportRelX != null
    ? pageMetrics.scrollX + anchor.viewportRelX * pageMetrics.innerWidth
    : (anchor.pageX ?? anchor.pageRelX * pageMetrics.scrollWidth);
  const expectedY = anchor.fixed && anchor.viewportRelY != null
    ? pageMetrics.scrollY + anchor.viewportRelY * pageMetrics.innerHeight
    : (anchor.pageY ?? anchor.pageRelY * pageMetrics.scrollHeight);
  const pinX = pinBox.x + pinBox.width / 2 + pageMetrics.scrollX;
  const pinY = pinBox.y + pinBox.height / 2 + pageMetrics.scrollY;
  return Math.hypot(pinX - expectedX, pinY - expectedY);
}

async function expectAtSavedPoint(page: Page, pin: Locator, anchor: StoredAnchor) {
  await expect(pin).toBeVisible();
  await expect(pin).toHaveAttribute('data-position-source', 'saved');
  await expect.poll(() => savedPointDistance(page, pin, anchor)).toBeLessThan(3);
}

test('starts expanded when no visibility preference has been saved', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: 'http://localhost:5173' });
  const freshPage = await context.newPage();
  await freshPage.goto('/v6');
  await freshPage.waitForFunction(() => {
    const app = (window as typeof window & { CommentApp?: { version?: string } }).CommentApp;
    return app?.version === '0.3.0';
  });

  await expect(freshPage.locator('.dc-toolbar')).not.toHaveClass(/dc-collapsed/);
  await expect(freshPage.locator('.dc-overlay')).toBeVisible();
  await context.close();
});

test('keeps the zero-size comment host fixed at the viewport origin', async ({ page }) => {
  const host = page.locator('#design-comments-root');
  const box = await host.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      position: getComputedStyle(node).position,
    };
  });

  expect(box).toEqual({ left: 0, top: 0, width: 0, height: 0, position: 'fixed' });
});

test('keeps a draft open while the current view finishes rendering', async ({ page }) => {
  await setFixture(
    page,
    '<button id="dc-draft-target">Draft target</button>',
    `
      #dc-test-fixture {
        position: fixed;
        left: 80px;
        top: 90px;
        z-index: 1000;
      }
      #dc-draft-target {
        width: 150px;
        height: 44px;
      }
    `,
  );

  await page.locator('.dc-toggle').click();
  await page.locator('#dc-draft-target').click();
  await page.locator('.dc-body').fill('Do not discard this draft');

  // A late heading changes the soft SPA view signature and triggers the widget's
  // mutation observer, but it is not an actual path/query/hash navigation.
  await page.evaluate(() => {
    const heading = document.createElement('h2');
    heading.id = 'dc-late-heading';
    heading.textContent = 'Late-rendered heading';
    document.querySelector('#dc-test-fixture')!.appendChild(heading);
  });

  await page.waitForTimeout(350);
  await expect(page.locator('.dc-body')).toHaveValue('Do not discard this draft');
});

test('uses the saved point while a target is absent and reattaches after it returns', async ({ page }) => {
  await setFixture(
    page,
    '<button id="dc-stable-target">Items 1</button>',
    `
      #dc-test-fixture {
        position: fixed;
        left: 80px;
        top: 90px;
        z-index: 1000;
      }
      #dc-stable-target {
        width: 160px;
        height: 44px;
      }
    `,
  );

  const originalTarget = page.locator('#dc-stable-target');
  const thread = await dropPin(page, originalTarget, 'stable rerender');
  const pin = page.locator(`.dc-pin[data-id="${thread.id}"]`);
  await expectAttached(pin, originalTarget, thread.anchor);

  await page.evaluate(() => {
    const fixture = document.querySelector<HTMLElement>('#dc-test-fixture')!;
    fixture.style.left = '420px';
    fixture.innerHTML = '<button id="dc-stable-target">Items 2</button>';
  });
  const replacement = page.locator('#dc-stable-target');
  await expectAttached(pin, replacement, thread.anchor);

  await page.evaluate(() => document.querySelector('#dc-stable-target')?.remove());
  await expectAtSavedPoint(page, pin, thread.anchor);

  await page.evaluate(() => {
    document.querySelector('#dc-test-fixture')!
      .insertAdjacentHTML('beforeend', '<button id="dc-stable-target">Items 3</button>');
  });
  await expectAttached(pin, page.locator('#dc-stable-target'), thread.anchor);
  await expect(pin).toHaveAttribute('data-position-source', 'element');
});

test('restores a pin at the same anchored place after reload', async ({ page }) => {
  const heading = page.getByRole('heading', { level: 1, name: 'Change requests' });
  const thread = await dropPin(page, heading, 'reload placement');
  await expectAttached(page.locator(`.dc-pin[data-id="${thread.id}"]`), heading, thread.anchor);

  await page.reload();
  await page.waitForFunction(() => {
    const app = (window as typeof window & { CommentApp?: { version?: string } }).CommentApp;
    return app?.version === '0.3.0';
  });

  const restoredHeading = page.getByRole('heading', { level: 1, name: 'Change requests' });
  const restoredPin = page.locator(`.dc-pin[data-id="${thread.id}"]`);
  await expectAttached(restoredPin, restoredHeading, thread.anchor);
  await expect(restoredPin).toHaveAttribute('data-position-source', 'element');
});

test('keeps a legacy unresolved anchor at its saved coordinates', async ({ page }) => {
  const threadId = '11111111-1111-4111-8111-111111111111';
  await page.evaluate(({ storeKey, id }) => {
    const data = JSON.parse(window.localStorage.getItem(storeKey) || '{"threads":[],"comments":[]}');
    data.threads.push({
      id,
      project_key: 'change-management-prototype',
      route: '/v6',
      anchor: {
        selector: '#legacy-target-that-no-longer-exists',
        tag: 'button',
        elementText: 'Old action',
        relX: 0.5,
        relY: 0.5,
        pageRelX: 0.25,
        pageRelY: 0.2,
      },
      resolved: false,
      created_by: 'Legacy Reviewer',
      created_at: '2026-01-01T00:00:00.000Z',
    });
    data.comments.push({
      id: '22222222-2222-4222-8222-222222222222',
      thread_id: id,
      project_key: 'change-management-prototype',
      body: 'Legacy placement',
      created_by: 'Legacy Reviewer',
      created_at: '2026-01-01T00:00:00.000Z',
    });
    window.localStorage.setItem(storeKey, JSON.stringify(data));
    return (window as typeof window & { CommentApp: { refresh: () => Promise<void> } }).CommentApp.refresh();
  }, { storeKey: STORE_KEY, id: threadId });

  const pin = page.locator(`.dc-pin[data-id="${threadId}"]`);
  await expectAtSavedPoint(page, pin, {
    relX: 0.5,
    relY: 0.5,
    pageRelX: 0.25,
    pageRelY: 0.2,
  });
});

test('uses row context when repeated controls reorder', async ({ page }) => {
  await setFixture(
    page,
    `
      <div class="dc-test-row"><span>Alpha request</span><button>Edit</button></div>
      <div class="dc-test-row"><span>Beta request</span><button>Edit</button></div>
    `,
    `
      #dc-test-fixture {
        position: fixed;
        left: 90px;
        top: 100px;
        z-index: 1000;
        width: 320px;
      }
      .dc-test-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 52px;
      }
      .dc-test-row button {
        width: 80px;
        height: 36px;
      }
    `,
  );

  const betaButton = page.locator('.dc-test-row').filter({ hasText: 'Beta request' }).getByRole('button');
  const thread = await dropPin(page, betaButton, 'repeated row');
  expect(thread.anchor.repeatedText).toBe(true);

  await page.evaluate(() => {
    document.querySelector('#dc-test-fixture')!.innerHTML = `
      <div class="dc-test-row"><span>Beta request</span><button>Edit</button></div>
      <div class="dc-test-row"><span>Alpha request</span><button>Edit</button></div>
    `;
  });

  const movedBeta = page.locator('.dc-test-row').filter({ hasText: 'Beta request' }).getByRole('button');
  const alpha = page.locator('.dc-test-row').filter({ hasText: 'Alpha request' }).getByRole('button');
  const pin = page.locator(`.dc-pin[data-id="${thread.id}"]`);
  await expectAttached(pin, movedBeta, thread.anchor);
  await expect.poll(() => anchorDistance(pin, alpha, thread.anchor)).toBeGreaterThan(20);
});

test('tracks nested scrolling and does not float outside a clipped container', async ({ page }) => {
  await setFixture(
    page,
    `
      <div id="dc-scroll-content">
        <button id="dc-scroll-target">Nested target</button>
      </div>
    `,
    `
      #dc-test-fixture {
        position: fixed;
        left: 100px;
        top: 100px;
        width: 280px;
        height: 140px;
        overflow: auto;
        z-index: 1000;
        border: 1px solid black;
      }
      #dc-scroll-content {
        position: relative;
        height: 700px;
      }
      #dc-scroll-target {
        position: absolute;
        left: 50px;
        top: 220px;
        width: 140px;
        height: 40px;
      }
    `,
  );

  await page.locator('#dc-test-fixture').evaluate((node) => { node.scrollTop = 150; });
  const target = page.locator('#dc-scroll-target');
  const thread = await dropPin(page, target, 'nested scroller');
  const pin = page.locator(`.dc-pin[data-id="${thread.id}"]`);
  await expectAttached(pin, target, thread.anchor);

  await page.locator('#dc-test-fixture').evaluate((node) => { node.scrollTop = 190; });
  await expectAttached(pin, target, thread.anchor);

  // The target still has a layout box in the viewport, but its anchor point is
  // above the scrollport. The overlay pin must be hidden instead of floating.
  await page.locator('#dc-test-fixture').evaluate((node) => { node.scrollTop = 300; });
  await expect(pin).toBeHidden();

  await page.locator('#dc-test-fixture').evaluate((node) => { node.scrollTop = 180; });
  await expectAttached(pin, target, thread.anchor);
});

test('keeps a missing target attached to its nested scroll content', async ({ page }) => {
  await setFixture(
    page,
    `
      <div id="dc-scroll-content">
        <button id="dc-scroll-fallback-target">Nested fallback target</button>
      </div>
    `,
    `
      #dc-test-fixture {
        position: fixed;
        left: 100px;
        top: 100px;
        width: 280px;
        height: 140px;
        overflow: auto;
        z-index: 1000;
        border: 1px solid black;
      }
      #dc-scroll-content {
        position: relative;
        height: 700px;
      }
      #dc-scroll-fallback-target {
        position: absolute;
        left: 50px;
        top: 220px;
        width: 160px;
        height: 40px;
      }
    `,
  );

  const scroller = page.locator('#dc-test-fixture');
  await scroller.evaluate((node) => { node.scrollTop = 150; });
  const target = page.locator('#dc-scroll-fallback-target');
  const thread = await dropPin(page, target, 'nested fallback');
  const pin = page.locator(`.dc-pin[data-id="${thread.id}"]`);
  await expectAttached(pin, target, thread.anchor);
  expect(thread.anchor.scrollContext).toMatchObject({
    selector: '#dc-test-fixture',
  });

  const initialTargetBox = await target.boundingBox();
  expect(initialTargetBox).not.toBeNull();
  const initialY = initialTargetBox
    ? initialTargetBox.y + thread.anchor.relY * initialTargetBox.height
    : Number.NaN;
  await target.evaluate((node) => node.remove());
  await expect(pin).toHaveAttribute('data-position-source', 'scroll');

  await scroller.evaluate((node) => { node.scrollTop += 30; });
  await expect.poll(async () => {
    const box = await pin.boundingBox();
    return box
      ? (box.y + box.height / 2) - initialY
      : Number.POSITIVE_INFINITY;
  }).toBeCloseTo(-30, 0);

  await scroller.evaluate((node) => { node.scrollTop = 300; });
  await expect(pin).toBeHidden();

  await scroller.evaluate((node) => { node.scrollTop = 180; });
  await expect(pin).toBeVisible();
  await expect(pin).toHaveAttribute('data-position-source', 'scroll');
});

test('focuses a thread by scrolling its nested container', async ({ page }) => {
  await setFixture(
    page,
    `
      <div id="dc-focus-content">
        <button id="dc-focus-target">Nested focus target</button>
      </div>
    `,
    `
      #dc-test-fixture {
        position: fixed;
        left: 100px;
        top: 100px;
        width: 280px;
        height: 140px;
        overflow: auto;
        z-index: 1000;
        border: 1px solid black;
      }
      #dc-focus-content {
        position: relative;
        height: 900px;
      }
      #dc-focus-target {
        position: absolute;
        left: 50px;
        top: 560px;
        width: 160px;
        height: 40px;
      }
    `,
  );

  const scroller = page.locator('#dc-test-fixture');
  await scroller.evaluate((node) => { node.scrollTop = 500; });
  const target = page.locator('#dc-focus-target');
  const thread = await dropPin(page, target, 'nested focus');
  const pin = page.locator(`.dc-pin[data-id="${thread.id}"]`);
  await expectAttached(pin, target, thread.anchor);

  await scroller.evaluate((node) => { node.scrollTop = 0; });
  await expect(pin).toBeHidden();

  await page.locator('.dc-list').click();
  await page.locator('.dc-item').filter({ hasText: 'nested focus' }).click();

  await expect.poll(() => scroller.evaluate((node) => node.scrollTop)).toBeGreaterThan(400);
  await expectAttached(pin, target, thread.anchor);
  await expect(page.locator('.dc-pop')).toBeVisible();
});

test('captures and resolves the real target inside an open Shadow DOM', async ({ page }) => {
  await page.evaluate(() => {
    const host = document.createElement('div');
    host.id = 'dc-shadow-fixture';
    host.style.cssText = 'position:fixed;left:100px;top:100px;z-index:1000';
    host.attachShadow({ mode: 'open' }).innerHTML = `
      <style>button { width: 170px; height: 44px; }</style>
      <button>Shadow action</button>
    `;
    document.body.appendChild(host);
  });

  const target = page.locator('#dc-shadow-fixture button');
  const thread = await dropPin(page, target, 'shadow target');
  expect(thread.anchor.inShadow).toBe(true);
  const pin = page.locator(`.dc-pin[data-id="${thread.id}"]`);
  await expectAttached(pin, target, thread.anchor);

  await page.evaluate(() => {
    const host = document.querySelector<HTMLElement>('#dc-shadow-fixture')!;
    host.style.left = '430px';
    host.shadowRoot!.innerHTML = `
      <style>button { width: 170px; height: 44px; }</style>
      <button>Shadow action</button>
    `;
  });

  await expectAttached(pin, page.locator('#dc-shadow-fixture button'), thread.anchor);
});

test('anchors clicks on replaceable SVG internals to their semantic control', async ({ page }) => {
  await setFixture(
    page,
    `
      <button id="dc-icon-control" aria-label="Open details">
        <svg width="24" height="24" viewBox="0 0 24 24">
          <rect x="2" y="2" width="20" height="20"></rect>
        </svg>
      </button>
    `,
    `
      #dc-test-fixture {
        position: fixed;
        left: 120px;
        top: 110px;
        z-index: 1000;
      }
      #dc-icon-control {
        width: 120px;
        height: 48px;
      }
    `,
  );

  const thread = await dropPin(page, page.locator('#dc-icon-control rect'), 'svg control');
  expect(thread.anchor.tag).toBe('button');
  expect(thread.anchor.selector).toBe('#dc-icon-control');

  await page.evaluate(() => {
    const fixture = document.querySelector<HTMLElement>('#dc-test-fixture')!;
    fixture.style.left = '460px';
    document.querySelector('#dc-icon-control svg')!.innerHTML =
      '<circle cx="12" cy="12" r="10"></circle>';
  });

  await expectAttached(
    page.locator(`.dc-pin[data-id="${thread.id}"]`),
    page.locator('#dc-icon-control'),
    thread.anchor,
  );
});

test('skill storage normalization preserves complete v2 anchor metadata', async ({ browser }) => {
  const source = await readFile(
    new URL('../.cursor/skills/comment-app/assets/comment-app.js', import.meta.url),
    'utf8',
  );
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('about:blank');
  await page.evaluate(() => {
    (window as typeof window & { __COMMENT_APP_TEST__?: boolean }).__COMMENT_APP_TEST__ = true;
    (window as typeof window & {
      CommentApp?: { config?: { enabled: boolean } };
    }).CommentApp = { config: { enabled: false } };
  });
  await page.addScriptTag({ content: source });

  const anchor = await page.evaluate(() => {
    const app = (window as typeof window & {
      CommentApp: {
        __test: {
          normalizeStoredData: (
            data: unknown,
            projectKey: string,
          ) => { threads: Array<{ anchor: StoredAnchor }> };
        };
      };
    }).CommentApp;
    const projectKey = 'normalization-test';
    const normalized = app.__test.normalizeStoredData({
      threads: [{
        id: '33333333-3333-4333-8333-333333333333',
        project_key: projectKey,
        route: '/review',
        anchor: {
          version: 2,
          selector: '#target',
          stableSelector: '#target',
          tag: 'button',
          attrs: { id: 'target', 'data-dc-id': 'primary-action' },
          elementText: 'Primary action',
          context: {
            tag: 'section',
            attrs: { 'data-entity-id': 'change-42' },
            text: 'Change 42',
          },
          repeatedText: true,
          needsContext: true,
          inShadow: true,
          fixed: true,
          surface: false,
          relX: 0.2,
          relY: 0.7,
          pageX: 340,
          pageY: 220,
          pageRelX: 0.3,
          pageRelY: 0.4,
          viewportRelX: 0.25,
          viewportRelY: 0.5,
          scrollContext: {
            selector: '#scroll-region',
            stableSelector: '#scroll-region',
            tag: 'div',
            attrs: { id: 'scroll-region' },
            inShadow: false,
            contentX: 440,
            contentY: 820,
          },
          view: {
            s: '?tab=details',
            h: '',
            key: 'support:change-request:CHG-42',
            sig: 'change request ‖ details',
            heads: ['change request', 'details'],
          },
        },
        viewport: { w: 1280, h: 720 },
        resolved: false,
        git_sha: null,
        branch: null,
        deploy_url: null,
        created_by: 'Reviewer',
        created_at: '2026-01-01T00:00:00.000Z',
      }],
      comments: [],
    }, projectKey);
    return normalized.threads[0].anchor;
  });

  expect(anchor).toMatchObject({
    version: 2,
    stableSelector: '#target',
    context: {
      tag: 'section',
      attrs: { 'data-entity-id': 'change-42' },
      text: 'Change 42',
    },
    repeatedText: true,
    needsContext: true,
    inShadow: true,
    fixed: true,
    pageX: 340,
    pageY: 220,
    viewportRelX: 0.25,
    viewportRelY: 0.5,
    scrollContext: {
      selector: '#scroll-region',
      stableSelector: '#scroll-region',
      tag: 'div',
      attrs: { id: 'scroll-region' },
      inShadow: false,
      contentX: 440,
      contentY: 820,
    },
    view: {
      key: 'support:change-request:CHG-42',
    },
  });
  await context.close();
});
