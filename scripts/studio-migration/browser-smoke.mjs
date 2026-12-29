import { chromium } from '../../tools/wet-paint-studio/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';

const url = process.env.STUDIO_PREVIEW_URL || 'http://127.0.0.1:4173';
await fs.mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--disable-gpu-sandbox'],
});
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push('console: ' + message.text());
});

try {
  const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
  if (!response || !response.ok()) throw new Error('Studio preview did not return a successful response.');
  await page.getByRole('button', { name: 'Wet Paint Studio' }).first().waitFor({ state: 'visible' });

  await page.getByRole('button', { name: 'Canon Browser' }).click();
  await page.getByText('Milo Okafor').waitFor({ state: 'visible', timeout: 15000 });
  await page.getByText(/19 Orison Quay/).first().waitFor({ state: 'visible' });
  await page.screenshot({ path: 'artifacts/studio-canon-browser.png', fullPage: true });

  await page.getByRole('button', { name: 'Map Studio' }).click();
  await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.screenshot({ path: 'artifacts/studio-map-studio.png', fullPage: true });

  await page.getByRole('button', { name: '3D Miniature' }).click();
  await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.screenshot({ path: 'artifacts/studio-miniature-studio.png', fullPage: true });

  await page.getByRole('button', { name: 'Game Pack' }).first().click();
  await page.getByText(/Veyra Quay/).first().waitFor({ state: 'visible', timeout: 15000 });
  const gamePackText = await page.locator('body').innerText();
  if (gamePackText.includes('Milo D’Souza') || gamePackText.includes('Kajal Bunder') || gamePackText.includes('Tank Bunder')) {
    throw new Error('Superseded D’Souza / Kajal Bunder story appears in the active Game Pack view.');
  }
  await page.screenshot({ path: 'artifacts/studio-game-pack.png', fullPage: true });

  await page.getByRole('button', { name: 'Scene Art Studio' }).click();
  await page.getByTestId('scene-art-studio').waitFor({ state: 'visible', timeout: 15000 });
  await page.getByTestId('scene-art-canvas').waitFor({ state: 'visible' });
  const canvasRatio = await page.getByTestId('scene-art-canvas').evaluate((svg) => {
    const box = svg.getBoundingClientRect();
    return box.width / box.height;
  });
  if (Math.abs(canvasRatio - (1600 / 900)) > 0.03) {
    throw new Error('Scene Art canvas display aspect ratio does not match its 16:9 document frame: ' + canvasRatio);
  }
  const targetSelect = page.getByTestId('scene-art-target');
  const targetCount = await targetSelect.locator('option').count();
  if (targetCount < 6) throw new Error('Scene Art Studio is not using all target rows from the current WET-PAINT manifest.');
  await page.screenshot({ path: 'artifacts/scene-art-studio-initial.png', fullPage: true });

  await page.getByRole('button', { name: '+ Rectangle' }).click();
  await page.getByRole('button', { name: /New rect/ }).last().click();
  await page.getByTestId('scene-art-save').click();
  const saved = await page.evaluate(() => {
    const ids = JSON.parse(localStorage.getItem('wetpaint.scene-art.index.v1') || '[]');
    const id = ids[0];
    const doc = id ? JSON.parse(localStorage.getItem('wetpaint.scene-art.document.v1.' + id) || 'null') : null;
    return { id, doc };
  });
  if (!saved.id || !saved.doc || saved.doc.elements.length < 20) {
    throw new Error('Scene Art source was not saved with the complete editable element structure.');
  }
  const originalElementCount = saved.doc.elements.length;
  const originalTarget = saved.doc.targetSceneId;

  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Scene Art Studio' }).click();
  await page.getByTestId('scene-art-studio').waitFor({ state: 'visible' });
  await page.getByLabel('Open saved scene').selectOption(saved.id);
  await page.getByTestId('scene-art-canvas').waitFor({ state: 'visible' });
  const reopened = await page.evaluate((id) => {
    const raw = localStorage.getItem('wetpaint.scene-art.document.v1.' + id);
    return raw ? JSON.parse(raw) : null;
  }, saved.id);
  if (!reopened || reopened.elements.length !== originalElementCount || reopened.targetSceneId !== originalTarget) {
    throw new Error('Reopening the Scene Art source lost editable elements or manifest target metadata.');
  }

  await page.getByRole('button', { name: /New rect/ }).last().click();
  const objectInspector = page.locator('[data-testid="scene-art-studio"] aside').last();
  const positionInput = objectInspector.locator('input[type="number"]').first();
  await positionInput.fill('777');
  await page.getByTestId('scene-art-save').click();
  const edited = await page.evaluate((id) => {
    const raw = localStorage.getItem('wetpaint.scene-art.document.v1.' + id);
    if (!raw) return null;
    const doc = JSON.parse(raw);
    return { count: doc.elements.length, x: doc.elements.find((item) => item.name === 'New rect')?.x };
  }, saved.id);
  if (!edited || edited.count !== originalElementCount || edited.x !== 777) {
    throw new Error('The reopened scene edit did not persist while retaining its vector structure.');
  }

  const svgDownloadPromise = page.waitForEvent('download');
  await page.getByTestId('scene-art-export-svg').click();
  const svgDownload = await svgDownloadPromise;
  await svgDownload.saveAs(path.join('artifacts', 'scene-art-export.svg'));
  const svgText = await fs.readFile(path.join('artifacts', 'scene-art-export.svg'), 'utf8');
  if (!svgText.includes('viewBox="0 0 1600 900"') || !svgText.includes('data-element-id=')) {
    throw new Error('Scene Art SVG export omitted its explicit document dimensions or editable vector element identifiers.');
  }

  const pngDownloadPromise = page.waitForEvent('download');
  await page.getByTestId('scene-art-export-png').click();
  const pngDownload = await pngDownloadPromise;
  await pngDownload.saveAs(path.join('artifacts', 'scene-art-export.png'));
  const png = await fs.readFile(path.join('artifacts', 'scene-art-export.png'));
  if (png.toString('hex', 0, 8) !== '89504e470d0a1a0a' || png.readUInt32BE(16) !== 3200 || png.readUInt32BE(20) !== 1800) {
    throw new Error('Scene Art PNG export does not match the requested 2× 3200x1800 export dimensions.');
  }

  const metadataDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export asset-package metadata' }).click();
  const metadataDownload = await metadataDownloadPromise;
  await metadataDownload.saveAs(path.join('artifacts', 'scene-art-asset-metadata.json'));
  const metadata = JSON.parse(await fs.readFile(path.join('artifacts', 'scene-art-asset-metadata.json'), 'utf8'));
  if (metadata.targetSceneId !== originalTarget || !metadata.files.editableSource.endsWith('.sceneart.json') ||
      metadata.provenance.sourceRepository !== 'spiralviral/WET-PAINT' ||
      metadata.provenance.sourceManifestPath !== 'public/assets/art/manifest.json' ||
      metadata.provenance.sourceManifestCommit !== 'f753b066f6d502480db6d16ee3e544b8461c1127') {
    throw new Error('Scene Art package metadata is missing target, editable-source identity or exact manifest provenance.');
  }
  await page.screenshot({ path: 'artifacts/scene-art-studio-edited.png', fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Scene Art Studio' }).click();
  await page.getByTestId('scene-art-canvas').waitFor({ state: 'visible' });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  if (overflow) throw new Error('Mobile Scene Art Studio has horizontal page overflow.');
  await page.screenshot({ path: 'artifacts/scene-art-studio-mobile.png', fullPage: true });

  if (errors.length) throw new Error(errors.join('\n'));
  console.log(JSON.stringify({
    ok: true, url,
    checks: [
      'Canon Browser: Milo Okafor / 19 Orison Quay',
      'Map Studio canvas',
      '3D Miniature canvas',
      'Game Pack excludes superseded D’Souza / Kajal Bunder active story',
      'Scene Art targets from current manifest',
      'Create, save, reload and reopen editable vector scene',
      'Edit reopened object and save without losing object structure',
      'SVG export includes source dimensions and element identity',
      'PNG export is 3200x1800 (2x)',
      'Asset package metadata and provenance',
      '390x844 mobile navigation and canvas overflow',
    ],
    sceneArtDocumentId: saved.id,
    elementCount: edited.count,
    pngDimensions: [png.readUInt32BE(16), png.readUInt32BE(20)],
    consoleErrors: errors,
  }, null, 2));
} finally {
  await browser.close();
}
