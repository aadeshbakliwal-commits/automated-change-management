import { expect, test, type Locator, type Page } from '@playwright/test';

const PROJECT_KEY = 'change-management-prototype';
const STORE_KEY = `dc:data:${PROJECT_KEY}`;

type StoredAnchor = {
  inShadow?: boolean;
  relX: number;
  relY: number;
  repeatedText?: boolean;
  selector?: string;
  tag?: string;
};

type StoredThread = {
  id: string;
  anchor: StoredAnchor;
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(({ storeKey }) => {
    window.localStorage.removeItem(storeKey);
    window.localStorage.setItem('dc:name', 'Pin Tester');
    window.localStorage.setItem('dc:hidden', '0');
  }, { storeKey: STORE_KEY });

  await page.goto('/v6');
  await page.waitForFunction(() => {
    const app = (window as typeof window & { CommentApp?: { version?: string } }).CommentApp;
    return app?.version === '0.2.0';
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

test('starts collapsed when no visibility preference has been saved', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: 'http://localhost:5173' });
  const freshPage = await context.newPage();
  await freshPage.goto('/v6');
  await freshPage.waitForFunction(() => {
    const app = (window as typeof window & { CommentApp?: { version?: string } }).CommentApp;
    return app?.version === '0.2.0';
  });

  await expect(freshPage.locator('.dc-toolbar')).toHaveClass(/dc-collapsed/);
  await expect(freshPage.locator('.dc-overlay')).toBeHidden();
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

test('reattaches after a target re-render and hides only while the target is absent', async ({ page }) => {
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
  await expect(pin).toBeHidden();

  await page.evaluate(() => {
    document.querySelector('#dc-test-fixture')!
      .insertAdjacentHTML('beforeend', '<button id="dc-stable-target">Items 3</button>');
  });
  await expectAttached(pin, page.locator('#dc-stable-target'), thread.anchor);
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
