import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const components = path.join(root, 'src/components');
const read = async (file) => readFile(path.join(components, file), 'utf8');
const write = async (file, text) => writeFile(path.join(components, file), text);

let pixel = await read('PixelCardStudio.tsx');
if (!pixel.includes('createStudioAssetPackage')) {
  pixel = pixel.replace("import { downloadDataUrl } from '../lib/storage';",
    "import { downloadDataUrl, downloadTextFile } from '../lib/storage';\\nimport { createStudioAssetPackage, slugifyAssetName } from '../lib/assetPackage';");
  const old = `  const handleExportPng = () => {
    const cc = cardCanvasRef.current;
    if (!cc) return;
    downloadDataUrl(
      \`${pixel.name.toLowerCase().replace(/\\s+/g, '-')}-card.png\`,
      cc.toDataURL('image/png')
    );
  };`;
  const replacement = `  const handleExportPng = () => {
    const cc = cardCanvasRef.current;
    if (!cc) return;
    const fileName = slugifyAssetName(pixel.name) + '-card.png';
    downloadDataUrl(fileName, cc.toDataURL('image/png'));
    downloadTextFile(fileName.replace(/\\.png$/i, '.asset.json'), JSON.stringify(
      createStudioAssetPackage({ kind: 'pixel-card', name: pixel.name, fileName, format: 'png', width: 540, height: 720 }),
      null, 2
    ), 'application/json');
  };`;
  if (!pixel.includes(old)) throw new Error('Pixel Card PNG export anchor not found.');
  pixel = pixel.replace(old, replacement);
  await write('PixelCardStudio.tsx', pixel);
}

let miniature = await read('MiniatureStudio.tsx');
if (!miniature.includes('createStudioAssetPackage')) {
  miniature = miniature.replace("import { downloadDataUrl } from '../lib/storage';",
    "import { downloadDataUrl, downloadTextFile } from '../lib/storage';\\nimport { createStudioAssetPackage, slugifyAssetName } from '../lib/assetPackage';");
  const old = `    downloadDataUrl(
      \`${mini.name.toLowerCase().replace(/\\s+/g, '-')}-mini.png\`,
      r.domElement.toDataURL('image/png')
    );`;
  const replacement = `    const fileName = slugifyAssetName(mini.name) + '-mini.png';
    downloadDataUrl(fileName, r.domElement.toDataURL('image/png'));
    downloadTextFile(fileName.replace(/\\.png$/i, '.asset.json'), JSON.stringify(
      createStudioAssetPackage({ kind: 'miniature-preview', name: mini.name, fileName, format: 'png',
        width: r.domElement.width, height: r.domElement.height,
        extra: { exportCapability: 'png-snapshot-only', meshExport: false } }),
      null, 2
    ), 'application/json');`;
  if (!miniature.includes(old)) throw new Error('Miniature PNG snapshot anchor not found.');
  miniature = miniature.replace(old, replacement);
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
  character = character.replace("import { downloadTextFile, makeId } from '../lib/storage';",
    "import { downloadTextFile, makeId } from '../lib/storage';\\nimport { createStudioAssetPackage, slugifyAssetName } from '../lib/assetPackage';");
  const generateAt = character.indexOf('  const handleGenerateParty =');
  const returnAt = character.indexOf('  return (', generateAt);
  if (generateAt < 0 || returnAt < 0) throw new Error('Character Studio export handler insertion point missing.');
  character = character.slice(0, returnAt) + `  const handleExportCharacter = () => {
    const fileName = slugifyAssetName(active.name) + '.character.json';
    downloadTextFile(fileName, JSON.stringify(active, null, 2), 'application/json');
    downloadTextFile(fileName.replace(/\\.json$/i, '.asset.json'), JSON.stringify(
      createStudioAssetPackage({ kind: 'character-record', name: active.name, fileName, format: 'json',
        extra: { characterId: active.id, dataScope: 'studio-authoring-record' } }),
      null, 2
    ), 'application/json');
  };

` + character.slice(returnAt);
  const old = `            onClick={() =>
              downloadTextFile(
                \`${active.name.toLowerCase().replace(/\\s+/g, '-')}.json\`,
                JSON.stringify(active, null, 2)
              )
            }`;
  if (!character.includes(old)) throw new Error('Character JSON button anchor not found.');
  character = character.replace(old, '            onClick={handleExportCharacter}');
  await write('CharacterStudio.tsx', character);
}

const gamePackFiles = ['GamePackExportPanel.tsx', 'GamePackHub.tsx'];
let foundGamePackExport = false;
for (const file of gamePackFiles) {
  try {
    let gamePack = await read(file);
    if (!gamePack.includes('source-sync-report.json')) {
      gamePack = gamePack.replace("import { downloadTextFile } from '../lib/storage';",
        "import { downloadTextFile } from '../lib/storage';\\nimport { CURRENT_SOURCE } from '../data/currentSource';");
      const marker = "downloadTextFile('chatgpt-authoring-prompt.md'";
      const at = gamePack.indexOf(marker);
      if (at < 0) throw new Error('Game Pack authoring-prompt export marker missing in ' + file);
      const buttonStart = gamePack.lastIndexOf('              <button', at);
      if (buttonStart < 0) throw new Error('Could not locate Game Pack export insertion point in ' + file);
      const downloadFn = file === 'GamePackExportPanel.tsx' ? 'onDownloadAsset' : 'downloadAssetFile';
      const sourceButtons = `              <button
                onClick={() => ${downloadFn}('/canon/source-sync-report.json', 'source-sync-report.json', 'application/json')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"
              >
                <span>Source sync report · {CURRENT_SOURCE.sourceCommitSha.slice(0, 8)}</span>
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => ${downloadFn}('/canon/source-hashes.json', 'source-hashes.json', 'application/json')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"
              >
                <span>Source manifest · {CURRENT_SOURCE.sourceManifestSha256.slice(0, 12)}</span>
                <Download className="w-3.5 h-3.5" />
              </button>
`;
      gamePack = gamePack.slice(0, buttonStart) + sourceButtons + gamePack.slice(buttonStart);
      await write(file, gamePack);
    }
    foundGamePackExport = true;
    if (file === 'GamePackExportPanel.tsx') break;
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
}
if (!foundGamePackExport) throw new Error('Game Pack export panel not found.');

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
  width?: number | null; height?: number | null; targetSceneId?: string | null;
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
    provenance: { repository: CURRENT_SOURCE.repo, sourceCommitSha: input.sourceCommitSha,
      sourceManifestSha256: input.sourceManifestSha256, sourceManifestPath: CURRENT_SOURCE.sourceManifestPath },
    ...(input.extra ?? {}),
  };
}
export function createStudioAssetPackage(input: {
  kind: string; name: string; fileName: string; format: string;
  width?: number | null; height?: number | null; targetSceneId?: string | null;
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
