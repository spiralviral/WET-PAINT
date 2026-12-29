import path from 'node:path';
import { chromium } from '../../tools/wet-paint-studio/node_modules/playwright/index.mjs';

const url = process.env.STUDIO_PREVIEW_URL || 'http://127.0.0.1:4173';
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

async function inspectMap(label, width, height) {
  await page.setViewportSize({ width, height });
  const navOpen = page.getByRole('button', { name: 'Open navigation' });
  if (await navOpen.count()) await navOpen.click();
  const mapNav = page.getByRole('button', { name: 'Map Studio', exact: true });
  await mapNav.waitFor({ state: 'visible', timeout: 15000 });
  await mapNav.click();
  await page.getByRole('heading', { name: 'Saltline Underdrains · Chapter 2 Rescue' })
    .waitFor({ state: 'visible', timeout: 15000 });
  const board = page.locator('[aria-label="8 by 8 encounter map"]');
  await board.waitFor({ state: 'visible' });
  const cells = await board.locator('button').count();
  if (cells !== 64) throw new Error(label + ': expected 64 cells, received ' + cells);
  const body = await page.locator('body').innerText();
  for (const term of ['ch2_drain_rescue', 'left, middle, right', 'Rusted sluice release bar', 'Dry mill plank']) {
    if (!body.includes(term)) throw new Error(label + ': missing Saltline reference text: ' + term);
  }
  const dimensions = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  if (dimensions.documentWidth > dimensions.viewportWidth) {
    throw new Error(label + ': horizontal overflow (' + dimensions.documentWidth + ' > ' + dimensions.viewportWidth + ').');
  }
  return { viewport: [width, height], cells, documentWidth: dimensions.documentWidth };
}

async function inspectSceneArtSource() {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const navOpen = page.getByRole('button', { name: 'Open navigation' });
  if (await navOpen.count()) await navOpen.click();
  const sceneNav = page.getByRole('button', { name: 'Scene Art Studio', exact: true });
  await sceneNav.waitFor({ state: 'visible', timeout: 15000 });
  await sceneNav.click();
  await page.getByRole('heading', { name: 'Scene Art Studio' }).waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: 'Open .sceneart.json' }).click();
  const sourceInput = page.locator('input[type="file"]');
  await sourceInput.setInputFiles(path.resolve(
    'public/assets/art/candidates/saltline-underdrains/Saltline_Underdrains.sceneart.json'
  ));
  await page.getByRole('status').getByText('Editable source reopened from file').waitFor({ state: 'visible', timeout: 15000 });
  await page.getByText('0 vectors', { exact: true }).waitFor({ state: 'visible' });
  const targetId = await page.getByTestId('scene-art-target').inputValue();
  if (targetId !== 'saltline-underdrains') throw new Error('Reopened Scene Art source has the wrong target: ' + targetId);
  const dimensions = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  if (dimensions.documentWidth > dimensions.viewportWidth) throw new Error('Scene Art source import overflows desktop viewport.');
  return { targetId, vectorCount: 0, viewport: [1440, 1000], documentWidth: dimensions.documentWidth };
}

try {
  const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
  if (!response || !response.ok()) throw new Error('Studio preview did not return a successful response.');
  await page.getByRole('button', { name: 'Wet Paint Studio' }).first().waitFor({ state: 'visible' });
  const desktop = await inspectMap('desktop', 1440, 1000);
  const mobile = await inspectMap('mobile', 390, 844);
  const sceneArt = await inspectSceneArtSource();
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(JSON.stringify({
    ok: true, url,
    checks: ['Saltline editor opens', '64 cells visible', 'canonical encounter and source layout visible',
      'desktop viewport', 'mobile viewport', 'empty Scene Art scaffold reopens in the editor', 'no horizontal overflow', 'no browser console errors'],
    desktop, mobile, sceneArt, imagesCreated: 0, screenshotsCreated: 0, consoleErrors: errors,
  }, null, 2));
} finally {
  await browser.close();
}
