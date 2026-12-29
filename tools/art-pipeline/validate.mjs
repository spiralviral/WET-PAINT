#!/usr/bin/env node
import { readFile, readdir, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertNoSymlinkPath, sha256, assertSafeSvg, readJson, validateSceneTargetIds } from './asset-utils.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PUBLIC_ROOT = path.join(ROOT, 'public/assets/art');
const MANIFEST_PATH = path.join(PUBLIC_ROOT, 'manifest.json');

function parseArgs(args) {
  const result = {};
  for (const arg of args) {
    if (arg === '--help') result.help = true;
    else if (arg === '--allow-test-assets') result.allowTestAssets = true;
    else throw new Error('Unknown option: ' + arg);
  }
  return result;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Validate the approved WET-PAINT public art manifest.\n\nUsage: npm run art:validate [-- --allow-test-assets]\nTest-only entries are rejected by default.');
    return;
  }
  await assertNoSymlinkPath(PUBLIC_ROOT, MANIFEST_PATH, 'Asset manifest path');
  const manifest = await readJson(MANIFEST_PATH);
  if (!manifest || manifest.schemaVersion !== '1.0.0' || !Array.isArray(manifest.assets)) {
    throw new Error('Missing or invalid public/assets/art/manifest.json.');
  }

  const gameTypes = await readFile(path.join(ROOT, 'src/types/game.ts'), 'utf8');
  const idSummary = validateSceneTargetIds(manifest, gameTypes);
  console.log('Validated ' + idSummary.sceneTargetCount + ' scene target IDs against ' + idSummary.gameArtIdCount + ' game ArtIds.');

  const ids = new Set();
  const registeredFiles = new Set();
  for (const asset of manifest.assets) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(asset.id ?? '') || ids.has(asset.id)) {
      throw new Error('Missing, invalid or duplicate asset ID: ' + (asset.id ?? '(empty)'));
    }
    ids.add(asset.id);
    const expectedFile = '/assets/art/' + asset.id + '.svg';
    if (asset.file !== expectedFile || registeredFiles.has(asset.file)) {
      throw new Error('Unexpected or duplicate asset file for "' + asset.id + '".');
    }
    registeredFiles.add(asset.file);
    const diskPath = path.join(PUBLIC_ROOT, asset.id + '.svg');
    await assertNoSymlinkPath(PUBLIC_ROOT, diskPath, 'Registered SVG path');
    const diskStat = await lstat(diskPath);
    if (!diskStat.isFile()) throw new Error('Registered asset is not a regular file: ' + asset.id);
    const svg = await readFile(diskPath);
    assertSafeSvg(svg.toString('utf8'), asset.file);
    if (sha256(svg) !== asset.svgSha256) throw new Error('SVG hash mismatch for "' + asset.id + '".');

    const approvalValid = asset.approval === 'explicit-promotion' ||
      asset.approval === 'human-reviewed' ||
      (args.allowTestAssets && asset.approval === 'validation-test-only');
    if (
      !approvalValid ||
      typeof asset.description !== 'string' || !asset.description.trim() ||
      !/^[a-f0-9]{64}$/i.test(asset.sourceSha256 ?? '') ||
      !/^[a-f0-9]{64}$/i.test(asset.svgSha256 ?? '') ||
      !asset.vectorizer || !asset.vectorizerVersion || !asset.profile
    ) {
      throw new Error('Incomplete provenance, approval or description for "' + asset.id + '".');
    }
  }

  const files = await readdir(PUBLIC_ROOT, { withFileTypes: true });
  const unregistered = files.filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.svg'))
    .map((entry) => '/assets/art/' + entry.name)
    .filter((file) => !registeredFiles.has(file));
  if (unregistered.length) throw new Error('Unregistered SVG files: ' + unregistered.join(', '));
  console.log('Validated ' + manifest.assets.length + ' approved WET-PAINT art asset(s).');
}

main().catch((error) => {
  console.error('Asset validation: ' + error.message);
  process.exitCode = 1;
});
