import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const canon = path.join(root, 'public/canon');
const historical = path.join(canon, 'historical/phase0-2026-12-28');
const commit = 'c3a57fe4af985257a34ead2bb203e521f340f823';
const commitDate = '2026-12-28T22:24:37Z';
const commitMessage = 'docs: reconcile audit snapshot with VTracer validation';
const sourceBranch = 'integration/studio-monorepo';

async function exists(file) { try { await readFile(file); return true; } catch { return false; } }
async function moveHistorical(file, name = path.basename(file)) {
  const from = path.join(canon, file);
  if (!(await exists(from))) return;
  const to = path.join(historical, name);
  await mkdir(path.dirname(to), { recursive: true });
  await rename(from, to);
  if (to.endsWith('.md')) {
    const old = await readFile(to, 'utf8');
    const banner = '> HISTORICAL RECORD — DO NOT USE AS CURRENT AUTHORITY. Retained for Phase 0 traceability only. Describes the frozen eef4a90e baseline and superseded Story Bible 3.3 snapshot.\n\n---\n\n';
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
await moveHistorical('WORLD_CANON.md', 'WORLD_CANON-v2.1-veyra-quay.md');
await moveHistorical('Wet_Paint_story_bible_3e81b42c.md', 'Wet_Paint_story_bible_v3.3.md');
await moveHistorical('source-hashes.json', 'source-hashes-v1.2-wet-v3.3.json');
await moveHistorical('playable-story-source.json', 'playable-story-source-v3.3.json');
await moveHistorical('contracts.d.ts', 'contracts-v3.3.d.ts');

await put('public/canon/historical/README.md', [
  '# Historical Studio canon material',
  '',
  'HISTORICAL RECORD — DO NOT USE AS CURRENT AUTHORITY.',
  '',
  'These files are preserved because they document the first Studio / Phase 0 production snapshot. They describe the frozen eef4a90e source baseline and superseded Story Bible 3.3 canon (Milo Okafor, 19 Orison Quay, Veyra Quay). The active WET-PAINT integration source uses Story Bible Version 3 (Milo D’Souza, 19 Tank Bunder, Kajal Bunder).',
  '',
  'Historical documents are not deleted, silently rewritten, or used as fixtures for current canon. Current provenance is defined only by source-hashes.json, canon-snapshot.json, playable-story-source.json, and the source commit named in those files.',
].join('\n') + '\n');
const bible = await readFile(path.resolve('game-source/public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md'));
await put('public/canon/Wet_Paint_story_bible_3e81b42c.md', bible);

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
  description: 'Local-first canon inspection and manual Game Pack exchange plus isolated tabletop authoring previews for WET-PAINT.',
  requestFramePermissions: [],
  majorCapabilities: ['LOCAL_FIRST_STUDIO', 'CANON_BROWSER', 'GAME_PACK_EXCHANGE', 'LOCAL_MAP_EDITOR', 'THREE_JS_MINIATURES'],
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
    "  { path: 'src/data/story.ts', scope: 'Opening nodes, Chapter 1 entry graph and reactions', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapter1Extended.ts', scope: 'Extended Chapter 1 scenes, inspections and dynamic text', indexedInPhase1Manifest: true },",
    "  { path: 'src/data/chapters2to5.ts', scope: 'Aggregated playable Chapter 2–5 nodes and reactions', indexedInPhase1Manifest: true },",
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
  .replace('(set in Veyra Quay)', '(set in Kajal Bunder)')
  .replace(/^.*WORLD_CANON\.md.*\n/m, '')
  .replace(/^.*PHASE0_ASSET_MANIFEST\.md.*\n/m, '')
  .replace(/^.*PHASE0_INTEGRATION_CONTRACT\.md.*\n/m, '')
  .replace('Room 19 · Orison Quay', '19 Tank Bunder')
  .replaceAll('Veyra Quay', 'Kajal Bunder')
  .replace('the read-only Story Bible, WORLD_CANON, Phase 0 asset manifest, Phase 0 integration contract, and playable-story-source bundle',
    'the read-only Story Bible Version 3 and commit-pinned playable-story-source bundle')
  .replace('Check names and locations against WORLD_CANON.', 'Check names and locations against the pinned Story Bible Version 3.')
  .replaceAll('WORLD_CANON', 'Story Bible Version 3'));

await edit('src/components/GamePackExportPanel.tsx', (raw) => {
  const startMarker = "onDownloadAsset('/canon/WORLD_CANON.md'";
  const startAt = raw.indexOf(startMarker);
  if (startAt >= 0) {
    const blockStart = raw.lastIndexOf('              <button', startAt);
    const phaseMarker = "onDownloadAsset('/canon/PHASE0_INTEGRATION_CONTRACT.md'";
    const phaseAt = raw.indexOf(phaseMarker, startAt);
    const blockEnd = raw.indexOf('              <button', phaseAt + phaseMarker.length);
    if (blockStart < 0 || phaseAt < 0 || blockEnd < 0) throw new Error('Could not isolate obsolete Phase 0 export buttons');
    raw = raw.slice(0, blockStart) + raw.slice(blockEnd);
  }
  return raw.replace(
    'Only the Game Pack / ChangeSet schema is importable; Story Bible, WORLD_CANON, and playable source bundle are references, never mutation patches.',
    'Only the Game Pack / ChangeSet schema is importable. The pinned Story Bible Version 3 and playable story source are read-only references.'
  );
});
await edit('src/components/GamePackHub.tsx', (raw) => raw.replaceAll('Orison Quay', 'Tank Bunder'));

const readme = [
  '# Wet Paint Studio', '',
  'Wet Paint Studio is a standalone, local-first canon inspection, validation and manual Game Pack exchange workbench for spiralviral/WET-PAINT, with separate local authoring previews.', '',
  '## Source and canon pin', '',
  '- Source repository: spiralviral/WET-PAINT (read-only)',
  '- Source branch: ' + sourceBranch,
  '- Source commit: ' + commit,
  '- Game version: 2',
  '- Current narrative source: Story Bible Version 3 — Milo D’Souza, 19 Tank Bunder, Kajal Bunder.',
  '- Manifest: public/canon/source-hashes.json — 28 current source files with SHA-256 and UTF-8 byte lengths.',
  '- Playable story bundle: public/canon/playable-story-source.json — the three aggregate story graph modules at the same commit.', '',
  'This is an exact point-in-time snapshot. Studio never follows a moving branch and never writes to or pushes to the game repository. A source change requires an explicit, reviewed re-pin.', '',
  '## Local setup', '',
  '    npm install',
  '    npm run dev', '',
  'Studio does not require Gemini, another AI provider, an API key, OAuth, a backend, a remote model, or a cloud service. There are no AI-provider SDK dependencies. Game runtime dependencies remain outside this standalone application.', '',
  '## Capabilities', '',
  '- Canon Browser over the pinned structured snapshot.',
  '- Game Pack export and strict JSON ChangeSet import validation.',
  '- Per-operation approval, revision history, and safety-snapshot backup restore.',
  '- Read-only Story Bible Version 3, playable story source and source-file provenance exports.',
  '- Isolated local map, encounter, character, miniature, wiki and rulebook previews.', '',
  'Generated or preview artwork is not automatically approved game art. Rejected Koru vector, dither, stipple, engraving and threshold experiments are not promoted into accepted game assets. Original Gemini images remain immutable references only.', '',
  '## Provenance and safety', '',
  'The app verifies all 28 local read-only source snapshots against the pinned SHA-256 digests and byte lengths. Old V3.3 / Phase 0 materials are retained under public/canon/historical/ and are excluded from current exports. The Game Pack validator restricts destination files, fields, schemas, prototype keys, executable content and stale source pins.', '',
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
  '| Phase 1.2 | Repaired; verification gate runs in CI | Re-pinned to current WET-PAINT integration source; canon generated from game modules; 28-file SHA-256 manifest; three-file playable story bundle; stale Phase 0 docs archived; import/export and backup contracts checked. |',
  '| Phase 2 | Proposed, not started | Parse aggregate StoryNode graph into a scene and choice editor with flag and ending reachability checks. |',
  '| Phase 3 | Deferred | Rebuild Map Studio and Encounter Builder around current WET-PAINT encounter data. |', '',
  '## Exact source pin', '',
  '- Repository: spiralviral/WET-PAINT',
  '- Branch: ' + sourceBranch,
  '- Commit: ' + commit,
  '- Commit date: ' + commitDate,
  '- Game version: 2',
  '- Current narrative: Story Bible Version 3.',
  '- Manifest: public/canon/source-hashes.json (28 entries).',
  '- Playable bundle: public/canon/playable-story-source.json (three aggregate story modules).', '',
  'The pinned source is deliberately immutable in the Studio workspace. Any later game revision requires a new source audit, regenerated manifest and separate review of canon differences. Historical V3.3 and Phase 0 materials remain under public/canon/historical/ and are not current authority.', '',
  '## Verification gate', '',
  'The WET-PAINT integration workflow runs dependency installation, Phase 1.2 contract tests, byte-for-byte SHA-256 and byte-length provenance checks, TypeScript, production build, and Chromium desktop/mobile smoke tests. Results and limitations are recorded in docs/STUDIO_MIGRATION_AUDIT.md in the parent WET-PAINT repository.',
].join('\n') + '\n';
await put('docs/ROADMAP.md', roadmap);
console.log(JSON.stringify({ root, sourceCommit: commit, historicalArchive: true }, null, 2));
