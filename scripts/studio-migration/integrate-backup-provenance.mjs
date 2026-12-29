import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const file = (relative) => path.join(root, relative);
const read = async (relative) => readFile(file(relative), 'utf8');
const write = async (relative, content) => writeFile(file(relative), content);
const lines = (...values) => values.join('\n');
function requirePatch(source, before, after, label) {
  if (!source.includes(before)) throw new Error('Source provenance migration: missing ' + label);
  return source.replace(before, after);
}

let types = await read('src/types/studioCanon.ts');
types = requirePatch(types, lines(
  'export interface BackupRecord {','  id: string;','  createdAt: string;','  reason: string;','  commitSha: string;'
), lines(
  'export interface BackupRecord {','  id: string;','  createdAt: string;','  reason: string;','  commitSha: string;','  sourceManifestSha256: string;'
), 'BackupRecord');
types = requirePatch(types, lines(
  'export interface StudioCanonState {','  baseCommitSha: string;','  gameVersion: number;'
), lines(
  'export interface StudioCanonState {','  baseCommitSha: string;','  sourceManifestSha256: string;','  gameVersion: number;'
), 'StudioCanonState');
types = requirePatch(types, lines(
  'export interface FullBackupArchive {','  archiveKind: \\'wet_paint_studio_backup\\';','  schemaVersion: string;','  repo: typeof PINNED_REPO_NAME;'
), lines(
  'export interface FullBackupArchive {','  archiveKind: \\'wet_paint_studio_backup\\';','  schemaVersion: string;','  repo: typeof PINNED_REPO_NAME;','  sourceManifestSha256: string;'
), 'FullBackupArchive');
await write('src/types/studioCanon.ts', types);

let db = await read('src/lib/studioDb.ts');
db = requirePatch(db,
  "import { createPinnedCanonSnapshot, PINNED_SOURCE_FILES } from '../data/canonSnapshot';",
  lines("import { createPinnedCanonSnapshot, PINNED_SOURCE_FILES } from '../data/canonSnapshot';",
        "import { CURRENT_SOURCE } from '../data/currentSource';"),
  'Studio DB current source import');
const normalizeStart = db.indexOf('function normalizeLoadedSourceFiles(');
const normalizeEnd = db.indexOf('export function createInitialCanonState()', normalizeStart);
if (normalizeStart < 0 || normalizeEnd < 0) throw new Error('Source snapshot normalizer not found.');
db = db.slice(0, normalizeStart) + lines(
  'function normalizeLoadedSourceFiles(state: StudioCanonState): StudioCanonState {',
  '  // Historical hashes and pins are provenance, not a migration target.',
  '  // Stale data is surfaced and blocked instead of silently rewritten to a newer source.',
  '  return state;',
  '}',
  ''
) + db.slice(normalizeEnd);
db = requirePatch(db, lines(
  '  return {',
  '    baseCommitSha: PINNED_COMMIT_SHA,',
  '    gameVersion: PINNED_GAME_VERSION,'
), lines(
  '  return {',
  '    baseCommitSha: PINNED_COMMIT_SHA,',
  '    sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,',
  '    gameVersion: PINNED_GAME_VERSION,'
), 'initial canon state provenance');
db = requirePatch(db, lines(
  '    repo: PINNED_REPO_NAME,',
  '    exportedAt: new Date().toISOString(),'
), lines(
  '    repo: PINNED_REPO_NAME,',
  '    sourceManifestSha256: state.sourceManifestSha256,',
  '    exportedAt: new Date().toISOString(),'
), 'backup export provenance');
db = requirePatch(db, '    const st = parsed.state;', lines(
  '    if (parsed.sourceManifestSha256 !== CURRENT_SOURCE.sourceManifestSha256) {',
  "      return { archive: null, error: 'Backup archive rejected: stale source manifest provenance.' };",
  '    }',
  '    const st = parsed.state;'
), 'archive stale-source rejection');
db = requirePatch(db, lines(
  "    if (typeof st.baseCommitSha !== 'string' || !COMMIT_SHA_RE.test(st.baseCommitSha)) {"
), lines(
  '    if (st.sourceManifestSha256 !== CURRENT_SOURCE.sourceManifestSha256) {',
  "      return { archive: null, error: 'Backup archive rejected: workspace source manifest is stale.' };",
  '    }',
  "    if (typeof st.baseCommitSha !== 'string' || !COMMIT_SHA_RE.test(st.baseCommitSha)) {"
), 'workspace stale-source rejection');
db = requirePatch(db, lines(
  '      repo: PINNED_REPO_NAME,',
  '      exportedAt:',
  "        typeof parsed.exportedAt === 'string' && parsed.exportedAt"
), lines(
  '      repo: PINNED_REPO_NAME,',
  '      sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,',
  '      exportedAt:',
  "        typeof parsed.exportedAt === 'string' && parsed.exportedAt"
), 'parsed archive provenance');
db = requirePatch(db, lines(
  '    commitSha: prev.baseCommitSha,',
  '    canon: structuredClone(prev.canon),'
), lines(
  '    commitSha: prev.baseCommitSha,',
  '    sourceManifestSha256: prev.sourceManifestSha256,',
  '    canon: structuredClone(prev.canon),'
), 'import safety snapshot provenance');
await write('src/lib/studioDb.ts', db);

let app = await read('src/App.tsx');
app = requirePatch(app,
  "import { loadWorkspace, makeId, saveWorkspace } from './lib/storage';",
  lines("import { loadWorkspace, makeId, saveWorkspace } from './lib/storage';",
        "import { CURRENT_SOURCE } from './data/currentSource';"),
  'App current source import');
app = app.replaceAll(lines('commitSha: prev.baseCommitSha,','        canon:'), lines(
  'commitSha: prev.baseCommitSha,',
  '        sourceManifestSha256: prev.sourceManifestSha256,',
  '        canon:'
));
app = requirePatch(app, lines(
  '  const handleRestoreBackup = (backup: BackupRecord) => {',
  '    setCanonState((prev) => {'
), lines(
  '  const handleRestoreBackup = (backup: BackupRecord) => {',
  '    if (backup.sourceManifestSha256 !== CURRENT_SOURCE.sourceManifestSha256) return;',
  '    setCanonState((prev) => {'
), 'App stale backup restore guard');
await write('src/App.tsx', app);

let history = await read('src/components/RevisionHistoryView.tsx');
history = requirePatch(history,
  "import { downloadTextFile } from '../lib/storage';",
  lines("import { downloadTextFile } from '../lib/storage';",
        "import { CURRENT_SOURCE } from '../data/currentSource';"),
  'Revision History current source import');
history = requirePatch(history,
  '  const [msg, setMsg] = useState<{ text: string; isError?: boolean } | null>(null);',
  lines('  const [msg, setMsg] = useState<{ text: string; isError?: boolean } | null>(null);',
        '  const isCurrentBackup = (backup: BackupRecord) => backup.sourceManifestSha256 === CURRENT_SOURCE.sourceManifestSha256;'),
  'Revision History freshness helper');
history = history.replace(
  /<button\s*\n\s*onClick=\{\(\) => \{\s*\n\s*onRestoreBackup\(linkedBackup\);/,
  '<button disabled={!isCurrentBackup(linkedBackup)} title={!isCurrentBackup(linkedBackup) ? "Stale WET-PAINT source snapshot" : "Restore backup"}\n                      onClick={() => {\n                        onRestoreBackup(linkedBackup);'
);
history = history.replace(
  /<button\s*\n\s*onClick=\{\(\) => \{\s*\n\s*onRestoreBackup\(bk\);/,
  '<button disabled={!isCurrentBackup(bk)} title={!isCurrentBackup(bk) ? "Stale WET-PAINT source snapshot" : "Restore backup"}\n                  onClick={() => {\n                    onRestoreBackup(bk);'
);
if (!history.includes('disabled={!isCurrentBackup(linkedBackup)}') || !history.includes('disabled={!isCurrentBackup(bk)}')) {
  throw new Error('Could not disable both linked and standalone restores for stale backups.');
}
history = history.replace(
  "{bk.id} · {bk.createdAt.slice(0, 19).replace('T', ' ')} · commit {bk.commitSha.slice(0, 8)}",
  "{bk.id} · {bk.createdAt.slice(0, 19).replace('T', ' ')} · commit {bk.commitSha.slice(0, 8)} · source {bk.sourceManifestSha256?.slice(0, 8) || 'legacy'}"
);
await write('src/components/RevisionHistoryView.tsx', history);

let packHub = await read('src/components/GamePackHub.tsx');
packHub = requirePatch(packHub,
  "import { validateAndDiffChangeSet } from '../lib/gamePackEngine';",
  lines("import { validateAndDiffChangeSet } from '../lib/gamePackEngine';",
        "import { CURRENT_SOURCE } from '../data/currentSource';"),
  'Game Pack source manifest import');
packHub = requirePatch(packHub,
`    return validateAndDiffChangeSet(
      rawImport,
      canonState.canon,
      canonState.sourceFiles,
      canonState.baseCommitSha,
      canonState.gameVersion
    );`,
`    const result = validateAndDiffChangeSet(
      rawImport,
      canonState.canon,
      canonState.sourceFiles,
      canonState.baseCommitSha,
      canonState.gameVersion
    );
    if (canonState.sourceManifestSha256 !== CURRENT_SOURCE.sourceManifestSha256) {
      return {
        ...result,
        canApply: false,
        isStaleRevision: true,
        staleReasons: [...result.staleReasons, 'The saved Studio workspace was created from a different source manifest. Reset to the current baseline before applying changes.'],
      };
    }
    return result;`, 'Game Pack stale source guard');
packHub = packHub.replace(
  'canonState.baseCommitSha, canonState.gameVersion]);',
  'canonState.baseCommitSha, canonState.gameVersion, canonState.sourceManifestSha256]);'
);
packHub = packHub.replace(
  'if (!analysis?.changeSet || selectedOps.length === 0) return;',
  'if (!analysis?.changeSet || selectedOps.length === 0 || canonState.sourceManifestSha256 !== CURRENT_SOURCE.sourceManifestSha256) return;'
);
await write('src/components/GamePackHub.tsx', packHub);

const provenanceTest = [
"import assert from 'node:assert/strict';",
"import { createHash } from 'node:crypto';",
"import { readFileSync } from 'node:fs';",
"import { CURRENT_SOURCE } from '../src/data/currentSource';",
"import { createPinnedCanonSnapshot, PINNED_SOURCE_FILES } from '../src/data/canonSnapshot';",
"",
"const manifestText = readFileSync('public/canon/source-hashes.json', 'utf8');",
"const manifest = JSON.parse(manifestText);",
"assert.equal(manifest.repo, 'spiralviral/WET-PAINT');",
"assert.equal(manifest.commitSha, CURRENT_SOURCE.sourceCommitSha);",
"assert.equal(manifest.sourceBranch, CURRENT_SOURCE.sourceBranch);",
"assert.equal(manifest.gameVersion, CURRENT_SOURCE.gameVersion);",
"assert.equal(createHash('sha256').update(manifestText).digest('hex'), CURRENT_SOURCE.sourceManifestSha256);",
"assert.equal(PINNED_SOURCE_FILES.length, manifest.files.length);",
"assert.ok(PINNED_SOURCE_FILES.length > 0);",
"for (const file of manifest.files as Array<{ path: string; sha256: string; byteLength: number }>) {",
"  const bytes = readFileSync('public/canon/source-files/' + file.path + '.txt');",
"  assert.equal(bytes.byteLength, file.byteLength, file.path + ' byte length');",
"  assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256, file.path + ' sha256');",
"  assert.match(file.sha256, /^[a-f0-9]{64}$/);",
"}",
"const bundle = JSON.parse(readFileSync('public/canon/playable-story-source.json', 'utf8'));",
"assert.equal(bundle.sourceCommitSha, CURRENT_SOURCE.sourceCommitSha);",
"assert.deepEqual(bundle.files.map((file: { path: string }) => file.path), ['src/data/story.ts', 'src/data/chapter1Extended.ts', 'src/data/chapters2to5.ts']);",
"const canon = createPinnedCanonSnapshot();",
"assert.equal(canon.characters[0].city, 'Veyra Quay');",
"assert.equal(canon.characters[0].name, 'Milo Okafor');",
"assert.ok(readFileSync('public/canon/Wet_Paint_story_bible_3e81b42c.md', 'utf8').includes('Milo Okafor'));",
"assert.ok(readFileSync('public/canon/historical/Wet_Paint_story_bible_v3-milo-dsouza-kajal-bunder.md', 'utf8').includes('HISTORICAL'));",
"const gameArtManifest = JSON.parse(readFileSync('../../public/assets/art/manifest.json', 'utf8'));",
"const studioArtManifest = JSON.parse(readFileSync('public/manifest/wet-paint-art-manifest.json', 'utf8'));",
"assert.deepEqual(studioArtManifest, gameArtManifest);",
"const syncReport = JSON.parse(readFileSync('public/canon/source-sync-report.json', 'utf8'));",
"assert.equal(syncReport.sourceManifestSha256, CURRENT_SOURCE.sourceManifestSha256);",
"assert.ok(Array.isArray(syncReport.addedFiles) && Array.isArray(syncReport.removedFiles) && Array.isArray(syncReport.changedFiles));",
"const pkg = JSON.parse(readFileSync('package.json', 'utf8'));",
"assert.equal(pkg.name, 'wet-paint-studio');",
"assert.ok(!Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some((name) => /gemini|@google\\\\/genai|@google\\\\/generative-ai|openai|anthropic/i.test(name)));",
"assert.ok(!JSON.stringify(JSON.parse(readFileSync('metadata.json', 'utf8'))).includes('GEMINI'));",
"assert.ok(!readFileSync('.env.example', 'utf8').includes('GEMINI_API_KEY'));",
"console.log('PASS: source manifest, byte-for-byte snapshots, dynamic source identity, active canon, historical reference and provider-free package.');",
""
].join('\n');
await write('tests/source-provenance-verify.ts', provenanceTest);

let phase1 = await read('tests/phase1-verify.ts');
phase1 = phase1.replace('assert.equal(PINNED_SOURCE_FILES.length, 15);', 'assert.ok(PINNED_SOURCE_FILES.length > 0);');
phase1 = phase1.replace('assert.equal(pack.manifest.files.length, 15);', 'assert.equal(pack.manifest.files.length, PINNED_SOURCE_FILES.length);');
await write('tests/phase1-verify.ts', phase1);

console.log('Integrated current-source provenance into snapshots, backups and restore workflow; rewrote source checks for dynamic manifest length.');
