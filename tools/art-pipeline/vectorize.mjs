#!/usr/bin/env node
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir, access, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertNoSymlinkPath, isWithin, sha256, assertSafeSvg, ensureSvgViewBox } from './asset-utils.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SOURCE_ROOT = path.join(ROOT, 'art-workbench/source');
const OUTPUT_ROOT = path.join(ROOT, 'art-workbench/generated');

const PROFILES = {
  illustration: { preset: 'poster', hierarchical: 'cutout', mode: 'spline', maxColors: 20, simplify: 1.5, filterSpeckle: 2, optimize: 2 },
  noir: { preset: 'poster', hierarchical: 'cutout', mode: 'polygon', palette: ['#000000', '#FFFFFF', '#E01616'], simplify: 1.25, filterSpeckle: 2, optimize: 2 },
  lineart: { preset: 'bw', clustering: 'bw', mode: 'lineart', adaptive: true, simplify: 1.25, filterSpeckle: 1, optimize: 2 },
};

function help() {
  console.log('WET-PAINT local raster-to-SVG pipeline\n\n' +
    'Usage: npm run art:vectorize -- --input art-workbench/source/scene.png [options]\n\n' +
    'Options:\n  --input PATH          Source image inside art-workbench/source/\n' +
    '  --output PATH         Optional SVG destination inside art-workbench/generated/\n' +
    '  --profile NAME        illustration (default), noir, or lineart\n' +
    '  --max-colors NUMBER   Override the colour limit\n  --simplify NUMBER     Curve simplification tolerance in pixels\n' +
    '  --palette HEX,...     Override palette\n  --force               Replace existing candidate and sidecar\n  --help                Show this help\n');
}

function parseArgs(args) {
  const result = {};
  const booleanFlags = new Set(['force', 'help']);
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index];
    if (!token.startsWith('--')) throw new Error('Unexpected argument: ' + token);
    const key = token.slice(2);
    if (booleanFlags.has(key)) { result[key] = true; continue; }
    if (!['input', 'output', 'profile', 'max-colors', 'simplify', 'palette'].includes(key)) {
      throw new Error('Unknown option: --' + key);
    }
    const value = args[index + 1];
    if (!value || value.startsWith('--')) throw new Error('Missing value for --' + key);
    result[key] = value;
    index += 1;
  }
  return result;
}

function parsePalette(value) {
  const colors = value.split(',').map((color) => color.trim());
  if (colors.length < 2 || colors.some((color) => !/^#[0-9a-f]{6}$/i.test(color))) {
    throw new Error('Palette must contain at least two comma-separated #RRGGBB colours.');
  }
  return colors.map((color) => color.toUpperCase());
}

function applyOverrides(options, args) {
  if (args['max-colors'] !== undefined) {
    const value = Number(args['max-colors']);
    if (!Number.isInteger(value) || value < 2 || value > 128) throw new Error('--max-colors must be an integer between 2 and 128.');
    options.maxColors = value;
  }
  if (args.simplify !== undefined) {
    const value = Number(args.simplify);
    if (!Number.isFinite(value) || value < 0 || value > 12) throw new Error('--simplify must be between 0 and 12 pixels.');
    options.simplify = value;
  }
  if (args.palette !== undefined) options.palette = parsePalette(args.palette);
  return options;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) return help();
  if (!args.input) throw new Error('--input is required.');
  const profile = args.profile ?? 'illustration';
  if (!Object.hasOwn(PROFILES, profile)) {
    throw new Error('Unknown profile "' + profile + '". Choose: ' + Object.keys(PROFILES).join(', ') + '.');
  }

  const inputPath = path.resolve(ROOT, args.input);
  if (!isWithin(SOURCE_ROOT, inputPath)) throw new Error('Input must be inside art-workbench/source/.');
  await assertNoSymlinkPath(SOURCE_ROOT, inputPath, 'Source path');
  const extension = path.extname(inputPath).toLowerCase();
  if (!['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp'].includes(extension)) {
    throw new Error('Supported source formats: PNG, JPG, GIF, BMP and WebP.');
  }
  await access(inputPath);
  if (!(await lstat(inputPath)).isFile()) throw new Error('Source input must be a regular file.');

  const stem = path.basename(inputPath, extension).replace(/[^a-zA-Z0-9_-]+/g, '-');
  const outputPath = args.output ? path.resolve(ROOT, args.output) : path.join(OUTPUT_ROOT, stem + '.' + profile + '.svg');
  if (!isWithin(OUTPUT_ROOT, outputPath) || path.extname(outputPath).toLowerCase() !== '.svg') {
    throw new Error('Output must be an .svg file inside art-workbench/generated/.');
  }
  const metadataPath = outputPath + '.meta.json';
  await mkdir(path.dirname(outputPath), { recursive: true });
  await assertNoSymlinkPath(OUTPUT_ROOT, outputPath, 'Candidate output path');
  await assertNoSymlinkPath(OUTPUT_ROOT, metadataPath, 'Candidate metadata path');
  if (!args.force) {
    for (const filePath of [outputPath, metadataPath]) {
      try {
        await access(filePath);
        throw new Error('Refusing to overwrite ' + path.relative(ROOT, filePath) + '. Use --force explicitly.');
      } catch (error) { if (error?.code !== 'ENOENT') throw error; }
    }
  }

  const require = createRequire(import.meta.url);
  let vtracer;
  try { vtracer = require('@visioncortex/vtracer'); }
  catch { throw new Error('VTracer is not installed. Run: npm install --prefix tools/art-pipeline'); }

  const options = applyOverrides({ ...PROFILES[profile] }, args);
  const sourceBuffer = await readFile(inputPath);
  if (!sourceBuffer.length) throw new Error('Source image is empty.');
  const rawSvg = vtracer.convertBuffer(sourceBuffer, options);
  const svg = ensureSvgViewBox(rawSvg, 'VTracer output');
  assertSafeSvg(svg, 'VTracer output');
  const svgBuffer = Buffer.from(svg, 'utf8');
  const packageJson = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'));
  const metadata = {
    schemaVersion: '1.0.0',
    vectorizer: '@visioncortex/vtracer',
    vectorizerVersion: packageJson.dependencies['@visioncortex/vtracer'],
    profile,
    source: path.relative(ROOT, inputPath).split(path.sep).join('/'),
    sourceSha256: sha256(sourceBuffer),
    output: path.relative(ROOT, outputPath).split(path.sep).join('/'),
    outputSha256: sha256(svgBuffer),
    options,
  };

  await writeFile(outputPath, svgBuffer, { flag: args.force ? 'w' : 'wx' });
  await writeFile(metadataPath, JSON.stringify(metadata, null, 2) + '\n', { flag: args.force ? 'w' : 'wx' });
  console.log('Created ' + path.relative(ROOT, outputPath));
  console.log('Source SHA-256: ' + metadata.sourceSha256);
  console.log('SVG SHA-256:    ' + metadata.outputSha256);
  console.log('Candidate only: inspect it before promotion into the game.');
}

main().catch((error) => {
  console.error('Art pipeline: ' + error.message);
  process.exitCode = 1;
});
