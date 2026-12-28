#!/usr/bin/env node
import { readFile, writeFile, mkdir, copyFile, access, rename, rm, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertNoSymlinkPath, isWithin, sha256, assertSafeSvg, readJson } from './asset-utils.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SOURCE_ROOT = path.join(ROOT, 'art-workbench/source');
const GENERATED_ROOT = path.join(ROOT, 'art-workbench/generated');
const PUBLIC_ROOT = path.join(ROOT, 'public/assets/art');
const MANIFEST_PATH = path.join(PUBLIC_ROOT, 'manifest.json');

function parseArgs(args) {
  const result = {};
  for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    if (key === '--force' || key === '--test-only' || key === '--help') {
      result[key.slice(2)] = true;
      continue;
    }
    if (!['--input', '--id', '--description'].includes(key)) throw new Error('Unknown option: ' + key);
    const value = args[index + 1];
    if (!value || value.startsWith('--')) throw new Error('Missing value for ' + key);
    result[key.slice(2)] = value;
    index += 1;
  }
  return result;
}

function help() {
  console.log('Promote a reviewed SVG candidate into the game asset registry.\n\n' +
    'Usage:\n  npm run art:promote -- --input art-workbench/generated/scene.illustration.svg --id saltline-underdrains --description "Saltline underdrains environment"\n\n' +
    'Options:\n  --input PATH        Candidate SVG with its .meta.json sidecar\n  --id SLUG           Stable lowercase asset ID\n' +
    '  --description TEXT  Accessible description / asset purpose\n  --force             Replace an existing asset ID explicitly\n' +
    '  --test-only         Temporary CI validation entry; never an approved runtime asset\n  --help              Show this help\n');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) return help();
  if (!args.input || !args.id || !args.description) {
    throw new Error('--input, --id and --description are required.');
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(args.id)) throw new Error('--id must be a lowercase kebab-case slug.');
  if (args['test-only'] && !args.id.startsWith('test-')) {
    throw new Error('--test-only requires an asset ID beginning with test-.');
  }

  const candidatePath = path.resolve(ROOT, args.input);
  if (!isWithin(GENERATED_ROOT, candidatePath) || path.extname(candidatePath).toLowerCase() !== '.svg') {
    throw new Error('Input must be an SVG candidate inside art-workbench/generated/.');
  }
  await assertNoSymlinkPath(GENERATED_ROOT, candidatePath, 'Candidate path');
  const metadataPath = candidatePath + '.meta.json';
  await assertNoSymlinkPath(GENERATED_ROOT, metadataPath, 'Candidate metadata path');
  const [svgBuffer, metadata] = await Promise.all([readFile(candidatePath), readJson(metadataPath)]);
  if (!metadata || metadata.schemaVersion !== '1.0.0') throw new Error('Candidate is missing valid conversion metadata.');
  assertSafeSvg(svgBuffer.toString('utf8'), 'Candidate SVG');
  if (sha256(svgBuffer) !== metadata.outputSha256) throw new Error('Candidate SVG hash does not match its metadata.');

  const sourcePath = path.resolve(ROOT, metadata.source ?? '');
  if (!isWithin(SOURCE_ROOT, sourcePath)) throw new Error('Candidate provenance points outside art-workbench/source/.');
  await assertNoSymlinkPath(SOURCE_ROOT, sourcePath, 'Source provenance path');
  const sourceBuffer = await readFile(sourcePath);
  if (sha256(sourceBuffer) !== metadata.sourceSha256) throw new Error('Original source image hash does not match candidate provenance.');

  await mkdir(PUBLIC_ROOT, { recursive: true });
  await assertNoSymlinkPath(PUBLIC_ROOT, MANIFEST_PATH, 'Asset manifest path');
  const outputPath = path.join(PUBLIC_ROOT, args.id + '.svg');
  await assertNoSymlinkPath(PUBLIC_ROOT, outputPath, 'Promoted asset path');
  const manifest = await readJson(MANIFEST_PATH, { schemaVersion: '1.0.0', repository: 'spiralviral/WET-PAINT', assets: [] });
  if (manifest.schemaVersion !== '1.0.0' || !Array.isArray(manifest.assets)) throw new Error('Asset manifest is invalid.');
  const existingIndex = manifest.assets.findIndex((asset) => asset.id === args.id);
  if (existingIndex >= 0 && !args.force) throw new Error('Asset ID "' + args.id + '" already exists. Use --force only when intentionally replacing it.');

  let previousSvg = null;
  if (existingIndex >= 0) previousSvg = await readFile(outputPath);
  else {
    try {
      await access(outputPath);
      throw new Error('Asset file already exists but is not registered in the manifest.');
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
    }
  }

  const assetRecord = {
    id: args.id,
    file: '/assets/art/' + args.id + '.svg',
    description: args.description,
    source: metadata.source,
    sourceSha256: metadata.sourceSha256,
    vectorizer: metadata.vectorizer,
    vectorizerVersion: metadata.vectorizerVersion,
    profile: metadata.profile,
    options: metadata.options,
    svgSha256: metadata.outputSha256,
    approval: args['test-only'] ? 'validation-test-only' : 'explicit-promotion',
  };

  const temporaryAsset = outputPath + '.tmp';
  const temporaryManifest = MANIFEST_PATH + '.tmp';
  await assertNoSymlinkPath(PUBLIC_ROOT, temporaryAsset, 'Temporary asset path');
  await assertNoSymlinkPath(PUBLIC_ROOT, temporaryManifest, 'Temporary manifest path');
  try {
    await copyFile(candidatePath, temporaryAsset);
    await rename(temporaryAsset, outputPath);
    if (existingIndex >= 0) manifest.assets[existingIndex] = assetRecord;
    else manifest.assets.push(assetRecord);
    manifest.assets.sort((left, right) => left.id.localeCompare(right.id));
    await writeFile(temporaryManifest, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
    await rename(temporaryManifest, MANIFEST_PATH);
  } catch (error) {
    await rm(temporaryAsset, { force: true });
    await rm(temporaryManifest, { force: true });
    if (previousSvg) {
      const restorePath = outputPath + '.restore.tmp';
      await writeFile(restorePath, previousSvg, { flag: 'w' });
      await rename(restorePath, outputPath);
    } else {
      await rm(outputPath, { force: true });
    }
    throw error;
  }

  const outputStat = await lstat(outputPath);
  if (!outputStat.isFile()) throw new Error('Promoted output is not a regular file.');
  console.log('Promoted ' + args.id + ' to /assets/art/' + args.id + '.svg');
  console.log('Approval state: ' + assetRecord.approval);
  console.log('Scene-renderer mapping remains a separate explicit change.');
}

main().catch((error) => {
  console.error('Asset promotion: ' + error.message);
  process.exitCode = 1;
});
