import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const server = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '3001'], {
  stdio: 'inherit',
  env: { ...process.env, DISABLE_HMR: 'true' },
});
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

async function openGallery(page) {
  await page.goto('http://127.0.0.1:3001/gallery-review.html', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '2. 8×8 Grid' }).click();
  const cells = page.locator('.grid.grid-cols-8 > button');
  if (await cells.count() !== 64) throw new Error('Gallery board must render exactly 64 tiles.');
  await page.getByText('Next guard intentions · saved encounter state').waitFor({ state: 'visible' });
  await page.getByText(/Deputy Registrar Elias Ndlovu: Press Milo directly/).waitFor({ state: 'visible' });
  await page.getByText(/Guard Tomas Adeyemi: Protect Ndlovu and hold his flank/).waitFor({ state: 'visible' });
  await page.getByText(/Guard Amina Volkov: Circle toward Milo’s exposed side/).waitFor({ state: 'visible' });
  await page.getByText(/Guard Ivo Mensah: Intercept an active companion/).waitFor({ state: 'visible' });
  await page.getByText(/Guard Leena Das: Cut off Milo’s route through the gallery/).waitFor({ state: 'visible' });
  if (await page.locator('button[title^="Guard"]').count() !== 4) {
    throw new Error('The board must contain exactly four guards.');
  }
  if (await page.locator('button[title^="Deputy Registrar Elias Ndlovu"]').count() !== 1) {
    throw new Error('Ndlovu must be present as the fifth enemy.');
  }
}

async function main() {
  const errors = [];
  await waitForServer('http://127.0.0.1:3001/gallery-review.html');
  browser = await chromium.launch({ headless: true });

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  desktop.on('pageerror', (error) => errors.push(error.message));
  desktop.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await openGallery(desktop);
  await delay(250);
  await desktop.screenshot({ path: 'artifacts/phase4-gallery-desktop.png', fullPage: true });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await openGallery(mobile);
  const dimensions = await mobile.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    offenders: [...document.querySelectorAll('body *')].map((element) => {
      const rect = element.getBoundingClientRect();
      return { tag: element.tagName, className: String(element.className || '').slice(0, 100), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) };
    }).filter((element) => element.right > window.innerWidth + 1).sort((a, b) => b.right - a.right).slice(0, 12),
  }));
  await delay(250);
  await mobile.screenshot({ path: 'artifacts/phase4-gallery-mobile.png', fullPage: true });
  if (dimensions.document > dimensions.viewport) {
    throw new Error(`Gallery encounter overflows mobile width: ${JSON.stringify(dimensions)}`);
  }

  if (errors.length) throw new Error(`Gallery browser errors:\n${errors.join('\n')}`);
  process.stdout.write('PHASE4_GALLERY_BROWSER_OK: 64 tiles, Ndlovu plus four guards, five saved tactical intents, desktop/mobile layout valid, no browser errors.\n');
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close();
  server.kill('SIGTERM');
});
