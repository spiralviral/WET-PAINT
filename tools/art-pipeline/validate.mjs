#!/usr/bin/env node
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sha256, assertSafeSvg, readJson } from './asset-utils.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PUBLIC_ROOT = path.join(ROOT, 'public/assets/art');
const MANIFEST_PATH = path.join(PUBLIC_ROOT, 'manifest.json');

async function main() {
  const manifest = await readJson(MANIFEST_PATH);
  if (!manifest || manifest.schemaVersion !== '1.0.0' || !Array.isArray(manifest.assets)) {
    throw new Error('Missing or invalid public/assets/art/manifest.json.');
  }

  const ids = new Set();
  const registeredFiles = new Set();
  for (const asset of manifest.assets) {
    if (!asset.id || ids.has(asset.id)) throw new Error(`Missing or duplicate asset ID: ${asset.id ?? '(empty)'}`);
    ids.add(asset.id);
    if (typeof asset.file !== 'string' || !asset.file.startsWith('/assets/art/') || asset.file.includes('..')) {
      throw new Error(`Unsafe asset path for "${asset.id}".`);
    }
    if (registeredFiles.has(asset.file)) throw new Error(`Duplicate asset file: ${asset.file}`);
    registeredFiles.add(asset.file);

    const diskPath = path.join(ROOT, 'public', asset.file.replace(/^\//, ''));
    const svg = await readFile(diskPath);
    assertSafeSvg(svg.toString('utf8'), asset.file);
    if (sha256(svg) !== asset.svgSha256) throw new Error(`SVG hash mismatch for "${asset.id}".`);
    if (!asset.description || !asset.sourceSha256 || !asset.vectorizer || !asset.profile) {
      throw new Error(`Incomplete provenance or description for "${asset.id}".`);
    }
  }

  const files = await readdir(PUBLIC_ROOT, { withFileTypes: true });
  const unregistered = files
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.svg'))
    .map((entry) => `/assets/art/${entry.name}`)
    .filter((file) => !registeredFiles.has(file));
  if (unregistered.length) {
    throw new Error(`Unregistered SVG files: ${unregistered.join(', ')}`);
  }

  console.log(`Validated ${manifest.assets.length} approved WET-PAINT art asset(s).`);
}

main().catch((error) => {
  console.error(`Asset validation: ${error.message}`);
  process.exitCode = 1;
});
