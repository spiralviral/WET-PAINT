import { spawn } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:3000';
const SEED = 'PHASE7-FULL-CAMPAIGN-20261228';
const ARTIFACT_DIR = 'artifacts';
const results = {
  seed: SEED,
  route: 'Normal UI · Two companions · Broken Bell',
  choices: [],
  warnings: [],
  betrayals: [],
  checkpoints: [],
};
let browser;
let server;

function record(list, value) {
  list.push(value);
  const kind = Object.entries(results).find(([, entries]) => entries === list)?.[0] ?? 'event';
  appendFileSync(`${ARTIFACT_DIR}/phase7-full-campaign-progress.jsonl`, JSON.stringify({ kind, value }) + '\n');
}

async function clickWhenEnabled(locator, label, timeoutMs = 25_000) {
  await locator.waitFor({ state: 'visible', timeout: timeoutMs });
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await locator.isEnabled().catch(() => false)) {
      await locator.click({ timeout: 5_000 });
      return;
    }
    await delay(100);
  }
  throw new Error(`Timed out waiting for ${label} to become enabled on the player's turn.`);
}

async function waitForPoliceTurn(page, timeoutMs = 25_000) {
  const deadline = Date.now() + timeoutMs;
  const encounter = page.getByRole('heading', { name: 'The police arrive' });
  const playerTurn = page.getByText('Milo’s turn', { exact: true });
  while (Date.now() < deadline) {
    if (await encounter.count() === 0) return false;
    if (await playerTurn.count()) return true;
    await delay(100);
  }
  throw new Error('Police encounter did not return to Milo’s turn within 25 seconds.');
}

async function waitForServer(url = BASE_URL, timeoutMs = 60_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await delay(400);
  }
  throw new Error(`Vite did not become ready at ${url} within 60 seconds.`);
}

async function advanceStory(page) {
  for (let count = 0; count < 24; count += 1) {
    const panel = page.getByText(/Panel \d+\/\d+/).first();
    if (!(await panel.count())) return;
    const before = await panel.innerText();
    const match = before.match(/Panel (\d+)\/(\d+)/);
    if (!match || Number(match[1]) >= Number(match[2])) return;

    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    const deadline = Date.now() + 1_000;
    let current = before;
    while (Date.now() < deadline && current === before) {
      await delay(50);
      current = await panel.innerText().catch(() => '');
    }
    if (current === before) {
      throw new Error('Story panel click did not advance from ' + before + '.');
    }
    const panelEvent = 'PHASE7_PANEL: ' + before + ' -> ' + (current || 'choices revealed');
    record(results.checkpoints, panelEvent);
    process.stdout.write(panelEvent + '\n');
  }
}

async function resolveWarnings(page) {
  for (let count = 0; count < 12; count += 1) {
    const dialogs = page.locator('[role="alertdialog"]');
    let warningDialog = null;
    for (let index = 0; index < await dialogs.count(); index += 1) {
      const dialog = dialogs.nth(index);
      const heading = await dialog.getByRole('heading').first().innerText().catch(() => '');
      if (/^Warning:/i.test(heading.trim())) {
        warningDialog = { dialog, heading: heading.trim() };
        break;
      }
    }
    if (!warningDialog) return;
    record(results.warnings, warningDialog.heading);
    await warningDialog.dialog.getByRole('button').first().click();
    await delay(180);
  }
  throw new Error('Warning queue did not clear after 12 promise responses.');
}

async function chooseStory(page, id, labelPattern) {
  await resolveWarnings(page);
  await advanceStory(page);
  const choice = page.getByRole('button', { name: labelPattern });
  await choice.first().waitFor({ state: 'visible', timeout: 15_000 });
  await choice.first().click();
  record(results.choices, { id, label: labelPattern.toString() });
  process.stdout.write('PHASE7_STORY_CHOICE: ' + id + '\n');
  await delay(140);
  await resolveWarnings(page);
}

async function answerResidentRequests(page) {
  await chooseStory(page, 'ch2_refuge_ask_them', /Ask what the residents want before promising anything/);
  for (let index = 0; index < 3; index += 1) {
    await resolveWarnings(page);
    await advanceStory(page);
    const support = page.getByRole('button', { name: /Back .+:/ });
    if (!(await support.count())) break;
    const label = await support.first().innerText();
    await support.first().click();
    record(results.choices, { id: `resident-request-${index + 1}`, label });
    process.stdout.write('PHASE7_RESIDENT_REQUEST: ' + label.split('\n')[0] + '\\n');
    await delay(140);
  }
  await resolveWarnings(page);
  await advanceStory(page);
  const returnChoice = page.getByRole('button', { name: /Return to Idris and the group/ });
  await returnChoice.waitFor({ state: 'visible', timeout: 15_000 });
  await returnChoice.click();
  record(results.choices, { id: 'ch2_refuge_requests_return', label: 'Return to Idris and the group' });
  await delay(140);
  await resolveWarnings(page);
}

async function assertChapter(page, chapter, title) {
  await page.getByText(new RegExp(`Ch\\. ${chapter}:`)).first().waitFor({ state: 'visible', timeout: 15_000 });
  if (title) {
    await page.getByText(title, { exact: false }).first().waitFor({ state: 'visible', timeout: 15_000 });
  }
  if (await page.getByRole('heading', { name: /game over/i }).count()) {
    throw new Error(`Unexpected game-over structure while verifying Chapter ${chapter}.`);
  }
  record(results.checkpoints, `Chapter ${chapter}`);
}

async function screenshot(page, name) {
  await mkdir(ARTIFACT_DIR, { recursive: true });
  await page.screenshot({ path: `${ARTIFACT_DIR}/${name}.png`, fullPage: true });
}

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

async function finishPoliceEncounter(page) {
  await page.getByRole('heading', { name: 'The police arrive' }).waitFor({ state: 'visible' });
  await screenshot(page, 'phase7-campaign-ch1-police');
  await page.getByRole('button', { name: /Scene.*Item/ }).click();
  await page.getByRole('button', { name: /Bang the pipe and shout for the floor/ }).click();

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const combatHeading = page.getByRole('heading', { name: 'The police arrive' });
    if (await combatHeading.count() === 0) break;

    const refuseBargain = page.getByRole('button', { name: /2. Refuse/ });
    if (await refuseBargain.count()) {
      await refuseBargain.click();
      await delay(180);
    }
    if (!(await waitForPoliceTurn(page))) break;

    const lookMenu = page.getByRole('button', { name: /3. Look/ });
    await clickWhenEnabled(lookMenu, 'Look action');
    const studyLead = page.getByRole('button', { name: /Study Civic Warden Rafael Zhang/ });
    if (await studyLead.count()) {
      await clickWhenEnabled(studyLead, 'Study More');
    } else {
      const talkMenuFallback = page.getByRole('button', { name: /Back/ });
      if (await talkMenuFallback.count()) await talkMenuFallback.click();
    }
    if (!(await waitForPoliceTurn(page))) break;

    const talkMenu = page.getByRole('button', { name: /2. Talk/ });
    await clickWhenEnabled(talkMenu, 'Talk action');
    await page.getByRole('button', { name: /Point out Ndlovu.s early Civic Police stamp/ })
      .click({ timeout: 15_000 });
    await delay(220);
  }

  await page.getByRole('heading', { name: 'The police arrive' }).waitFor({ state: 'hidden', timeout: 30_000 });
  await page.getByText(/The Lattice Room/).first().waitFor({ state: 'visible', timeout: 15_000 });
  record(results.checkpoints, 'Chapter 1 police encounter resolved through the normal combat UI');
}

async function finishDrainRescue(page) {
  await page.getByRole('heading', { name: 'The Rising Tide' }).waitFor({ state: 'visible' });
  await screenshot(page, 'phase7-campaign-ch2-drain-start');

  // Gate at zero-based (3,4): move three tiles from Milo's start, then lift it.
  await page.locator('button[title^="GATE · row 5, column 4"]').click();
  await page.getByRole('button', { name: /Lift the rusted sluice release bar/ }).click();
  await page.getByRole('button', { name: 'End turn' }).click();

  // Round 2: move beside the right resident, then pull them through.
  await page.getByRole('button', { name: /^Pull through:/ }).first().waitFor({ state: 'visible', timeout: 15_000 });
  await page.locator('button[title="Row 5, column 5"]').click();
  await page.getByRole('button', { name: /^Pull through:/ }).click();
  await page.getByRole('button', { name: 'End turn' }).click();

  // Round 3: move beside the middle resident, then pull them through.
  await page.locator('button[title="Row 5, column 4"]').click();
  await page.getByRole('button', { name: /^Pull through:/ }).click();
  await page.getByRole('button', { name: 'End turn' }).click();

  // Round 4: step beside the left resident and pull them clear.
  await page.locator('button[title="Row 5, column 3"]').click();
  await page.getByRole('button', { name: /^Pull through:/ }).click();
  await page.getByRole('button', { name: 'End turn' }).click();

  // Three residents are following. Walk to the unoccupied east stair while the tide rises.
  await page.locator('button[title="Row 5, column 6"]').click();
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.locator('button[title="Row 2, column 6"]').click();
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.locator('button[title="Row 2, column 8"]').click();
  await page.getByRole('button', { name: 'End turn' }).click();
  await page.locator('button[title="STAIR · row 1, column 8"]').click();

  await page.getByRole('heading', { name: 'The Rising Tide' }).waitFor({ state: 'hidden', timeout: 30_000 });
  await page.getByText(/Kestrel Cistern Refuge/).first().waitFor({ state: 'visible', timeout: 15_000 });
  record(results.checkpoints, 'Chapter 2 drain rescue: all three residents pulled through and Milo escaped by the north stairs');
  await screenshot(page, 'phase7-campaign-ch2-refuge');
}

async function finishGallery(page) {
  await page.getByRole('heading', { name: /Koru Bellhouse Gallery/ }).waitFor({ state: 'visible' });
  await screenshot(page, 'phase7-campaign-ch4-gallery-start');

  // Reach the clear tile (4,4), then take the north exit on the next player turn.
  await page.locator('button[title="(4, 4)"]').click();
  await page.getByRole('button', { name: /End Turn/ }).click();
  await page.getByRole('button', { name: 'North Exit — step here to escape' }).first()
    .waitFor({ state: 'visible', timeout: 15_000 });
  const exits = page.getByRole('button', { name: 'North Exit — step here to escape' });
  if (await exits.count() < 2) throw new Error('The gallery must expose both authored north exit tiles.');
  await exits.first().click();
  await delay(250);
  if (await page.getByRole('heading', { name: /Koru Bellhouse Gallery/ }).count()) {
    await exits.nth(1).click();
  }
  await page.getByRole('heading', { name: /Koru Bellhouse Gallery/ }).waitFor({ state: 'hidden', timeout: 30_000 });
  await page.getByText(/Okoye.s Offer/).first().waitFor({ state: 'visible', timeout: 15_000 });
  record(results.checkpoints, 'Chapter 4 gallery: escaped through a north exit using the normal grid UI');
}

async function resolveBetrayalScenes(page) {
  for (let count = 0; count < 8; count += 1) {
    await resolveWarnings(page);
    const dialogs = page.locator('[role="alertdialog"]');
    if (await dialogs.count() === 0) return;

    let eventDialog = null;
    for (let index = 0; index < await dialogs.count(); index += 1) {
      const dialog = dialogs.nth(index);
      const heading = await dialog.getByRole('heading').first().innerText().catch(() => '');
      if (heading && !/^Warning:/i.test(heading.trim())) {
        eventDialog = { dialog, heading: heading.trim() };
        break;
      }
    }
    if (!eventDialog) return;

    record(results.betrayals, eventDialog.heading);
    await screenshot(page, `phase7-campaign-betrayal-${results.betrayals.length}`);
    await eventDialog.dialog.getByRole('button').first().click();
    await delay(180);
  }
  throw new Error('Chapter 5 betrayal event queue did not finish after eight scenes.');
}

async function finishOkoyeDuel(page) {
  await page.getByRole('heading', { name: /Card Duel — Marek Okoye/ }).waitFor({ state: 'visible', timeout: 15_000 });
  await page.getByText(/7.7|7.10/).first().waitFor({ state: 'visible', timeout: 15_000 });
  await screenshot(page, 'phase7-campaign-ch5-okoye-duel');
  await page.getByRole('button', { name: /Scenery.*Point to the names waiting beneath the bell/ })
    .click();
  await page.getByRole('button', { name: /^Truth/ }).click();
  await page.getByRole('heading', { name: /Card Duel — Marek Okoye/ })
    .waitFor({ state: 'hidden', timeout: 30_000 });
  await page.getByText(/The Last Confession/).first().waitFor({ state: 'visible', timeout: 15_000 });
  record(results.checkpoints, 'Chapter 5 Okoye duel won with bell scenery plus proof-backed Truth');
}

async function runCampaign(page) {
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'New Game', exact: true }).click();
  await page.getByRole('heading', { name: 'New Game' }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: /Two companions/ }).click();
  await page.locator('#seed-input').fill(SEED);
  await page.getByRole('button', { name: 'Begin Chapter 1' }).click();
  await assertChapter(page, 1, 'Room 19');
  await screenshot(page, 'phase7-campaign-ch1-opening');

  await chooseStory(page, 'anu_call', /Call Dr. Noor Oliveira back and say what happened/);
  await chooseStory(page, 'clue_stamp', /Check the Civic Police file tucked by the wall/);
  await chooseStory(page, 'act_photo', /Photograph everything first/);
  await finishPoliceEncounter(page);

  // Mina's single lie drops her from Trust 4 to 2 in Two-companion mode.
  await chooseStory(page, 'philo_dodge', /Bluff Mina about the tab/);
  await chooseStory(page, 'recruit_both', /Head to the rooftop with Mina and Diallo/);
  await chooseStory(page, 'zoya_decline_drug', /Decline and sit down sober/);
  await chooseStory(page, 'zoya_say_no', /Thank you, Lena Haddad/);
  await chooseStory(page, 'confess_room19_yes', /Confess: “There was never a studio/);
  await chooseStory(page, 'start_chapter_2', /Continue to Chapter 2: He Looked Fine/);
  await assertChapter(page, 2, 'He Looked Fine');
  await screenshot(page, 'phase7-campaign-ch2-opening');
  await verifySaveMigration(page);

  await chooseStory(page, 'ch2_station_tell', /Tell the crowd plainly/);
  await chooseStory(page, 'ch2_kind_biscuit', /Buy Biscuit a warm bun/);
  await chooseStory(page, 'ch2_leave_latch_alone', /Keep moving alone toward the Mistral Orchard/);
  await chooseStory(page, 'ch2_decline_mushrooms', /Decline and read the flood chart sober/);
  await chooseStory(page, 'ch2_start_grid_fight', /Open the sluice and run the rising-tide rescue/);
  await finishDrainRescue(page);
  await answerResidentRequests(page);
  await chooseStory(page, 'ch2_refuge_offer_names', /Offer names to the Civic Police in exchange for protection/);
  await chooseStory(page, 'confess_brother_yes', /Confess: “I never saw your brother/);
  await chooseStory(page, 'start_chapter_3', /Continue to Chapter 3: Ninety Days/);
  await assertChapter(page, 3, 'Ninety Days');
  await screenshot(page, 'phase7-campaign-ch3-opening');

  await chooseStory(page, 'ch3_ask_remembers', /Ask plainly what he remembers before last Friday/);
  await chooseStory(page, 'ch3_clinic_honest', /Tell Dr. Noor Oliveira everything/);
  await chooseStory(page, 'ch3_decline_mdma', /Decline and stand by the speakers sober/);
  await chooseStory(page, 'ch3_nira_stop', /Stop right there and fetch her a glass of water/);
  await chooseStory(page, 'ch3_start_card_duel', /Face the Better Milo in a Card Duel/);
  await finishBetterMiloDuel(page);
  await chooseStory(page, 'confess_drink_yes', /Confess: “I haven.t been off it at all/);
  await chooseStory(page, 'start_chapter_4', /Continue to Chapter 4: Underpainting/);
  await assertChapter(page, 4, 'Underpainting');
  await screenshot(page, 'phase7-campaign-ch4-opening');

  await chooseStory(page, 'ch4_entry_sluice', /Enter Koru Bellhouse through the flooded sluice/);
  await chooseStory(page, 'ch4_asha_public', /You’ll have to say it in public when we read the names/);
  await chooseStory(page, 'ch4_decline_lsd', /Decline and hold a low lamp along the wall sober/);
  await chooseStory(page, 'confess_mural_yes', /Confess: “I never touched this wall/);
  await chooseStory(page, 'ch4_start_grid_brant', /Fight Ndlovu & guards on the 8×8 grid/);
  await finishGallery(page);
  await chooseStory(page, 'ch4_sable_refuse', /Refuse the tea and the exhibition/);
  await chooseStory(page, 'start_chapter_5', /Continue to Chapter 5: Roll Call/);
  await assertChapter(page, 5, 'Roll Call');
  await screenshot(page, 'phase7-campaign-ch5-opening');

  await resolveBetrayalScenes(page);
  if (results.betrayals.length < 2) {
    throw new Error(`Expected at least the Mina and Latch betrayals; saw ${results.betrayals.length}: ${results.betrayals.join(', ')}`);
  }

  await chooseStory(page, 'ch5_hold_steady', /Own every broken promise out loud on the steps/);
  await chooseStory(page, 'ch5_stairs_talk', /Speak plain to the neighbours and clear a lane for the residents/);
  await chooseStory(page, 'ch5_ask_ink_sober', /Decline the DMT and ask over tea/);
  await chooseStory(page, 'ch5_start_sable_duel', /Face Okoye in the final Card Duel/);
  await finishOkoyeDuel(page);
  await chooseStory(page, 'confess_disappear_yes', /Confess: “I’ve been wanting to disappear from this conversation/);
  await chooseStory(page, 'to_ending_choice', /Face the Midnight Roll Call/);
  await chooseStory(page, 'pick_broken_bell', /Ending: Broken Bell/);
  await assertChapter(page, 5, 'Broken Bell');
  await screenshot(page, 'phase7-campaign-broken-bell-ending');

  await advanceStory(page);
  await page.getByRole('button', { name: /Continue to the witness register & seawall/ }).click();
  await advanceStory(page);
  await page.getByRole('button', { name: /I don’t know yet/ }).click();
  await page.getByRole('heading', { name: /Ending: Broken Bell/ }).waitFor({ state: 'visible', timeout: 30_000 });
  await page.getByText(/Story Complete — All 5 Chapters & Ending Reached/).waitFor({ state: 'visible', timeout: 15_000 });
  await screenshot(page, 'phase7-campaign-complete');
  record(results.checkpoints, 'Final Broken Bell ending and Lodger question completed through the normal UI');
}

async function main() {
  const errors = [];
  await mkdir(ARTIFACT_DIR, { recursive: true });
  server = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1'], {
    stdio: 'inherit',
    env: { ...process.env, DISABLE_HMR: 'true' },
  });
  await waitForServer();
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !/Download the React DevTools/.test(message.text())) errors.push(message.text());
  });

  await verifyAudioMixer(page, 'desktop-title');
  await runCampaign(page);
  await runMobileSmoke(errors);
  if (errors.length) throw new Error(`Browser errors during final verification:\\n${errors.join('\\n')}`);
  await writeFile(`${ARTIFACT_DIR}/phase7-full-campaign.json`, JSON.stringify({
    ...results,
    completedAt: new Date().toISOString(),
    browserErrors: errors,
  }, null, 2));
  process.stdout.write(
    `PHASE7_FULL_CAMPAIGN_OK: five-chapter normal-UI run completed with seed ${SEED}; ${results.choices.length} story choices, ${results.warnings.length} warnings, ${results.betrayals.length} betrayals; Broken Bell and the Lodger's question reached.\\n`
  );
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\\n`);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close();
  if (server && !server.killed) server.kill('SIGTERM');
});
