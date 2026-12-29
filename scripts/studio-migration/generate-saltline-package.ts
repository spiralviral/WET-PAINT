import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CURRENT_SOURCE } from '../../tools/wet-paint-studio/src/data/currentSource';
import { ENCOUNTER_MAP_REFERENCE } from '../../tools/wet-paint-studio/src/data/encounterMapReference';
import {
  createStarterWetPaintMap, createWetPaintMapMetadata, toWETPaintGameContract,
  validateWetPaintMap, wetPaintMapFileName,
} from '../../tools/wet-paint-studio/src/lib/wetPaintEncounterMap';
import { createStudioAssetPackage } from '../../tools/wet-paint-studio/src/lib/assetPackage';

const outputRoot = path.resolve('public/assets/art/candidates/saltline-underdrains');
const generatedAt = CURRENT_SOURCE.sourceCommitDate;
const source = {
  repo: 'spiralviral/WET-PAINT' as const,
  sourceCommitSha: CURRENT_SOURCE.sourceCommitSha,
  sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,
  sourceManifestPath: CURRENT_SOURCE.sourceManifestPath,
};

// The bottom tide row is row 7 (linear cell index 56 at x=0); preserve the game layout verbatim.
// Candidate tests resolve artifact names from production-manifest.json rather than duplicate slug rules.
// Keep environmental prose checks tied to the written reference's established wording.
// Map editor scenario JSX closes its conditional panel before the independent cast controls.
const map = createStarterWetPaintMap(ENCOUNTER_MAP_REFERENCE, source, generatedAt);
const mapIssues = validateWetPaintMap(map);
if (mapIssues.length) throw new Error('Saltline source map failed validation: ' + mapIssues.join(' '));
if (map.encounterId !== 'ch2_drain_rescue' || map.targetSceneId !== 'saltline-underdrains' ||
    map.storyArtId !== 'saltline_underdrains') throw new Error('Saltline map is not attached to canonical target IDs.');

const layers = [
  { id: 'saltline-atmosphere', name: 'Atmosphere and darkness', visible: true, locked: false, opacity: 1 },
  { id: 'saltline-architecture', name: 'Culvert and masonry', visible: true, locked: false, opacity: 1 },
  { id: 'saltline-water', name: 'Tide and waterline', visible: true, locked: false, opacity: 1 },
  { id: 'saltline-foreground', name: 'Rescue foreground and details', visible: true, locked: false, opacity: 1 },
];
const sceneDocument = {
  schemaVersion: 1,
  id: 'saltline-underdrains-sceneart-source-v1',
  title: 'Saltline Underdrains · Chapter 2',
  targetSceneId: 'saltline-underdrains',
  width: 1600,
  height: 900,
  background: '#000000',
  palette: ['#000000', '#FFFFFF', '#E01616'],
  layers,
  elements: [],
  createdAt: generatedAt,
  updatedAt: generatedAt,
  provenance: {
    sourceRepository: 'spiralviral/WET-PAINT',
    sourceManifestPath: 'public/assets/art/manifest.json',
    sourceManifestCommit: CURRENT_SOURCE.sourceCommitSha,
    createdBy: 'Wet Paint Studio',
    editorVersion: 'scene-art-studio/1.0.0',
  },
  productionState: 'scaffold-only-no-illustration',
  acceptance: 'not-accepted',
};

const environmentReference = [
  '# Saltline Underdrains — Environmental Reference',
  '',
  '> Written production reference only. This is not an illustration, texture sheet, concept image or runtime asset.',
  '',
  '## Canonical setting',
  '',
  '- Chapter: 2 — “He Looked Fine”.',
  '- Location node: `ch2_grid_chase`; story ArtId: `saltline_underdrains`.',
  '- Target: `saltline-underdrains` (16:9, Chapter 2).',
  '- Time: 11:40 PM. The scene is a storm-drain chase beneath the erased Saltline Terraces in Veyra Quay.',
  '- Three residents are trapped behind a rusted sluice grate. Ndlovu’s men seal the upper lane.',
  '',
  '## Required environmental vocabulary',
  '',
  '1. **Underdrain architecture:** a confined storm culvert beneath inhabited terraces; masonry or poured concrete, a low arch, damp seams and signs of long municipal use. Keep the construction legible as infrastructure rather than a fantasy dungeon.',
  '2. **Sluice and rescue hardware:** a rusted release bar and barred grate at the canonical rescue gate. The three residents remain behind the grate until the sluice is opened and each is pulled through separately.',
  '3. **Flood geometry:** the rising waterline must read as a physical horizontal boundary through the channel. The game raises its tide row by one grid row every two completed turns.',
  '4. **Two escape routes:** north stairs at the two main exits; the west back grate is conditional on Latch being an active party member. The dry mill plank sits adjacent to the lower culvert and delays the next surge by one turn when braced.',
  '5. **Pursuer staging:** lantern bearer, stair blocker and sluice cutter retain their source-defined roles and starting coordinates. Their AI and movement are game logic, not art-authored instructions.',
  '',
  '## Composition guidance for the future scene illustration',
  '',
  '- Use a 16:9 wide composition with a clear read from the upper sealed lane, through the central sluice/rescue space, toward the north stair route.',
  '- Keep the three trapped residents visually distinct from the pursuers; the rescue is the narrative focus, not a generic combat tableau.',
  '- Give the culvert depth with the arch, channel edges and waterline; avoid decorative infrastructure that obscures the tactical geography.',
  '- Keep the setting materially specific: wet masonry, iron gate, tide marks, a dry timber plank and stair/grate exits. Do not add new places, factions, evidence or named characters.',
  '- The current game scene language is high-contrast black and white with red reserved for existing established danger/magic/lie accents. Do not use rejected dither, stipple, engraving, threshold or Koru-vector treatments.',
  '',
  '## Interface and map palette separation',
  '',
  '- Scene illustration palette: `#000000`, `#FFFFFF`, `#E01616`; red remains a restrained accent under current game rules.',
  '- Existing tactical-board UI tokens: dark floor `#11191D`, flooded row `#263C46`, resident ivory `#D7C7A8`, pursuer/exit red `#E31E24`.',
  '- The UI tokens are not permission to recolour the game’s story illustration or to introduce a new environmental colour system.',
  '',
  '## Reference restrictions',
  '',
  '- The original Gemini illustrations are immutable reference-only material and must remain byte-for-byte unchanged; never copy, transform or rewrite the originals.',
  '- No reference image is copied into this candidate package. The tracked game-source tree contains no original Gemini WET-PAINT illustration file; the generic Studio interface backgrounds are not WET-PAINT art references.',
  '- The rejected Koru vector experiment and rejected dither/stipple/engraving/threshold experiments are excluded from this package and all runtime targets.',
  '',
].join('\n');

const rubric = [
  '# Saltline Underdrains — Visual Quality Rubric',
  '',
  'Score each criterion from 1 (fails) to 5 (production-ready). A scene can be accepted only when every criterion is at least 4/5, the exact art target/ArtId is verified, and desktop/mobile game-scale review passes.',
  '',
  '| Criterion | 1 — Fail | 3 — Needs revision | 5 — Strong | Current score |',
  '| --- | --- | --- | --- | --- |',
  '| Composition | No clear focal point or spatial read. | Culvert, sluice or exit hierarchy is uneven. | Rescue action, sluice, waterline and escape route read immediately in a coherent 16:9 composition. | NOT SCORED — no illustration |',
  '| Readability | Major forms collapse at game size. | Some actors or structures merge at thumbnail size. | All critical silhouettes and the three-resident rescue read at 320×180 and 640×360. | NOT SCORED — no illustration |',
  '| Palette consistency | Breaks the established WET-PAINT language. | Contrast is uneven or red is overused. | Black/white carry the image; red remains a restrained established accent. | NOT SCORED — no illustration |',
  '| Environmental coherence | Setting contradicts Chapter 2 canon or map. | Several materials or routes are unclear. | Underdrain, rusted sluice, flood marks, plank and exits agree with source documents and 8×8 geometry. | NOT SCORED — no illustration |',
  '| In-game fit | Distorted, cropped incorrectly or visually detached. | Scale/crop needs revision. | Correct aspect, no stretch, deliberate crop, crisp at the actual game display sizes and both viewport classes. | NOT SCORED — no illustration |',
  '',
  '## Acceptance gate',
  '',
  '- Minimum 4/5 in every criterion; no averaging away a failed criterion.',
  '- Validate 16:9 dimensions and renderer fit without non-uniform scaling.',
  '- Inspect at actual game display size, 1920×1080 and mobile viewport; record the exact dimensions and evidence.',
  '- Check exact IDs: target `saltline-underdrains`, ArtId `saltline_underdrains`, encounter `ch2_drain_rescue`.',
  '- Ensure no art change modifies the rescue engine, RNG, save shape, encounter logic or migrations.',
  '- Human review must explicitly approve the final export before changing the root art manifest from `unproduced`.',
  '',
  'Current gate result: **BLOCKED / NOT ACCEPTED**. The scene-art document is an empty, editable scaffold because image creation was explicitly excluded from this task. No visual scores, renderer screenshots or visual acceptance are claimed.',
  '',
].join('\n');

const readme = [
  '# Saltline Underdrains — Chapter 2 candidate package',
  '',
  'Status: CANDIDATE AUTHORING PACKAGE / NOT ACCEPTED AS PRODUCTION ART.',
  '',
  'This package contains a source-parity 8×8 encounter map, a reopenable but empty Scene Art Studio document, written environmental direction and a quality rubric. It intentionally contains no illustration, SVG, PNG, screenshot or other generated image.',
  '',
  'The map is an authoring mirror of the game-owned `DrainRescueState`. The live engine retains authority over rescue status, pursuer AI, tide, Witnesses, Composure, RNG and save data.',
  '',
  'See `production-manifest.json` for exact IDs, dimensions, file formats, SHA-256 hashes, provenance and acceptance state.',
  '',
].join('\n');

await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });
const put = async (fileName: string, value: string) => {
  await writeFile(path.join(outputRoot, fileName), value.endsWith('\n') ? value : value + '\n');
};
const mapSourceName = wetPaintMapFileName(map).replace(/\.json$/i, '.wetmap.json');
const mapContractName = wetPaintMapFileName(map).replace(/\.json$/i, '.game-map.json');
const mapMetadataName = wetPaintMapFileName(map).replace(/\.json$/i, '.map.asset.json');
const sceneName = 'Saltline_Underdrains.sceneart.json';
const sceneMetadataName = 'Saltline_Underdrains.sceneart.asset.json';
const mapContract = toWETPaintGameContract(map);
const mapMetadata = createWetPaintMapMetadata(map, mapContractName, generatedAt);
const sceneMetadata = createStudioAssetPackage({
  kind: 'scene-art-source',
  name: 'Saltline Underdrains · Chapter 2',
  fileName: sceneName,
  format: 'json',
  width: 1600,
  height: 900,
  targetSceneId: 'saltline-underdrains',
  extra: {
    storyArtId: 'saltline_underdrains',
    exportedAt: generatedAt,
    productionState: 'scaffold-only-no-illustration',
    accepted: false,
  },
});

await put(sceneName, JSON.stringify(sceneDocument, null, 2));
await put(sceneMetadataName, JSON.stringify(sceneMetadata, null, 2));
await put(mapSourceName, JSON.stringify(map, null, 2));
await put(mapContractName, JSON.stringify(mapContract, null, 2));
await put(mapMetadataName, JSON.stringify(mapMetadata, null, 2));
await put('ENVIRONMENT_REFERENCE.md', environmentReference);
await put('VISUAL_QUALITY_RUBRIC.md', rubric);
await put('README.md', readme);

async function collectFiles(dir: string, prefix = ''): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const result: string[] = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const rel = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) result.push(...await collectFiles(path.join(dir, entry.name), rel));
    else if (entry.isFile()) result.push(rel);
  }
  return result;
}
const fileEntries = [];
for (const fileName of await collectFiles(outputRoot)) {
  const bytes = await readFile(path.join(outputRoot, fileName));
  const format = path.extname(fileName).slice(1).toLowerCase();
  const dimensions = fileName === sceneName ? { width: 1600, height: 900, aspectRatio: '16:9' }
    : fileName === mapSourceName || fileName === mapContractName ? { width: 8, height: 8, unit: 'cells' } : null;
  fileEntries.push({
    file: fileName,
    format,
    dimensions,
    bytes: bytes.byteLength,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    classification: fileName.includes('sceneart') ? 'editable-source-or-source-metadata'
      : fileName.includes('wetmap') ? 'editable-map-source'
      : fileName.includes('game-map') ? 'candidate-map-export'
      : fileName.endsWith('.asset.json') ? 'candidate-metadata'
      : fileName.endsWith('.md') ? 'written-reference' : 'package-readme',
  });
}

const manifest = {
  schemaVersion: 'wet-paint.production-art-candidate/v1',
  packageId: 'saltline-underdrains-chapter-2',
  packageStatus: 'candidate-authoring-package-not-accepted',
  accepted: false,
  target: {
    sceneTargetId: 'saltline-underdrains',
    storyArtId: 'saltline_underdrains',
    chapter: 2,
    encounterId: 'ch2_drain_rescue',
    title: 'Saltline Underdrains',
    aspectRatio: '16:9',
  },
  source: {
    repository: CURRENT_SOURCE.repo,
    branch: CURRENT_SOURCE.sourceBranch,
    commitSha: CURRENT_SOURCE.sourceCommitSha,
    commitDate: CURRENT_SOURCE.sourceCommitDate,
    sourceManifestPath: CURRENT_SOURCE.sourceManifestPath,
    sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,
  },
  sourceReferences: [
    { file: 'src/data/chapter2Nodes.ts', anchor: 'ch2_grid_chase', role: 'story node, location, clock and ArtId' },
    { file: 'src/game/drainRescueLayout.ts', anchor: 'DRAIN_RESCUE_LAYOUT', role: 'shared rescue geometry and opening telegraphs' },
    { file: 'src/game/drainRescueEngine.ts', anchor: 'startDrainRescueEncounter', role: 'authoritative initial state and rescue logic' },
    { file: 'src/game/drainRescueTactics.ts', anchor: 'BOARD_SIZE / RESCUE_GATE / PLANK_POINT / exits', role: 'runtime tactical board geometry' },
    { file: 'src/components/DrainRescueView.tsx', anchor: 'drain-rescue-board', role: 'existing in-game 8×8 renderer' },
    { file: 'public/assets/art/manifest.json', anchor: 'saltline-underdrains', role: 'canonical production-art target' },
    { file: 'public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md', anchor: 'Chapter 2 / Saltline', role: 'narrative and setting context' },
    { file: 'docs/WORLD_CANON.md', anchor: 'Veyra Quay / Saltline Terraces / Saltline Underdrains', role: 'canonical terminology and setting' },
  ],
  outputs: {
    editableSceneArtSource: {
      file: sceneName, dimensions: { width: 1600, height: 900 }, format: 'json',
      state: 'empty editable scaffold; 0 vector elements; no illustration produced',
    },
    editableEncounterMap: {
      file: mapSourceName, dimensions: { width: 8, height: 8 }, format: 'json',
      state: '64-cell source map with game-derived coordinates and scenario metadata',
    },
    candidateMapExport: {
      file: mapContractName, dimensions: { width: 8, height: 8 }, format: 'json',
      state: 'authoring parity mirror; not consumed by runtime',
    },
    environmentalReference: { file: 'ENVIRONMENT_REFERENCE.md', format: 'markdown' },
    visualQualityRubric: { file: 'VISUAL_QUALITY_RUBRIC.md', format: 'markdown', score: 'not-scored-no-illustration' },
  },
  palette: {
    illustration: ['#000000', '#FFFFFF', '#E01616'],
    existingTacticalUi: ['#11191D', '#263C46', '#D7C7A8', '#E31E24'],
    rule: 'Scene illustration and tactical UI palettes are documented separately; no new renderer palette is introduced.',
  },
  provenanceClasses: {
    referenceMaterial: 'original Gemini art remains immutable and is not copied, transformed or embedded in this package',
    editableSource: [sceneName, mapSourceName],
    generatedCandidate: [mapContractName, mapMetadataName, sceneMetadataName],
    acceptedRuntimeOutput: [],
  },
  rejectedMaterialExcluded: [
    'Koru vector experiment',
    'dither treatment',
    'stipple treatment',
    'engraving treatment',
    'threshold treatment',
  ],
  exports: {
    svg: null,
    png: null,
    screenshots: [],
    reason: 'The user explicitly requested that no images be made.',
  },
  runtime: {
    sceneArtRendererChanged: false,
    rootArtManifestChanged: false,
    gameplayLogicChanged: false,
    encounterStateImportedFromStudio: false,
    note: 'The shared game-side layout module is the authority; this package is an authoring mirror only.',
  },
  acceptance: {
    status: 'blocked-not-accepted',
    visualQualityScores: 'not-scored',
    productionIllustration: 'not-produced',
    desktopMobileVisualInspection: 'not-performed',
    requiredNextGate: 'Create the actual illustration under a separate image-authoring instruction, inspect it at game sizes, and obtain human approval before manifest promotion.',
  },
  fileHashes: {
    algorithm: 'SHA-256',
    manifestDoesNotHashItself: true,
    files: fileEntries,
  },
};
const manifestText = JSON.stringify(manifest, null, 2) + '\n';
await put('production-manifest.json', manifestText);
const manifestHash = createHash('sha256').update(manifestText).digest('hex');
await put('production-manifest.sha256', manifestHash + '  production-manifest.json');
const reportRows = [
  '# Saltline Underdrains — Art Production Report',
  '',
  '**Status: NOT ACCEPTED — technical authoring groundwork only.** No scene illustration, SVG, PNG or screenshot was generated because image creation was explicitly excluded from this task.',
  '',
  '## Production target and source of truth',
  '',
  '- Target scene: `saltline-underdrains` · Story ArtId: `saltline_underdrains` · Chapter 2.',
  '- Encounter: `ch2_drain_rescue` · story node: `ch2_grid_chase` · location time: 11:40 PM.',
  '- Source repository: `' + CURRENT_SOURCE.repo + '`.',
  '- Source branch: `' + CURRENT_SOURCE.sourceBranch + '` · source commit: `' + CURRENT_SOURCE.sourceCommitSha + '`.',
  '- Source manifest: `' + CURRENT_SOURCE.sourceManifestPath + '` · SHA-256: `' + CURRENT_SOURCE.sourceManifestSha256 + '`.',
  '',
  'The game source remains authoritative. The written environmental reference is based on the active Story Bible 3.3, `docs/WORLD_CANON.md`, the Chapter 2 StoryNode, the rescue engine and its tactics module. The canonical target in `public/assets/art/manifest.json` remains `unproduced`; its `assets` array remains empty.',
  '',
  '## Source documents and final package files',
  '',
  '- Game story node: `src/data/chapter2Nodes.ts#ch2_grid_chase`.',
  '- Rescue state and rules: `src/game/drainRescueEngine.ts` and `src/game/drainRescueTactics.ts`.',
  '- Shared authoritative coordinates: `src/game/drainRescueLayout.ts`.',
  '- Existing game board renderer: `src/components/DrainRescueView.tsx`.',
  '- Canonical target manifest: `public/assets/art/manifest.json#saltline-underdrains`.',
  '- Narrative and setting sources: `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md` and `docs/WORLD_CANON.md`.',
  '- Candidate package: `public/assets/art/candidates/saltline-underdrains/`.',
  '',
  'The candidate package contains an editable `ch2_drain_rescue.wetmap.json`, a separate authoring mirror export `ch2_drain_rescue.game-map.json`, candidate metadata sidecars, `ENVIRONMENT_REFERENCE.md`, `VISUAL_QUALITY_RUBRIC.md`, a README and `production-manifest.json`. The Scene Art source `' + sceneName + '` is a valid 1600×900, four-layer, zero-element scaffold that can be reopened; it is not a finished scene illustration.',
  '',
  'The production manifest records target IDs, dimensions, formats, palettes, source references, file byte lengths and SHA-256 hashes. Its own detached checksum is `production-manifest.sha256`; the manifest excludes its own hash entry to avoid a circular digest.',
  '',
  '## Actual 8×8 rescue layout',
  '',
  'Coordinates in JSON are zero-based (x, y).',
  '',
  '| Entity / feature | Source ID | Coordinate |',
  '| --- | --- | ---: |',
  '| Milo | `milo` | (3, 7) |',
  '| Trapped resident slots | `left`, `middle`, `right` | (2, 3), (3, 3), (4, 3) |',
  '| Lantern bearer | `lantern` | (0, 1) · 4 HP |',
  '| Stair blocker | `blocker` | (6, 2) · 4 HP |',
  '| Sluice cutter | `cutter` | (7, 3) · 3 HP |',
  '| Rusted sluice release bar | runtime constant | (3, 4) |',
  '| Dry mill plank | runtime constant | (3, 5) |',
  '| Main north exits | runtime constants | (6, 0), (7, 0) |',
  '| Latch west back exits | runtime constants | (0, 0), (0, 1) |',
  '',
  'Milo can move up to three Manhattan tiles. One move and one action are available each round. The tide advances one row every two turns. Each lost resident costs two Witnesses. Bracing the plank delays the next surge by one turn; Latch opens the west back grate only when active in the party. These values are sourced from the live game layout and rescue engine, not invented or authored in the Studio.',
  '',
  '## Integration boundary',
  '',
  '- The game now reads opening coordinates and board geometry from `src/game/drainRescueLayout.ts`; `drainRescueTactics.ts` re-exports its geometry constants and `drainRescueEngine.ts` consumes the shared opening/rule constants.',
  '- The Studio map is generated from the same `DRAIN_RESCUE_LAYOUT` reference. Its map contract labels the package as a parity-checked authoring mirror and deliberately does not cast dedicated pursuers into generic `GridUnitDef` enemies.',
  '- The existing `DrainRescueView` remains the live runtime board renderer. No image has been wired into `SceneArt`, no ArtId mapping has been changed, and the root art manifest has not been promoted.',
  '- No story choices, encounter turn order, RNG stream, save IDs, save shape or migration logic is intentionally changed by this layout extraction.',
  '',
  '## Provenance and rejected material',
  '',
  '- Original Gemini illustrations were not opened, copied, altered or bundled. The tracked game-source tree contains no original Gemini WET-PAINT illustration file; the only tracked image files found are generic Studio interface textures, not game-art references.',
  '- The Koru vector experiment and rejected dither, stipple, engraving and threshold treatments are explicitly excluded.',
  '- Editable source, generated candidates and accepted runtime outputs are separate classes in the manifest. Accepted runtime output is an empty list.',
  '',
  '## Visual quality rubric',
  '',
  'Composition, readability, palette consistency, environmental coherence and in-game fit are all marked **NOT SCORED** because no illustration was created. The written rubric requires at least 4/5 in every category, exact target/ArtId verification, crisp rendering at actual display sizes, no distortion and desktop/mobile review before promotion.',
  '',
  '## Verification and remaining limitations',
  '',
  '- Package generation validated all 64 cell records, uniqueness, actor and objective bounds, canonical IDs and source provenance before writing the package.',
  '- Studio unit tests, TypeScript check, production build, browser smoke and game engine tests/build must be recorded by CI after package creation; see the CI verification section appended to this report.',
  '- No SVG, PNG or screenshot exists in the package. Therefore illustration readability, actual image display sizing, crisp raster exports, scene renderer mapping, running-game visual fit and visual approval have not been performed.',
  '- The map document is an authoring mirror; the game renderer still reads the engine-owned state. Terrain, objectives and interactables in Studio metadata do not become new runtime mechanics.',
  '- This vertical slice has **not passed the end-to-end production-art gate**. Do not create dozens of further scene assets or mark the target produced until the illustration exists, passes the rubric and is explicitly reviewed.',
  '',
  'Package manifest SHA-256: `' + manifestHash + '`.',
  '',
];
await mkdir(path.resolve('docs'), { recursive: true });
await writeFile(path.resolve('docs/SALTLINE_ART_PRODUCTION_REPORT.md'), reportRows.join('\n') + '\n');
console.log(JSON.stringify({
  packageRoot: 'public/assets/art/candidates/saltline-underdrains',
  sourceCommitSha: CURRENT_SOURCE.sourceCommitSha,
  scene: 'empty editable scaffold only',
  mapCells: map.cells.length,
  mapIssues,
  candidateFiles: fileEntries.length,
  manifestSha256: manifestHash,
  imageFilesProduced: 0,
  accepted: false,
}, null, 2));
