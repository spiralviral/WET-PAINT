import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

let browser;

async function waitForServer(url, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await delay(500);
  }
  throw new Error('Vite did not become ready within 60 seconds.');
}

async function finishWarnings(page) {
  await page.getByRole('heading', { name: /Warning: Diallo closes her notebook/ }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: /Hand the evidence over clean/ }).click();
  for (let i = 0; i < 4; i += 1) {
    await page.getByRole('button', { name: /Dismiss the warning — confrontation still follows/ }).click();
  }
}

async function main() {
  const errors = [];
  await waitForServer('http://127.0.0.1:3000/phase6-betrayal-review.html');
  browser = await chromium.launch({ headless: true });

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  desktop.on('pageerror', (error) => errors.push(error.message));
  desktop.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await desktop.goto('http://127.0.0.1:3000/phase6-betrayal-review.html', { waitUntil: 'networkidle' });
  await desktop.getByRole('heading', { name: /Warning: Diallo closes her notebook/ }).waitFor({ state: 'visible' });
  await desktop.getByText(/The Chapter 5 confrontation will still follow either choice/).waitFor({ state: 'visible' });
  await desktop.screenshot({ path: 'artifacts/phase6-betrayal-warning-desktop.png', fullPage: true });
  await finishWarnings(desktop);
  await desktop.getByRole('heading', { name: 'The Docket Changes Hands' }).waitFor({ state: 'visible' });
  await desktop.getByText(/Sofia Diallo keeps one hand on the case file/).waitFor({ state: 'visible' });
  await desktop.screenshot({ path: 'artifacts/phase6-betrayal-event-desktop.png', fullPage: true });
  await desktop.getByRole('button', { name: /Tell her the file belongs to the people named in it/ }).click();
  await desktop.getByRole('heading', { name: 'The Licence on the Table' }).waitFor({ state: 'visible' });
  await desktop.getByText(/Resolved: kale/).waitFor({ state: 'visible' });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto('http://127.0.0.1:3000/phase6-betrayal-review.html', { waitUntil: 'networkidle' });
  const warningWidth = await mobile.evaluate(() => ({ viewport: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  await finishWarnings(mobile);
  const eventWidth = await mobile.evaluate(() => ({ viewport: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  await mobile.screenshot({ path: 'artifacts/phase6-betrayal-mobile.png', fullPage: true });
  if (warningWidth.scroll > warningWidth.viewport || eventWidth.scroll > eventWidth.viewport) {
    throw new Error(`Phase 6 mobile horizontal overflow: ${JSON.stringify({ warningWidth, eventWidth })}`);
  }
  if (errors.length) throw new Error(`Phase 6 browser errors:\n${errors.join('\n')}`);
  process.stdout.write('PHASE6_BETRAYAL_BROWSER_OK: five warning-first events, Diallo vignette and next-event order, desktop/mobile layout, no browser errors or horizontal overflow.\n');
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close();
});
