import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const components = path.join(root, 'src/components');
const read = async (file) => readFile(path.join(components, file), 'utf8');
const write = async (file, content) => writeFile(path.join(components, file), content);
const assetImport = "import { createStudioAssetPackage, slugifyAssetName } from '../lib/assetPackage';";
const storageImport = "import { downloadDataUrl } from '../lib/storage';";
function replaceFunction(source, startMarker, replacement, label) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf('\n  };', start);
  if (start < 0 || end < 0) throw new Error(label + ' export function block not found.');
  return source.slice(0, start) + replacement + source.slice(end + 5);
}
function addAssetImports(source, label) {
  if (source.includes('createStudioAssetPackage')) return source;
  if (!source.includes(storageImport)) throw new Error(label + ' storage import anchor not found.');
  return source.replace(storageImport,
    "import { downloadDataUrl, downloadTextFile } from '../lib/storage';\n" + assetImport);
}

let pixel = await read('PixelCardStudio.tsx');
if (!pixel.includes('createStudioAssetPackage')) {
  pixel = addAssetImports(pixel, 'Pixel Card');
  pixel = replaceFunction(pixel, '  const handleExportPng = () => {', [
    '  const handleExportPng = () => {',
    '    const cc = cardCanvasRef.current;',
    '    if (!cc) return;',
    "    const fileName = slugifyAssetName(pixel.name) + '-card.png';",
    "    downloadDataUrl(fileName, cc.toDataURL('image/png'));",
    "    downloadTextFile(fileName.replace(/\\.png$/i, '.asset.json'), JSON.stringify(",
    "      createStudioAssetPackage({ kind: 'pixel-card', name: pixel.name, fileName, format: 'png', width: 540, height: 720 }),",
    "      null, 2",
    "    ), 'application/json');",
    '  };',
  ].join('\n'), 'Pixel Card');
  await write('PixelCardStudio.tsx', pixel);
}

let miniature = await read('MiniatureStudio.tsx');
if (!miniature.includes('createStudioAssetPackage')) {
  miniature = addAssetImports(miniature, 'Miniature');
  miniature = replaceFunction(miniature, '  const handleSnapshot = () => {', [
    '  const handleSnapshot = () => {',
    '    const r = rendererRef.current;',
    '    const s = sceneRef.current;',
    '    const c = cameraRef.current;',
    '    if (!r || !s || !c) return;',
    '    r.render(s, c);',
    "    const fileName = slugifyAssetName(mini.name) + '-mini.png';",
    "    downloadDataUrl(fileName, r.domElement.toDataURL('image/png'));",
    "    downloadTextFile(fileName.replace(/\\.png$/i, '.asset.json'), JSON.stringify(",
    "      createStudioAssetPackage({ kind: 'miniature-preview', name: mini.name, fileName, format: 'png',",
    "        width: r.domElement.width, height: r.domElement.height,",
    "        extra: { exportCapability: 'png-snapshot-only', meshExport: false } }),",
    "      null, 2",
    "    ), 'application/json');",
    '  };',
  ].join('\n'), 'Miniature');
  await write('MiniatureStudio.tsx', miniature);
}

try {
  const controlsPath = path.join(components, 'MiniatureStudioControls.tsx');
  let controls = await readFile(controlsPath, 'utf8');
  controls = controls.replace(/Export PNG(?! Snapshot)/g, 'Export PNG Snapshot');
  if (!controls.includes('PNG snapshot only')) {
    controls = controls.replace('Miniature Preview', 'Miniature Preview · PNG snapshot only (no GLB/GLTF export)');
  }
  await writeFile(controlsPath, controls);
} catch (error) {
  if (error?.code !== 'ENOENT') throw error;
}

let character = await read('CharacterStudio.tsx');
if (!character.includes('createStudioAssetPackage')) {
  if (!character.includes("import { downloadTextFile, makeId } from '../lib/storage';")) {
    throw new Error('Character Studio storage import anchor not found.');
  }
  character = character.replace(
    "import { downloadTextFile, makeId } from '../lib/storage';",
    "import { downloadTextFile, makeId } from '../lib/storage';\n" + assetImport
  );
  const handler = [
    '  const handleExportCharacter = () => {',
    '    if (!active) return;',
    "    const fileName = slugifyAssetName(active.name) + '.character.json';",
    "    downloadTextFile(fileName, JSON.stringify(active, null, 2), 'application/json');",
    "    downloadTextFile(fileName.replace(/\\.json$/i, '.asset.json'), JSON.stringify(",
    "      createStudioAssetPackage({ kind: 'character-record', name: active.name, fileName, format: 'json',",
    "        extra: { characterId: active.id, dataScope: 'studio-authoring-record' } }),",
    "      null, 2",
    "    ), 'application/json');",
    '  };',
    '',
  ].join('\n');
  const statAnchor = '  const handleStatChange = (attr: string, value: number) => {';
  if (!character.includes(statAnchor)) throw new Error('Character export handler insertion point missing.');
  character = character.replace(statAnchor, handler + statAnchor);
  const buttonStart = character.indexOf('          <button\n            onClick={() =>\n              downloadTextFile(');
  const buttonEnd = character.indexOf('\n            }\n            className=', buttonStart);
  if (buttonStart < 0 || buttonEnd < 0) throw new Error('Character JSON export button block not found.');
  character = character.slice(0, buttonStart) +
    '          <button\n            onClick={handleExportCharacter}' +
    character.slice(buttonEnd + '\n            }'.length);
  await write('CharacterStudio.tsx', character);
}

const exportPanelPath = path.join(components, 'GamePackExportPanel.tsx');
let gamePack = await readFile(exportPanelPath, 'utf8');
if (!gamePack.includes('source-sync-report.json')) {
  if (!gamePack.includes("import { downloadTextFile } from '../lib/storage';")) {
    throw new Error('Game Pack export panel storage import anchor not found.');
  }
  gamePack = gamePack.replace(
    "import { downloadTextFile } from '../lib/storage';",
    "import { downloadTextFile } from '../lib/storage';\nimport { CURRENT_SOURCE } from '../data/currentSource';"
  );
  const marker = "downloadTextFile('chatgpt-authoring-prompt.md'";
  const markerAt = gamePack.indexOf(marker);
  const buttonStart = gamePack.lastIndexOf('              <button', markerAt);
  if (markerAt < 0 || buttonStart < 0) throw new Error('Game Pack source export insertion point not found.');
  const sourceButtons = [
    '              <button',
    "                onClick={() => onDownloadAsset('/canon/source-sync-report.json', 'source-sync-report.json', 'application/json')}",
    '                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"',
    '              >',
    '                <span>Source sync report · {CURRENT_SOURCE.sourceCommitSha.slice(0, 8)}</span>',
    '                <Download className="w-3.5 h-3.5" />',
    '              </button>',
    '              <button',
    "                onClick={() => onDownloadAsset('/canon/source-hashes.json', 'source-hashes.json', 'application/json')}",
    '                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"',
    '              >',
    '                <span>Source manifest · {CURRENT_SOURCE.sourceManifestSha256.slice(0, 12)}</span>',
    '                <Download className="w-3.5 h-3.5" />',
    '              </button>',
  ].join('\n') + '\n';
  gamePack = gamePack.slice(0, buttonStart) + sourceButtons + gamePack.slice(buttonStart);
  await write('GamePackExportPanel.tsx', gamePack);
}

const assetPackage = `import { CURRENT_SOURCE } from '../data/currentSource';

export function slugifyAssetName(value: string): string {
  return String(value ?? '').normalize('NFKD').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'untitled-asset';
}
export function makeCandidateAssetId(kind: string, name: string): string {
  return 'candidate-' + slugifyAssetName(kind) + '-' + slugifyAssetName(name);
}
export function createAssetPackageMetadata(input: {
  kind: string; name: string; fileName: string; format: string;
  width?: number | null; height?: number | null; targetSceneId?: string | null; storyArtId?: string | null;
  sourceCommitSha: string; sourceManifestSha256: string; extra?: Record<string, unknown>;
}) {
  if (!/^[a-f0-9]{40}$/.test(input.sourceCommitSha)) throw new Error('Invalid source commit provenance.');
  if (!/^[a-f0-9]{64}$/.test(input.sourceManifestSha256)) throw new Error('Invalid source manifest provenance.');
  return {
    schemaVersion: 'wet-paint.asset-candidate/v1',
    assetId: makeCandidateAssetId(input.kind, input.name),
    assetStatus: 'candidate' as const,
    kind: input.kind, title: input.name,
    output: { fileName: input.fileName, format: input.format, width: input.width ?? null, height: input.height ?? null },
    targetSceneId: input.targetSceneId ?? null,
    storyArtId: input.storyArtId ?? null,
    provenance: { repository: CURRENT_SOURCE.repo, sourceCommitSha: input.sourceCommitSha,
      sourceManifestSha256: input.sourceManifestSha256, sourceManifestPath: CURRENT_SOURCE.sourceManifestPath },
    ...(input.extra ?? {}),
  };
}
export function createStudioAssetPackage(input: {
  kind: string; name: string; fileName: string; format: string;
  width?: number | null; height?: number | null; targetSceneId?: string | null; storyArtId?: string | null;
  extra?: Record<string, unknown>;
}) {
  return createAssetPackageMetadata({ ...input,
    sourceCommitSha: CURRENT_SOURCE.sourceCommitSha,
    sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,
  });
}
`;
await writeFile(path.join(root, 'src/lib/assetPackage.ts'), assetPackage);
console.log('Adapted Pixel Card, Miniature PNG-only, Character and Game Pack exports.');
