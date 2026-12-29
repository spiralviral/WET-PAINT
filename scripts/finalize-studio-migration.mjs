import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const read = async (relative) => readFile(path.join(root, relative), 'utf8');
const put = async (relative, content) => {
  const target = path.join(root, relative);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content);
};
const sourceManifest = JSON.parse(await read('public/canon/source-hashes.json'));
const syncReport = JSON.parse(await read('public/canon/source-sync-report.json'));
const current = {
  repo: sourceManifest.repo, branch: sourceManifest.sourceBranch,
  commit: sourceManifest.commitSha, commitDate: sourceManifest.commitDate,
  gameVersion: sourceManifest.gameVersion, manifestSha256: syncReport.sourceManifestSha256,
};
if (!/^[a-f0-9]{40}$/.test(current.commit) || !/^[a-f0-9]{64}$/.test(current.manifestSha256 || '')) {
  throw new Error('Generated current source metadata is incomplete; refusing to finalize Studio.');
}

const pkg = JSON.parse(await read('package.json'));
pkg.name = 'wet-paint-studio';
pkg.version = '1.3.0';
pkg.dependencies ??= {};
pkg.devDependencies ??= {};
if (pkg.dependencies['@types/three']) {
  pkg.devDependencies['@types/three'] = pkg.dependencies['@types/three'];
  delete pkg.dependencies['@types/three'];
}
pkg.scripts = {
  ...pkg.scripts,
  test: [
    'tsx tests/phase1-verify.ts',
    'tsx tests/source-provenance-verify.ts',
    'tsx tests/scene-art-verify.ts',
    'tsx tests/wetpaint-map-verify.ts',
    'tsx tests/saltline-production-verify.ts',
    'tsx tests/backup-provenance-verify.ts',
    'node --test ../../scripts/studio-migration/canon-sync-core.test.mjs',
    'node --test ../../scripts/studio-migration/audit-added-source-line-limits.test.mjs',
    'node ../../scripts/studio-migration/check-line-limits.mjs .',
  ].join(' && '),
};
await put('package.json', JSON.stringify(pkg, null, 2) + '\n');
try {
  const bun = await read('bun.lock');
  await put('bun.lock', bun.replace(/react-example/g, 'wet-paint-studio'));
} catch { /* npm-only local workflow is also supported */ }
await put('.env.example', '# Wet Paint Studio is local-first. No API keys, OAuth credentials, remote models or cloud backend are required.\n');
const ignored = new Set((await read('.gitignore')).split(/\r?\n/).filter(Boolean));
ignored.add('*.tmp');
ignored.add('*.pid');
await put('.gitignore', [...ignored].join('\n') + '\n');
await put('metadata.json', JSON.stringify({
  name: 'Wet Paint Studio',
  description: 'Local-first WET-PAINT canon, map, scene art, character, miniature preview and Game Pack workbench.',
  requestFramePermissions: [],
  majorCapabilities: [
    'LOCAL_FIRST_STUDIO', 'AUTOMATED_CANON_SYNC', 'WET_PAINT_8X8_ENCOUNTER_MAP',
    'SCENE_ART_STUDIO', 'PIXEL_CARD_PNG', 'MINIATURE_WEBGL_PREVIEW_PNG_ONLY',
    'GAME_PACK_EXCHANGE', 'REVISION_HISTORY_AND_BACKUPS',
  ],
}, null, 2) + '\n');

const roadmap = [
  '# Wet Paint Studio — Roadmap and Verification',
  '',
  '## Source authority',
  '',
  '- Repository: ' + current.repo,
  '- Checked-out source branch: ' + current.branch,
  '- Source commit: ' + current.commit,
  '- Source commit date: ' + current.commitDate,
  '- Game version: ' + current.gameVersion,
  '- Source manifest SHA-256: ' + current.manifestSha256,
  '- Canon and read-only Story Bible / World Canon are generated from the checked-out WET-PAINT tree.',
  '- Studio edits generated snapshots only. The source game tree is never changed by Studio or the sync generator.',
  '',
  'The commit SHA is generated from Git at sync time; there is no manually maintained remote commit pin. Local source manifests and bundles are snapshots for one app build. A later game-source change reruns sync and creates a new snapshot plus a detailed diff report.',
  '',
  '## Tool status',
  '',
  '| Tool | Current WET-PAINT adaptation | Verified output / remaining limit |',
  '| --- | --- | --- |',
  '| Canon Browser and Character tools | Generated from current protagonist, cast, rules and canon source; character JSON remains Studio authoring data. | Local structured data and provenance. Character drafts are not silently written to game source. |',
  '| Map Studio | WET-PAINT 8×8 encounter editor is the default; generic map editor is retained separately. | Exports current coverTiles, exitTiles and enemy GridUnitDef data plus explicit studioExtensions for cells, terrain, obstacles, objectives and interactables. Current game runtime only consumes the first contract fields. |',
  '| Scene Art Studio | Manifest-selected layered vector source documents and candidate SVG/PNG package export. | Editable source stays separate from exports; human art approval and explicit promotion remain required. |',
  '| Pixel Card Studio | Portrait/card PNG with candidate asset metadata. | PNG output only; never auto-approved runtime art. |',
  '| Miniature Studio | Three.js local preview with PNG snapshot metadata. | PNG snapshot only. No GLB or GLTF export is implemented or claimed. |',
  '| Game Pack Hub | Structured Game Pack and reviewed ChangeSet exchange, source manifest/report export and stale-source guard. | Applying operations changes the Studio workspace only; manual source-control review is still required for game changes. |',
  '| Revision History & Backups | IndexedDB/localStorage, export/import, pre-restore safety snapshot and source-manifest provenance. | Backups from stale source manifests are retained for reference but rejected for restore. |',
  '',
  '## Production boundaries',
  '',
  '- No Gemini, Google AI Studio, paid model API, API key, OAuth or cloud backend is required.',
  '- Studio dependencies remain isolated under this package and do not enter the game runtime.',
  '- Exported graphics/maps/character JSON are candidates or authoring artefacts, not automatically accepted game assets.',
  '- Original Gemini illustrations remain immutable references. Rejected Koru vector art and rejected dither, stipple, engraving and threshold experiments remain outside runtime assets.',
  '- Terrain, objectives and interactables are preserved in map extension data. Enabling them in the game requires a separately reviewed runtime implementation; Studio will not claim they already work in-game.',
  '',
  '## Remaining work',
  '',
  '- Game runtime support for richer encounter map cells, terrain, objectives and interactables (the editor export preserves them; current game contract does not consume them).',
  '- Human visual review and explicit approval of Scene Art and any other generated artwork before production manifest promotion.',
  '- GLB/GLTF miniature mesh export is not implemented; current miniature output is a PNG snapshot.',
  '- Interactive browser acceptance remains a separate gate from automated test/build results.',
].join('\n') + '\n';
await put('docs/ROADMAP.md', roadmap);

const readme = [
  '# Wet Paint Studio',
  '',
  'Standalone local-first authoring and canon workbench for spiralviral/WET-PAINT. It runs from this folder with its own package and dependencies; no remote model service or API key is required.',
  '',
  '## Run locally',
  '',
  '    npm ci --legacy-peer-deps',
  '    npm run dev',
  '    npm test',
  '    npm run build',
  '',
  '## Canon sync',
  '',
  'The monorepo integration workflow checks out the current WET-PAINT integration tree, scans game source files, computes SHA-256 and UTF-8 byte-length entries, updates byte-for-byte read-only source snapshots and structured canon JSON, copies Story Bible / World Canon / the actual art manifest, and generates currentSource.ts plus source-sync-report.json. The report detects additions, removals, content changes, missing/stale snapshots, digest mismatches and invalid ArtId / scene-target references. No write operation targets game source.',
  '',
  '## Asset workflow',
  '',
  'All asset exports carry stable candidate IDs and source commit/manifest provenance. Candidate exports never edit the root art manifest or become accepted merely because export succeeds. Original Gemini images remain immutable references; rejected Koru vector and dither/stipple/engraving/threshold tests remain non-runtime.',
  '',
  'See docs/ROADMAP.md for current tool support and explicit limitations. Miniature Studio currently exports PNG snapshots only, not GLB/GLTF.',
].join('\n') + '\n';
await put('README.md', readme);
await put('docs/ASSET_WORKFLOW.md', [
  '# WET-PAINT Studio Asset Workflow', '',
  '## 1. Author', '',
  'Use a WET-PAINT target ID from the copied game art manifest for scene art. Use WET-PAINT Map Studio for 8×8 tactical layouts; generic maps remain available but are not WET-PAINT encounter exports. Pixel Card and Miniature tools are presentation/export tools, while Character Studio produces structured Studio-side records.', '',
  '## 2. Save editable source', '',
  'Keep native editable documents (for example sceneart JSON, wetmap JSON, character JSON and Game Pack JSON) separate from render exports. Local project documents preserve structure for revision.', '',
  '## 3. Export a candidate package', '',
  'PNG, SVG, encounter-map JSON, character JSON and Game Pack exports include stable candidate IDs where applicable and provenance linking them to the current WET-PAINT source manifest. The map export separates the currently consumed game contract (coverTiles, exitTiles, enemyUnits, grid size) from authoring extensions (per-cell terrain/obstacles, objectives and interactables).', '',
  '## 4. Review and promote deliberately', '',
  'Export does not approve art or change the root art manifest. Review visual quality at game scale, source/provenance, licensing and runtime compatibility. Only approved assets should be added through the separately reviewed root art-pipeline workflow.', '',
  'Miniature Studio renders with Three.js locally but currently exports a PNG snapshot only. It does not export GLB or GLTF meshes.', '',
  '## 5. Backup safety', '',
  'Full backups and automatic snapshots carry the exact source commit and source-manifest hash. A backup created from a stale source manifest is not restorable into the current canon workspace; the old archive remains a historical record rather than being silently reinterpreted.', '',
].join('\n') + '\n');

console.log(JSON.stringify({ source: current, package: pkg.name, roadmap: 'updated', assetWorkflow: 'written' }, null, 2));
