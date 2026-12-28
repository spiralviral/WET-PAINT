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

async function openDuel(page) {
  await page.goto('http://127.0.0.1:3000/phase5-duel-review.html', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Card Duel — Marek Okoye' }).waitFor({ state: 'visible' });
  await page.getByText('Order → Peace → Necessity → Grief').waitFor({ state: 'visible' });
  await page.getByText(/Proof condition met: signed gate order \+ whole true register/).waitFor({ state: 'visible' });
  await page.getByText(/Witnesses 29/).waitFor({ state: 'visible' });
  if (await page.getByText(/Optional ashamed truth/).count()) {
    throw new Error('Okoye duel must not expose Better Milo’s Yukimed Truth selector.');
  }
}

async function main() {
  const errors = [];
  await waitForServer('http://127.0.0.1:3000/phase5-duel-review.html');
  browser = await chromium.launch({ headless: true });

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  desktop.on('pageerror', (error) => errors.push(error.message));
  desktop.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await openDuel(desktop);
  for (let i = 0; i < 3; i += 1) await desktop.getByRole('button', { name: /Silence/ }).click();
  await desktop.getByText(/Played “Necessity”/).waitFor({ state: 'visible' });
  await desktop.getByText(/Witnesses 28/).waitFor({ state: 'visible' });
  await desktop.screenshot({ path: 'artifacts/phase5-okoye-desktop.png', fullPage: true });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await openDuel(mobile);
  const dimensions = await mobile.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  await mobile.screenshot({ path: 'artifacts/phase5-okoye-mobile.png', fullPage: true });
  if (dimensions.document > dimensions.viewport) {
    throw new Error(`Okoye duel overflows mobile width: ${JSON.stringify(dimensions)}`);
  }
  if (errors.length) throw new Error(`Okoye duel browser errors:\n${errors.join('\n')}`);
  process.stdout.write('PHASE5_OKOYE_BROWSER_OK: distinct Okoye deck, proof UI, third-reply Witness loss, desktop/mobile layout, no browser errors.\n');
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close();
});
