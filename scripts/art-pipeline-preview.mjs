import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

function parseArgs(args) {
  const result = {};
  for (let i = 0; i < args.length; i += 1) {
    const key = args[i];
    if (!['--input', '--output'].includes(key)) throw new Error('Unknown option: ' + key);
    const value = args[i + 1];
    if (!value || value.startsWith('--')) throw new Error('Missing value for ' + key);
    result[key.slice(2)] = value;
    i += 1;
  }
  if (!result.input || !result.output) throw new Error('--input and --output are required.');
  return result;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const svg = await readFile(path.resolve(args.input), 'utf8');
  const output = path.resolve(args.output);
  await mkdir(path.dirname(output), { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1344, height: 756 }, deviceScaleFactor: 1 });
    await page.setContent('<!doctype html><html><head><style>html,body{margin:0;background:#777;display:flex;align-items:center;justify-content:center;width:100%;height:100%;}img{max-width:100%;max-height:100%;object-fit:contain;background:white}</style></head><body><img id="candidate" alt="VTracer candidate preview"></body></html>');
    await page.locator('#candidate').evaluate((img, source) => {
      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(source)));
    }, svg);
    await page.locator('#candidate').evaluate(async (img) => {
      if (!img.complete) await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
      if (!img.naturalWidth || !img.naturalHeight) throw new Error('SVG preview failed to rasterize.');
    });
    await page.screenshot({ path: output, fullPage: true });
    console.log('Rendered candidate preview: ' + output);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error('Art pipeline preview: ' + error.message);
  process.exitCode = 1;
});
