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

async function assertBoard(page) {
  const cells = page.locator('[aria-label="Saltline Underdrains tactical board"] button');
  if (await cells.count() !== 64) throw new Error('Drain board must render exactly 64 tiles.');
  await page.getByText('The Rising Tide').waitFor({ state: 'visible' });
  await page.getByText('Pursuer telegraphs').waitFor({ state: 'visible' });
  await page.getByText('Residents', { exact: true }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: /Lift the rusted sluice release bar/ }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: /Brace the dry mill plank/ }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: /Latch opens the back grate/ }).waitFor({ state: 'visible' });
}

async function playRescueSteps(page) {
  await page.getByRole('button', { name: /Lift the rusted sluice release bar/ }).click();
  await page.getByRole('button', { name: /End turn/ }).click();
  const pull = page.getByRole('button', { name: /Pull through: Resident at the centre post/ });
  await pull.waitFor({ state: 'visible' });
  await pull.click();
  await page.getByText('FOLLOWING', { exact: true }).waitFor({ state: 'visible' });
}

async function main() {
  const errors = [];
  await waitForServer('http://127.0.0.1:3000/drain-review.html');
  browser = await chromium.launch({ headless: true });

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  desktop.on('pageerror', (error) => errors.push(error.message));
  desktop.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await desktop.goto('http://127.0.0.1:3000/drain-review.html', { waitUntil: 'networkidle' });
  await assertBoard(desktop);
  await playRescueSteps(desktop);
  await delay(250);
  await desktop.screenshot({ path: 'artifacts/phase3-drain-desktop.png', fullPage: true });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await mobile.goto('http://127.0.0.1:3000/drain-review.html', { waitUntil: 'networkidle' });
  await assertBoard(mobile);
  await playRescueSteps(mobile);
  const dimensions = await mobile.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  if (dimensions.document > dimensions.viewport) {
    throw new Error(`Drain encounter overflows mobile width: ${JSON.stringify(dimensions)}`);
  }
  await delay(250);
  await mobile.screenshot({ path: 'artifacts/phase3-drain-mobile.png', fullPage: true });

  if (errors.length) throw new Error(`Drain browser errors:\n${errors.join('\n')}`);
  process.stdout.write('PHASE3_DRAIN_BROWSER_OK: 64 tiles, sluice opens, one resident rescued independently, plank and Latch routes present, desktop/mobile layout valid, no browser errors.\n');
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exitCode = 1;
}).finally(async () => {
  if (browser) await browser.close();
  server.kill('SIGTERM');
});
