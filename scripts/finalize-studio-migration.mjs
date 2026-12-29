import { copyFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const canon = path.join(root, 'public/canon');
const historical = path.join(canon, 'historical/phase0-2026-12-28');
const commit = 'f753b066f6d502480db6d16ee3e544b8461c1127';
const commitDate = '2026-12-28T23:48:17Z';
const commitMessage = 'canon: establish Milo Okafor and Veyra Quay as active story';
const sourceBranch = 'work/okafor-scene-art-studio-v2';

async function exists(file) { try { await readFile(file); return true; } catch { return false; } }
async function moveHistorical(file, name = path.basename(file)) {
  const from = path.join(canon, file);
  if (!(await exists(from))) return;
  const to = path.join(historical, name);
  await mkdir(path.dirname(to), { recursive: true });
  await rename(from, to);
  if (to.endsWith('.md')) {
    const old = await readFile(to, 'utf8');
    const banner = '> HISTORICAL RECORD — DO NOT USE AS CURRENT AUTHORITY. Superseded Phase 0 production reference material only.\n\n---\n\n';
    await writeFile(to, banner + old);
  }
}
async function text(file) { return readFile(path.join(root, file), 'utf8'); }
async function put(file, content) {
  const target = path.join(root, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content);
}
async function edit(file, fn) { await put(file, fn(await text(file))); }

await mkdir(historical, { recursive: true });
await moveHistorical('PHASE0_ASSET_MANIFEST.md');
await moveHistorical('PHASE0_INTEGRATION_CONTRACT.md');

const gameSource = path.resolve('game-source');
const currentBible = path.join(gameSource, 'public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md');
await copyFile(currentBible, path.join(canon, 'Wet_Paint_story_bible_3e81b42c.md'));
await copyFile(path.join(gameSource, 'docs/WORLD_CANON.md'), path.join(canon, 'WORLD_CANON.md'));

const oldStoryPath = path.join(gameSource, 'public/assets/aistudio/historical/Wet_Paint_story_bible_v3-milo-dsouza-kajal-bunder.md');
const oldStoryText = await readFile(oldStoryPath, 'utf8');
await put('public/canon/historical/Wet_Paint_story_bible_v3-milo-dsouza-kajal-bunder.md',
  '> HISTORICAL — SUPERSEDED STORY. Do not treat as current canon. Current canon is Milo Okafor, 19 Orison Quay, Veyra Quay.\n\n---\n\n' + oldStoryText);

await put('public/canon/historical/README.md', [
  '# Historical canon material',
  '',
  'HISTORICAL RECORD — DO NOT USE AS CURRENT AUTHORITY.',
  '',
  'The prior Milo D’Souza / 19 Tank Bunder / Kajal Bunder story is retained only as a historical record under this folder. It is not part of the active story bible, canon snapshot, playable-story bundle, Studio prompts or runtime assets.',
  '',
  'The active narrative authority is Story Bible Version 3.3: Milo Okafor, 19 Orison Quay, Veyra Quay. The active World Canon is public/canon/WORLD_CANON.md, copied from the same pinned WET-PAINT source commit.',
  '',
  'Phase 0 asset and integration documents are retained as historical production records and are not current asset approvals.',
].join('\n') + '\n');


await edit('package.json', (raw) => {
  const pkg = JSON.parse(raw);
  pkg.name = 'wet-paint-studio';
  pkg.version = '1.2.0';
  pkg.scripts.test = 'tsx tests/phase1-verify.ts && tsx tests/source-provenance-verify.ts';
  return JSON.stringify(pkg, null, 2) + '\n';
});
await edit('bun.lock', (raw) => raw.replace('"name": "react-example"', '"name": "wet-paint-studio"'));
await put('.env.example', '# Wet Paint Studio is local-first. No environment variables, API keys, OAuth credentials, or remote model services are required.\n');
await put('metadata.json', JSON.stringify({
  name: 'Wet Paint Studio',
  description: 'Local-first canon and Game Pack workbench with structured Scene Art vector editing and production asset export for WET-PAINT.',
  requestFramePermissions: [],
  majorCapabilities: ['LOCAL_FIRST_STUDIO', 'CANON_BROWSER', 'GAME_PACK_EXCHANGE', 'SCENE_ART_STUDIO', 'LOCAL_MAP_EDITOR', 'THREE_JS_MINIATURES'],
}, null, 2) + '\n');

await edit('src/types/studioCanon.ts', (raw) => raw
  .replace(/export const PINNED_SOURCE_BRANCH = .*;/, "export const PINNED_SOURCE_BRANCH = '" + sourceBranch + "' as const;")
  .replace(/export const PINNED_COMMIT_SHA = .*;/, "export const PINNED_COMMIT_SHA = '" + commit + "' as const;")
  .replace(/export const PINNED_COMMIT_DATE = .*;/, "export const PINNED_COMMIT_DATE = '" + commitDate + "' as const;")
  .replace(/export const PINNED_COMMIT_MESSAGE = .*;/, "export const PINNED_COMMIT_MESSAGE = '" + commitMessage + "' as const;")
  .replace(/export const PINNED_GAME_VERSION = .*;/, 'export const PINNED_GAME_VERSION = 2 as const;'));

await put('src/data/canonSnapshot.ts', [
  "import snapshot from '../../public/canon/canon-snapshot.json' with { type: 'json' };",
  "import sourceHashesManifest from '../../public/canon/source-hashes.json' with { type: 'json' };",
  "import { PINNED_COMMIT_SHA, type GamePackCanon, type SourceFileHash } from '../types/studioCanon';",
  '',
  'export const PINNED_SOURCE_MANIFEST = sourceHashesManifest;',
  'export const PINNED_SOURCE_FILES: SourceFileHash[] = sourceHashesManifest.files.map((file) => ({',
  '  path: file.path, sha256: file.sha256, byteLength: file.byteLength, domain: file.domain,',
  '}));',
  '',
  'export function getPinnedFileHash(filePath: string): string | undefined {',
  '  return PINNED_SOURCE_FILES.find((file) => file.path === filePath)?.sha256;',
  '}',
  '',
  'export function createPinnedCanonSnapshot(): GamePackCanon {',
  '  return structuredClone(snapshot) as GamePackCanon;',
  '}',
  '',
  'export const CANON_SOURCE_COMMIT = PINNED_COMMIT_SHA;',
].join('\n') + '\n');

await edit('src/types/storyProposal.ts', (raw) => {
  const end = raw.indexOf('export interface ProposedChoiceEffect');
  const tail = raw.slice(end);
  const head = [
    '/** Read-only proposal contracts for the pinned WET-PAINT playable story graph. */',
    '/** Runtime editing is not enabled. Source commit: ' + commit + '. */',
    "import type { ArtId, Flags, PocketItem, TimeOfDay, Traits, TrustMap } from '../../public/canon/contracts.d.ts';",
    '',
    'export const PLAYABLE_STORY_SOURCE_FILES = [',
    "  { path: 'src/data/story.ts', scope: 'Opening and Chapter 1 entry graph', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapter1Extended.ts', scope: 'Extended Chapter 1 scenes', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapter2Nodes.ts', scope: 'Chapter 2 narrative nodes', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapter3Nodes.ts', scope: 'Chapter 3 narrative nodes', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapter4Nodes.ts', scope: 'Chapter 4 narrative nodes', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapter5Nodes.ts', scope: 'Chapter 5 narrative nodes', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapter5Betrayals.ts', scope: 'Chapter 5 companion betrayal scenes', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapterReactions.ts', scope: 'Chapter 2–5 scene reactions', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/endingNodes.ts', scope: 'Playable ending scenes', indexedInPhase1Manifest: true },",
    '] as const;',
    '',
  ].join('\n');
  return head + '\n' + tail;
});

await edit('src/lib/gamePackValidationSupport.ts', (raw) => raw
  .replace("chapters: 'src/data/story.ts',", "chapters: 'src/data/alignmentAndJournal.ts',")
  .replace("chapters: ['public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md', 'src/data/story.ts'],",
    "chapters: ['src/data/alignmentAndJournal.ts'],"));

await edit('src/lib/gamePackExports.ts', (raw) => raw
  .replace(/^.*PHASE0_ASSET_MANIFEST\.md.*\n/m, '')
  .replace(/^.*PHASE0_INTEGRATION_CONTRACT\.md.*\n/m, '')
  .replace('Phase 0 asset manifest, Phase 0 integration contract, and ', '')
  .replace('Phase 0 asset manifest, Phase 0 integration contract, ', '')
  .replace('Review the structured Game Pack against the read-only Story Bible, WORLD_CANON, Phase 0 asset manifest, Phase 0 integration contract, and playable-story-source bundle.',
    'Review the structured Game Pack against the current Story Bible, WORLD_CANON and commit-pinned playable-story-source bundle.')
);

await edit('src/components/GamePackExportPanel.tsx', (raw) => {
  const startMarker = "onDownloadAsset('/canon/PHASE0_ASSET_MANIFEST.md'";
  const startAt = raw.indexOf(startMarker);
  if (startAt >= 0) {
    const blockStart = raw.lastIndexOf('              <button', startAt);
    const contractMarker = "onDownloadAsset('/canon/PHASE0_INTEGRATION_CONTRACT.md'";
    const contractAt = raw.indexOf(contractMarker, startAt);
    const blockEnd = raw.indexOf('              <button', contractAt + contractMarker.length);
    if (blockStart < 0 || contractAt < 0 || blockEnd < 0) throw new Error('Could not isolate obsolete Phase 0 export buttons');
    raw = raw.slice(0, blockStart) + raw.slice(blockEnd);
  }
  return raw.replace(
    'Only the Game Pack / ChangeSet schema is importable; Story Bible, WORLD_CANON, and playable source bundle are references, never mutation patches.',
    'Only the Game Pack / ChangeSet schema is importable; the current Story Bible, WORLD_CANON and playable source are read-only references.'
  );
});
// Keep active 19 Orison Quay / Veyra Quay references unchanged.

const readme = [
  '# Wet Paint Studio', '',
  'Wet Paint Studio is a standalone, local-first canon inspection, validation and manual Game Pack exchange workbench for spiralviral/WET-PAINT, with separate local authoring previews.', '',
  '## Source and canon pin', '',
  '- Source repository: spiralviral/WET-PAINT (read-only)',
  '- Source branch: ' + sourceBranch,
  '- Source commit: ' + commit,
  '- Game version: 2',
  '- Current narrative source: Story Bible Version 3.3 — Milo Okafor, 19 Orison Quay, Veyra Quay.',
  '- Manifest: public/canon/source-hashes.json — 56 current source files with SHA-256 and UTF-8 byte lengths.',
  '- Playable story bundle: public/canon/playable-story-source.json — nine chapter and ending source modules at the same commit.', '',
  'This is an exact point-in-time snapshot. Studio never follows a moving branch and never writes to or pushes to the game repository. A source change requires an explicit, reviewed re-pin.', '',
  '## Local setup', '',
  '    npm install',
  '    npm run dev', '',
  'Studio does not require Gemini, another AI provider, an API key, OAuth, a backend, a remote model, or a cloud service. There are no AI-provider SDK dependencies. Game runtime dependencies remain outside this standalone application.', '',
  '## Capabilities', '',
  '- Canon Browser over the pinned structured snapshot.',
  '- Game Pack export and strict JSON ChangeSet import validation.',
  '- Per-operation approval, revision history, and safety-snapshot backup restore.',
  '- Read-only Story Bible Version 3.3, current World Canon, nine-module playable story source and source-file provenance exports.',
  '- Scene Art Studio: manifest-selected, editable layered vector documents with local source persistence and SVG/PNG candidate export (see docs/SCENE_ART_WORKFLOW.md).',
  '- Isolated local map, encounter, character, miniature, wiki and rulebook previews.', '',
  'Generated or preview artwork is not automatically approved game art. Rejected Koru vector, dither, stipple, engraving and threshold experiments are not promoted into accepted game assets. Original Gemini images remain immutable references only.', '',
  '## Provenance and safety', '',
  'The app verifies all 56 local read-only source snapshots against the pinned SHA-256 digests and byte lengths. The superseded D’Souza / Kajal Bunder story and Phase 0 docs are retained under public/canon/historical/ and excluded from current exports. The Game Pack validator restricts destination files, fields, schemas, prototype keys, executable content and stale source pins.', '',
  'Legacy creative previews remain Studio-only; they do not import game runtime code or change game saves, mechanics, RNG, or migrations.',
].join('\n') + '\n';
await put('README.md', readme);

const roadmap = [
  '# Wet Paint Studio — Roadmap and Verification', '',
  '## Current milestone', '',
  '| Milestone | Status | Scope |',
  '| --- | --- | --- |',
  '| Phase 1 | Complete | Local-first shell, Canon Browser and manual Game Pack exchange. |',
  '| Phase 1.1 | Complete | Strict validation, source provenance, operation approval, backup safety and revision history. |',
  '| Phase 1.2 | Repaired; verification gate runs in CI | Re-pinned to the Milo Okafor / Veyra Quay canon commit; canon generated from game modules; 56-file SHA-256 manifest; nine-file playable story bundle; stale Phase 0 docs archived; import/export and backup contracts checked. |',
  '| Phase 2 | Proposed, not started | Parse aggregate StoryNode graph into a scene and choice editor with flag and ending reachability checks. |',
  '| Phase 3 | Deferred | Rebuild Map Studio and Encounter Builder around current WET-PAINT encounter data. |', '',
  '## Exact source pin', '',
  '- Repository: spiralviral/WET-PAINT',
  '- Branch: ' + sourceBranch,
  '- Commit: ' + commit,
  '- Commit date: ' + commitDate,
  '- Game version: 2',
  '- Current narrative: Story Bible Version 3.3 — Milo Okafor, 19 Orison Quay, Veyra Quay.',
  '- Manifest: public/canon/source-hashes.json (56 entries).',
  '- Playable bundle: public/canon/playable-story-source.json (nine playable story and ending source modules).', '',
  'The pinned source is deliberately immutable in the Studio workspace. Any later game revision requires a new source audit, regenerated manifest and separate review of canon differences. The D’Souza / Kajal Bunder story and Phase 0 docs remain under public/canon/historical/; Milo Okafor / Veyra Quay is the active story.', '',
  '## Verification gate', '',
  'The WET-PAINT integration workflow runs dependency installation, Phase 1.2 contract tests, byte-for-byte SHA-256 and byte-length provenance checks, TypeScript, production build, and Chromium desktop/mobile smoke tests. Results and limitations are recorded in docs/STUDIO_MIGRATION_AUDIT.md in the parent WET-PAINT repository.',
].join('\n') + '\n';
await put('docs/ROADMAP.md', roadmap);

await put('docs/SCENE_ART_WORKFLOW.md', [
  '# WET-PAINT Scene Art Studio — Production Workflow',
  '',
  'Scene Art Studio is a local-first vector composition editor. Its editable source document is authoritative during creation; SVG and PNG are export artifacts, not editable project files and not automatically approved runtime art.',
  '',
  '## 1. Choose a production target',
  '',
  'Open Scene Art Studio and select a scene from the target selector. The list is read from public/manifest/wet-paint-art-manifest.json, copied from public/assets/art/manifest.json in the pinned WET-PAINT source commit. The manifest sidecar records the exact repository, source path and commit. The document stores both the target scene ID and its story art ID.',
  '',
  'Targets without an approved runtime asset remain available for production work. A target selection is not evidence that an illustration is complete or accepted.',
  '',
  '## 2. Establish the composition',
  '',
  'Choose 16:9, 4:3, 1:1, 9:16 or Custom dimensions. Set the canvas to the framing required by the game scene. New documents begin with a layered harbour composition: Atmosphere, Architecture, Water and ground, and Foreground. The starter is a composition base, not finished approved artwork.',
  '',
  'Compose complete environments: establish depth, weather, horizon, architecture, foreground framing and negative space. Do not constrain production to icons, cards or pixel portraits.',
  '',
  '## 3. Build and edit the scene',
  '',
  '- Add rectangles, ellipses, paths, polygons, lines and text. Paths and polygon points remain editable vector geometry.',
  '- Select one or several objects on the canvas. Shift-click to build a multi-selection. Drag to move, use the resize handle or numeric geometry controls to scale and position, and use rotation where appropriate.',
  '- Change object names, fill, stroke, stroke width, text content, font size and geometry in the inspector. Path data and polygon points can be edited directly.',
  '- Group and ungroup related objects. Bring selected objects to the front or send them to the back. Delete selected editable objects.',
  '- Add layers, rename the active layer, change opacity, reorder layers, toggle visibility and lock layers. Locked layers and objects are protected from canvas edits.',
  '- Reuse the bundled archway, warehouse, lamp, tree and crane assemblies. They are inserted as grouped editable elements and can be repositioned and recoloured.',
  '- Apply the document palette to selected objects. Palette and element colours are stored in the editable document.',
  '',
  '## 4. Save and resume editable source',
  '',
  'Use Save source to persist the complete document locally in browser storage. It retains canvas dimensions, target IDs, provenance, layer names/order/visibility/lock/opacity, vector geometry, object IDs, groups, styles, ordering and timestamps.',
  '',
  'Use Open saved editable source to resume a local document. Use Open .sceneart.json to import an exported source file or a source file from another machine. Use Source JSON to download an editable .sceneart.json file for backup, versioning or collaboration. Do not use an SVG or PNG export as a substitute for this source file.',
  '',
  '## 5. Export a candidate asset package',
  '',
  '- SVG exports preserve vector geometry, dimensions, layer groups, object IDs and group IDs. They are scalable production candidates.',
  '- PNG exports rasterize the same SVG at 2× the document width and height.',
  '- Export asset-package metadata to record the target scene ID, story art ID, title, dimensions, output filenames, source document identity, editor version and source-manifest provenance.',
  '',
  'The editable source JSON is a separate file from runtime SVG/PNG assets. Keep all three files together when handing off a candidate package.',
  '',
  '## 6. Review and promote deliberately',
  '',
  'Export does not approve artwork and does not write to public/assets/art/manifest.json. Review the composition against the scene brief, established WET-PAINT visual direction, legibility at in-game scale, aspect-ratio crops, palette consistency and asset licensing/provenance. Review SVG and PNG at intended display size.',
  '',
  'Only after explicit human art approval should an asset be added to the game art manifest through the separately reviewed production asset workflow. Keep the editable source document and metadata with the approved runtime asset. Rejected experiments stay outside the accepted asset manifest.',
  '',
  'Original Gemini illustrations remain immutable reference material. Rejected Koru vector art and rejected dither, stipple, engraving and threshold treatments are not accepted runtime art.',
  '',
  '## 7. Naming and provenance',
  '',
  'Export filenames use a lowercase slug made from the scene title and target ID, followed by .sceneart.json, .svg, .png or .asset.json. Package metadata records the exact scene target and source-manifest commit so that a candidate can be traced to the WET-PAINT manifest revision used while it was created.',
  '',
  '## 8. Local operation',
  '',
  'Scene Art Studio runs inside the standalone local Wet Paint Studio. It uses browser localStorage for working documents and browser SVG/canvas APIs for export. It has no Gemini, Google AI Studio, paid model API, cloud backend, external AI service or API-key requirement.',
].join('\n') + '\n');

console.log(JSON.stringify({ root, sourceCommit: commit, historicalArchive: true, sceneArtWorkflow: 'docs/SCENE_ART_WORKFLOW.md' }, null, 2));
