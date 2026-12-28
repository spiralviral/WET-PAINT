import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const url = process.env.STUDIO_PREVIEW_URL || 'http://127.0.0.1:4173';
await fs.mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--disable-gpu-sandbox'],
});
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push('console: ' + message.text());
});

try {
  const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
  if (!response || !response.ok()) throw new Error('Studio preview did not return a successful response.');
  await page.getByRole('button', { name: 'Wet Paint Studio' }).first().waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Canon Browser' }).click();
  await page.getByText('Milo D’Souza').waitFor({ state: 'visible', timeout: 15000 });
  await page.screenshot({ path: 'artifacts/studio-canon-browser.png', fullPage: true });

  await page.getByRole('button', { name: 'Map Studio' }).click();
  await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.screenshot({ path: 'artifacts/studio-map-studio.png', fullPage: true });

  await page.getByRole('button', { name: '3D Miniature' }).click();
  await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.screenshot({ path: 'artifacts/studio-miniature-studio.png', fullPage: true });

  await page.getByRole('button', { name: 'Game Pack' }).first().click();
  await page.getByText(/Kajal Bunder/).waitFor({ state: 'visible', timeout: 15000 });
  const visibleText = await page.locator('body').innerText();
  if (visibleText.includes('WORLD_CANON.md') || visibleText.includes('PHASE0_ASSET_MANIFEST.md')) {
    throw new Error('Stale Phase 0 documents are still presented as current export references.');
  }
  await page.screenshot({ path: 'artifacts/studio-game-pack.png', fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Map Studio' }).click();
  await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 15000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  if (overflow) throw new Error('Mobile Map Studio has horizontal page overflow.');
  await page.screenshot({ path: 'artifacts/studio-mobile-map.png', fullPage: true });

  if (errors.length) throw new Error(errors.join('\n'));
  console.log(JSON.stringify({ ok: true, url, checks: ['Canon Browser', 'Map Studio canvas', '3D Miniature canvas', 'Game Pack current canon', '390x844 mobile navigation and overflow'], consoleErrors: errors }, null, 2));
} finally {
  await browser.close();
}
