/** Browser verification helpers used by the fixed-seed end-to-end campaign. */
export function createPhase8BrowserSupport({
  browser,
  BASE_URL,
  SEED,
  results,
  record,
  screenshot,
  assertChapter,
}) {
  async function verifyAudioMixer(page, label) {
    await page.getByRole('button', { name: 'Open audio mixer' }).click();
    const dialog = page.getByRole('dialog', { name: 'Audio & Foley Mixer' });
    await dialog.waitFor({ state: 'visible' });
    await page.locator('#audio-slider-master').waitFor({ state: 'visible' });
    await page.locator('#audio-slider-rain').waitFor({ state: 'visible' });
    await dialog.getByRole('button', { name: 'Dread', exact: true }).click();
    await dialog.getByText(/Active scene bed · Playing/).waitFor({ state: 'visible' });
    await dialog.getByRole('button', { name: 'Mute all', exact: true }).click();
    await dialog.getByRole('button', { name: 'Unmute', exact: true }).waitFor({ state: 'visible' });
    await dialog.getByRole('button', { name: 'Unmute', exact: true }).click();
    await screenshot(page, `phase8-${label}-audio-mixer`);
    await dialog.getByRole('button', { name: 'Close audio mixer' }).click();
    await dialog.waitFor({ state: 'hidden' });
    record(results.checkpoints, `${label}: audio mixer, master/rain channels, Dread bed and mute/unmute controls exercised.`);
  }
  
  async function verifySaveMigration(page) {
    await page.getByRole('button', { name: 'Load', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Save & Load' });
    await dialog.waitFor({ state: 'visible' });
    await dialog.getByRole('button', { name: 'Save', exact: true }).first().click();
    await dialog.getByText(/Saved to Slot 1/).waitFor({ state: 'visible' });
  
    const legacy = await page.evaluate(() => {
      const raw = localStorage.getItem('wet_paint_saves_v1');
      if (!raw) throw new Error('Save store key wet_paint_saves_v1 was not created.');
      const store = JSON.parse(raw);
      const record = store['1'];
      if (!record || record.slot !== 1 || !record.state) throw new Error('Slot 1 save record is malformed.');
      const state = record.state;
      const snapshot = {
        seed: state.seed,
        node: state.currentNodeId,
        chapter: state.chapter,
        rng: JSON.stringify(state.rng),
      };
      state.version = 1;
      delete state.variations.chapter2;
      delete state.variations.chapter3;
      delete state.variations.chapter4;
      delete state.proceduralDirector;
      delete state.pendingWarningQueue;
      delete state.chapter5Betrayals;
      localStorage.setItem('wet_paint_saves_v1', JSON.stringify(store));
      return snapshot;
    });
    if (legacy.chapter !== 2 || legacy.node !== 'ch2_station' || !legacy.seed) {
      throw new Error(`Unexpected save fixture: ${JSON.stringify(legacy)}`);
    }
  
    await dialog.getByRole('button', { name: 'Load', exact: true }).first().click();
    await dialog.waitFor({ state: 'hidden' });
    await page.getByText(/Ch\\. 2:/).first().waitFor({ state: 'visible' });
    await page.getByText('He Looked Fine', { exact: false }).first().waitFor({ state: 'visible' });
  
    await page.getByRole('button', { name: 'Load', exact: true }).click();
    const migratedDialog = page.getByRole('dialog', { name: 'Save & Load' });
    await migratedDialog.waitFor({ state: 'visible' });
    await migratedDialog.getByRole('button', { name: 'Overwrite', exact: true }).first().click();
    await migratedDialog.getByText(/Saved to Slot 1/).waitFor({ state: 'visible' });
  
    const migrated = await page.evaluate(() => {
      const store = JSON.parse(localStorage.getItem('wet_paint_saves_v1') || '{}');
      const record = store['1'];
      if (!record || !record.state) throw new Error('Migrated slot 1 record disappeared.');
      const state = record.state;
      return {
        slot: record.slot,
        version: state.version,
        seed: state.seed,
        node: state.currentNodeId,
        chapter: state.chapter,
        rng: JSON.stringify(state.rng),
        chapter2: state.variations?.chapter2,
        chapter3: state.variations?.chapter3,
        chapter4: state.variations?.chapter4,
        directorVersion: state.proceduralDirector?.version,
      };
    });
    if (
      migrated.slot !== 1 ||
      migrated.version !== 2 ||
      migrated.seed !== legacy.seed ||
      migrated.node !== legacy.node ||
      migrated.chapter !== legacy.chapter ||
      migrated.rng !== legacy.rng ||
      !migrated.chapter2 ||
      !migrated.chapter3 ||
      !migrated.chapter4 ||
      migrated.directorVersion !== 1
    ) {
      throw new Error(`Save migration failed semantic preservation checks: ${JSON.stringify(migrated)}`);
    }
    await migratedDialog.getByRole('button', { name: 'Close', exact: true }).click();
    await migratedDialog.waitFor({ state: 'hidden' });
    record(results.checkpoints, 'Save/load: stable Slot 1 saved and loaded; simulated v1 record migrated; v2 rewrite preserved seed, node, chapter and exact RNG state while deriving seeded variation and Director fields.');
  }
  
  async function finishBetterMiloDuel(page) {
    await page.getByRole('heading', { name: 'Card Duel — The Better Milo' }).waitFor({ state: 'visible' });
    await page.getByText(/Resolve/).first().waitFor({ state: 'visible' });
    await screenshot(page, 'phase7-campaign-ch3-better-milo-duel');
    await page.getByRole('button', { name: /Scenery.*Point at his dry collar/ }).click();
    await page.getByRole('button', { name: /I painted over the Saltline Terraces/ }).click();
    await page.getByRole('button', { name: /^Truth/ }).click();
    await page.getByRole('button', { name: /^Truth/ }).waitFor({ state: 'visible', timeout: 15_000 });
    await page.getByRole('button', { name: /^Truth/ }).click();
    await page.getByRole('heading', { name: 'Card Duel — The Better Milo' }).waitFor({ state: 'hidden', timeout: 30_000 });
    await page.getByText(/Chapter 3: Confession/).first().waitFor({ state: 'visible', timeout: 15_000 });
    record(results.checkpoints, 'Chapter 3 Better Milo Card Duel: dry-collar scenery, authored ashamed Truth and normal duel return to confession.');
  }
  
  async function runMobileSmoke(errors) {
    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
    });
    mobile.on('pageerror', (error) => errors.push(`mobile: ${error.message}`));
    mobile.on('console', (message) => {
      if (message.type() === 'error' && !/Download the React DevTools/.test(message.text())) {
        errors.push(`mobile: ${message.text()}`);
      }
    });
    await mobile.goto(BASE_URL, { waitUntil: 'networkidle' });
    await screenshot(mobile, 'phase8-mobile-title');
    await verifyAudioMixer(mobile, 'mobile');
    await mobile.getByRole('button', { name: 'New Game', exact: true }).click();
    await mobile.getByRole('heading', { name: 'New Game' }).waitFor({ state: 'visible' });
    await mobile.getByRole('button', { name: /Two companions/ }).click();
    await mobile.locator('#seed-input').fill(SEED);
    await mobile.getByRole('button', { name: 'Begin Chapter 1' }).click();
    await assertChapter(mobile, 1, 'Room 19');
    await screenshot(mobile, 'phase8-mobile-ch1-opening');
    const dimensions = await mobile.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    if (dimensions.document > dimensions.viewport) {
      throw new Error(`Mobile title/new-game/Chapter 1 layout overflow: ${JSON.stringify(dimensions)}`);
    }
    await mobile.close();
    record(results.checkpoints, 'Mobile 390×844 touch viewport: title, Audio Mixer, New Game and Chapter 1 opened without horizontal overflow.');
  }

  return {
    verifyAudioMixer,
    verifySaveMigration,
    finishBetterMiloDuel,
    runMobileSmoke,
  };
}
