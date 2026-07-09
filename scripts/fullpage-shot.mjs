import { chromium } from 'playwright';

const url =
  process.argv[2] ||
  'http://localhost:5177/v7/admin/change-process/draft';
const out = process.argv[3] || 'screenshots/change-policy-full.png';
const width = Number(process.argv[4] || 1560);

const browser = await chromium.launch({
  args: [
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--disable-setuid-sandbox',
  ],
});
const page = await browser.newPage({
  viewport: { width, height: 1000 },
  deviceScaleFactor: 2,
});
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);

// The content scrolls inside a nested overflow container, so `fullPage` alone
// won't expand it. Neutralize nested scrollers so the whole page lays out.
await page.evaluate(() => {
  for (const el of Array.from(document.querySelectorAll('*'))) {
    const s = getComputedStyle(el);
    if (['auto', 'scroll'].includes(s.overflowY) || ['auto', 'scroll'].includes(s.overflow)) {
      el.style.overflow = 'visible';
      el.style.maxHeight = 'none';
      el.style.height = 'auto';
    }
  }
});
await page.waitForTimeout(400);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`Saved full-page screenshot to ${out}`);
