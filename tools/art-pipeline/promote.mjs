#!/usr/bin/env node
import { readFile, writeFile, mkdir, copyFile, access, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isWithin, sha256, assertSafeSvg, readJson } from './asset-utils.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SOURCE_ROOT = path.join(ROOT, 'art-workbench/source');
const GENERATED_ROOT = path.join(ROOT, 'art-workbench/generated');
const PUBLIC_ROOT = path.join(ROOT, 'public/assets/art');
const MANIFEST_PATH = path.join(PUBLIC_ROOT, 'manifest.json');

function parseArgs(args) {
  const result = {};
  for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    if (key === '--force') {
      result.force = true;
      continue;
    }
    if (!['--input', '--id', '--description'].includes(key)) {
      throw new Error(`Unknown option: ${key}`);
    }
    const value = args[index + 1];
    if (!value || value.startsWith('--')) throw new Error(`Missing value for ${key}`);
    result[key.slice(2)] = value;
    index += 1;
  }
  return result;
}

function help() {
  console.log(`Promote a reviewed SVG candidate into the shipped game assets.

Usage:
  npm run art:promote -- --input art-workbench/generated/scene.illustration.svg --id saltline-underdrains --description "Saltline underdrains environment"

Options:
  --input PATH        Candidate SVG with its .meta.json sidecar
  --id SLUG           Stable lowercase asset ID
  --description TEXT  Accessible description / asset purpose
  --force             Replace an existing asset ID explicitly
`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (process.argv.includes('--help')) return help();
  if (!args.input || !args.id || !args.description) {
    throw new Error('--input, --id and --description are required.');
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(args.id)) {
    throw new Error('--id must be a lowercase kebab-case slug.');
  }

  const candidatePath = path.resolve(ROOT, args.input);
  if (!isWithin(GENERATED_ROOT, candidatePath) || path.extname(candidatePath).toLowerCase() !== '.svg') {
    throw new Error('Input must be an SVG candidate inside art-workbench/generated/.');
  }
  const metadataPath = `${candidatePath}.meta.json`;
  const [svgBuffer, metadata] = await Promise.all([
    readFile(candidatePath),
    readJson(metadataPath),
  ]);
  if (!metadata || metadata.schemaVersion !== '1.0.0') {
    throw new Error('Candidate is missing valid conversion metadata.');
  }
  assertSafeSvg(svgBuffer.toString('utf8'), 'Candidate SVG');
  if (sha256(svgBuffer) !== metadata.outputSha256) {
    throw new Error('Candidate SVG hash does not match its metadata; regenerate or restore the original candidate.');
  }

  const sourcePath = path.resolve(ROOT, metadata.source);
  if (!isWithin(SOURCE_ROOT, sourcePath)) throw new Error('Candidate provenance points outside art-workbench/source/.');
  const sourceBuffer = await readFile(sourcePath);
  if (sha256(sourceBuffer) !== metadata.sourceSha256) {
    throw new Error('Original source image hash does not match candidate provenance.');
  }

  await mkdir(PUBLIC_ROOT, { recursive: true });
  const outputPath = path.join(PUBLIC_ROOT, `${args.id}.svg`);
  const manifest = await readJson(MANIFEST_PATH, {
    schemaVersion: '1.0.0',
    repository: 'spiralviral/WET-PAINT',
    assets: [],
  });
  if (!Array.isArray(manifest.assets)) throw new Error('Asset manifest has no assets array.');
  const existingIndex = manifest.assets.findIndex((asset) => asset.id === args.id);
  if (existingIndex >= 0 && !args.force) {
    throw new Error(`Asset ID "${args.id}" already exists. Use --force only when intentionally replacing it.`);
  }
  if (existingIndex < 0) {
    try {
      await access(outputPath);
      throw new Error(`File already exists at public/assets/art/${args.id}.svg but is not registered in the manifest.`);
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
    }
  }

  const publicRelative = `/assets/art/${args.id}.svg`;
  const assetRecord = {
    id: args.id,
    file: publicRelative,
    description: args.description,
    source: metadata.source,
    sourceSha256: metadata.sourceSha256,
    vectorizer: metadata.vectorizer,
    vectorizerVersion: metadata.vectorizerVersion,
    profile: metadata.profile,
    options: metadata.options,
    svgSha256: metadata.outputSha256,
    approval: 'human-reviewed',
  };

  if (args.force) await writeFile(outputPath, svgBuffer);
  else await copyFile(candidatePath, outputPath);
  if (existingIndex >= 0) manifest.assets[existingIndex] = assetRecord;
  else manifest.assets.push(assetRecord);
  manifest.assets.sort((left, right) => left.id.localeCompare(right.id));
  const temporaryManifest = `${MANIFEST_PATH}.tmp`;
  await writeFile(temporaryManifest, `${JSON.stringify(manifest, null, 2)}\n`);
  await rename(temporaryManifest, MANIFEST_PATH);

  console.log(`Promoted ${args.id} to ${publicRelative}`);
  console.log('The asset is now available to the game; update the relevant scene renderer separately.');
}

main().catch((error) => {
  console.error(`Asset promotion: ${error.message}`);
  process.exitCode = 1;
});
