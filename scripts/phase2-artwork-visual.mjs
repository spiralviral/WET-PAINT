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

async function assertScenePanels(page, { requireBleed = false } = {}) {
  const cards = page.locator('.art-card');
  if (await cards.count() !== 6) throw new Error('Expected exactly six location cards.');
  for (let i = 0; i < 6; i += 1) {
    const card = cards.nth(i);
    const svg = card.locator('svg');
    const canvas = card.locator('canvas');
    await svg.waitFor({ state: 'visible' });
    const box = await svg.boundingBox();
    if (!box || box.width < 150 || box.height < 90) {
      throw new Error(`Artwork panel ${i + 1} has invalid SVG bounds.`);
    }
    const canvasCount = await canvas.count();
    if (requireBleed && canvasCount !== 1) {
      throw new Error(`Artwork panel ${i + 1} should have exactly one active bleed overlay.`);
    }
    if (canvasCount > 0) {
      await canvas.waitFor({ state: 'visible' });
      const canvasBox = await canvas.boundingBox();
      if (!canvasBox ||
          Math.abs(box.x - canvasBox.x) > 2 || Math.abs(box.y - canvasBox.y) > 2 ||
          Math.abs(box.width - canvasBox.width) > 2 || Math.abs(box.height - canvasBox.height) > 2) {
        throw new Error(`Artwork panel ${i + 1}: dither overlay does not cover the full SVG frame.`);
      }
    }
  }
}

async function assertBleedPalette(page, allowedColours, mode) {
  await assertScenePanels(page, { requireBleed: true });
  const colourPixels = await page.evaluate((colours) => {
    const palette = new Set(colours.map(([r, g, b]) => `${r},${g},${b}`));
    return [...document.querySelectorAll('.location-art-frame canvas')].reduce((total, canvas) => {
      const context = canvas.getContext('2d');
      if (!context) return total;
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (palette.has(`${data[i]},${data[i + 1]},${data[i + 2]}`)) count += 1;
      }
      return total + count;
    }, 0);
  }, allowedColours);
  if (colourPixels === 0) throw new Error(`No ${mode} palette pixels were rendered in the active bleed overlay.`);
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

  const bleedColours = {
    mushrooms: [[77, 166, 38]],
    mdma: [[255, 62, 136]],
    lsd: [[25, 113, 255]],
    dmt: [[232, 255, 0], [77, 166, 38], [255, 62, 136], [25, 113, 255], [255, 122, 0], [168, 40, 255]],
  };
  for (const [value, rgb] of Object.entries(bleedColours)) {
    await desktop.getByLabel('Night bleed').selectOption(value);
    await desktop.getByLabel('Bleed intensity').selectOption('1');
    await delay(450);
    await assertBleedPalette(desktop, rgb, value);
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
  await delay(450);
  await assertBleedPalette(mobile, [[77, 166, 38]], 'mobile mushrooms');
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
