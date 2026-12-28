import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const server = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1'], {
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

async function assertScenePanels(page) {
  const cards = page.locator('.art-card');
  if (await cards.count() !== 6) throw new Error('Expected exactly six location cards.');
  for (let i = 0; i < 6; i += 1) {
    const card = cards.nth(i);
    const svg = card.locator('svg');
    const canvas = card.locator('canvas');
    await svg.waitFor({ state: 'visible' });
    await canvas.waitFor({ state: 'visible' });
    const box = await svg.boundingBox();
    const canvasBox = await canvas.boundingBox();
    if (!box || box.width < 150 || box.height < 90 || !canvasBox) {
      throw new Error(`Artwork panel ${i + 1} has invalid rendered bounds.`);
    }
    if (Math.abs(box.x - canvasBox.x) > 2 || Math.abs(box.y - canvasBox.y) > 2 ||
        Math.abs(box.width - canvasBox.width) > 2 || Math.abs(box.height - canvasBox.height) > 2) {
      throw new Error(`Artwork panel ${i + 1}: dither canvas does not cover the SVG frame.`);
    }
  }
}

async function main() {
  const errors = [];
  await waitForServer('http://127.0.0.1:3000/artwork-review.html');
  browser = await chromium.launch({ headless: true });
  const desktop = await browser.newPage({ viewport: { width: 1600, height: 1100 }, deviceScaleFactor: 1 });
  desktop.on('pageerror', (error) => errors.push(error.message));
  desktop.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await desktop.goto('http://127.0.0.1:3000/artwork-review.html', { waitUntil: 'networkidle' });
  await assertScenePanels(desktop);
  await delay(500);
  await desktop.screenshot({ path: 'artifacts/phase2-artwork-desktop-normal.png', fullPage: true });

  for (const value of ['mushrooms', 'mdma', 'lsd', 'dmt']) {
    await desktop.getByLabel('Night bleed').selectOption(value);
    await desktop.getByLabel('Bleed intensity').selectOption('1');
    await delay(350);
    await desktop.screenshot({ path: `artifacts/phase2-artwork-desktop-${value}-100.png`, fullPage: true });
  }

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto('http://127.0.0.1:3000/artwork-review.html', { waitUntil: 'networkidle' });
  await assertScenePanels(mobile);
  const dimensions = await mobile.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  if (dimensions.document > dimensions.viewport) {
    throw new Error(`Mobile review page overflows horizontally: ${JSON.stringify(dimensions)}`);
  }
  await delay(500);
  await mobile.screenshot({ path: 'artifacts/phase2-artwork-mobile-normal.png', fullPage: true });
  await mobile.getByLabel('Night bleed').selectOption('mushrooms');
  await mobile.getByLabel('Bleed intensity').selectOption('1');
  await delay(350);
  await mobile.screenshot({ path: 'artifacts/phase2-artwork-mobile-mushrooms-100.png', fullPage: true });

  if (errors.length) throw new Error(`Browser errors:\n${errors.join('\n')}`);
  process.stdout.write('PHASE2_VISUAL_REVIEW_OK: six SVG panels rendered at desktop/mobile; four full-intensity bleed captures; no console/page errors; no mobile horizontal overflow.\n');
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close();
  server.kill('SIGTERM');
});
