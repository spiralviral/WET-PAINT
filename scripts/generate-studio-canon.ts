import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { compareSourceManifests, validateCanonReferences } from './studio-migration/canon-sync-core.mjs';
import path from 'node:path';

import { GAME_VERSION, DIFFICULTY, TRAIT_META, SKILL_META, CITY_RULES, PART3_NOTES, REFRAIN,
  STARTING_WITNESSES, MAX_POCKETS, STARTING_TRUST, DEBT_PER_BURDEN, TRAIT_MIN, TRAIT_MAX,
  TRUST_MIN, TRUST_MAX } from '../src/data/rules';
import { STARTING_LIES, STARTING_BURDENS, OPENING_ITEMS, SCAR_TABLE } from '../src/data/itemsAndScars';
import { RELICS } from '../src/data/relics';
import { CANVASES } from '../src/data/canvases';
import { RUMOURS } from '../src/data/rumours';
import { THIRTIETH_CLUES } from '../src/data/thirtiethName';
import { COMPANION_PROFILES } from '../src/data/companions';
import { PROTAGONIST, CAST } from '../src/data/characters';
import { CITY_LOCATIONS, NIGHT_FACTIONS } from '../src/data/cityTime';
import { ENCOUNTER_DEFS, GRID_SIZE, GRID_MOVE_RANGE, COVER_DEFENSE_BONUS, GALLERY_COVER_TILES, GALLERY_EXIT_TILES, GALLERY_ENEMY_UNITS, GALLERY_SCENERY_TRICKS } from '../src/data/encountersData';
import { ENDINGS_IN_ORDER } from '../src/data/endings';
import { REPLAY_MODES } from '../src/data/replayModes';
import { FIVE_LIES } from '../src/data/alignmentAndJournal';
import { DRAIN_RESCUE_LAYOUT } from '../src/game/drainRescueTactics';

const studioRoot = path.resolve(process.argv[2] ?? 'tools/wet-paint-studio');
const canonDir = path.join(studioRoot, 'public/canon');
const sourceRoot = path.resolve('.');
const git = (args: string[], fallback: string) => {
  try { return execFileSync('git', args, { cwd: sourceRoot, encoding: 'utf8' }).trim() || fallback; }
  catch { return fallback; }
};
const sourceCommitSha = git(['rev-parse', 'HEAD'], process.env.GITHUB_SHA || '0000000000000000000000000000000000000000');
const sourceBranch = git(['branch', '--show-current'], process.env.GITHUB_REF_NAME || 'working-tree');
const sourceCommitDate = git(['log', '-1', '--format=%cI'], new Date().toISOString());
const sourceCommitMessage = git(['log', '-1', '--format=%s'], 'WET-PAINT working tree sync');

async function collectSourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(path.join(sourceRoot, dir), { withFileTypes: true });
  const result: string[] = [];
  for (const entry of entries.sort((x, y) => x.name.localeCompare(y.name))) {
    const candidate = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await collectSourceFiles(candidate));
    else if (entry.isFile() && /\.tsx?$/.test(entry.name)) result.push(candidate);
  }
  return result;
}
const sourceDefinitions = [...new Set([
  ...await collectSourceFiles('src'),
  'public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md',
  'public/assets/aistudio/historical/Wet_Paint_story_bible_v3-milo-dsouza-kajal-bunder.md',
  'public/assets/art/manifest.json',
  'docs/WORLD_CANON.md',
  'package.json',
])].sort().map((sourcePath) => [
  sourcePath,
  sourcePath.startsWith('src/data/') ? 'Game data and story canon'
    : sourcePath.startsWith('src/types/') ? 'Game type contracts'
    : sourcePath.startsWith('src/game/') ? 'Game mechanics and save implementation'
    : sourcePath.startsWith('src/') ? 'Game source and UI contracts'
    : sourcePath.includes('/historical/') ? 'Historical reference; not active canon'
    : sourcePath === 'docs/WORLD_CANON.md' ? 'World canon'
    : sourcePath === 'public/assets/art/manifest.json' ? 'Production art target manifest'
    : sourcePath === 'package.json' ? 'Game package and dependency contract'
    : 'Canonical Story Bible · Version 3.3',
] as const);


await mkdir(canonDir, { recursive: true });
const previousManifestText = await readFile(path.join(canonDir, 'source-hashes.json'), 'utf8').catch(() => '');
let previousManifest: any = null;
try { previousManifest = previousManifestText ? JSON.parse(previousManifestText) : null; } catch { previousManifest = null; }
const previousSnapshotHashes: Record<string, string> = {};
for (const file of previousManifest?.files ?? []) {
  try {
    const bytes = await readFile(path.join(canonDir, 'source-files', file.path + '.txt'));
    previousSnapshotHashes[file.path] = createHash('sha256').update(bytes).digest('hex');
  } catch { /* missing snapshots are recorded as stale */ }
}
const sourceFiles = [];
for (const [sourcePath, domain] of sourceDefinitions) {
  const bytes = await readFile(path.join(sourceRoot, sourcePath));
  const content = bytes.toString('utf8');
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  sourceFiles.push({ path: sourcePath, sha256, byteLength: bytes.byteLength, domain });
  const snapshotPath = path.join(canonDir, 'source-files', sourcePath + '.txt');
  await mkdir(path.dirname(snapshotPath), { recursive: true });
  await writeFile(snapshotPath, bytes);
}
const manifest = {
  repo: 'spiralviral/WET-PAINT',
  sourceBranch,
  commitSha: sourceCommitSha,
  commitDate: sourceCommitDate,
  commitMessage: sourceCommitMessage,
  gameVersion: GAME_VERSION,
  manifestVersion: '1.3.0',
  files: sourceFiles,
};
const manifestText = JSON.stringify(manifest, null, 2) + '\n';
await writeFile(path.join(canonDir, 'source-hashes.json'), manifestText);
const sourceManifestSha256 = createHash('sha256').update(manifestText).digest('hex');
const syncDiff = compareSourceManifests(previousManifest?.files ?? [], sourceFiles, previousSnapshotHashes);

const storyPaths = ['src/data/story.ts', 'src/data/chapter1Extended.ts', 'src/data/chapters2to5.ts'];
const artManifest = JSON.parse(await readFile(path.join(sourceRoot, 'public/assets/art/manifest.json'), 'utf8'));
const gameTypesSource = await readFile(path.join(sourceRoot, 'src/types/game.ts'), 'utf8');
const artUnion = gameTypesSource.match(/export type ArtId =([\s\S]*?);/)?.[1] ?? '';
const validArtIds = new Set([...artUnion.matchAll(/'([^']+)'/g)].map((match) => match[1]));
const storySourceText = (await Promise.all(storyPaths.map((sourcePath) => readFile(path.join(sourceRoot, sourcePath), 'utf8')))).join('\n');
const assignedArtIds = new Set([...storySourceText.matchAll(/art:\s*'([^']+)'/g)].map((match) => match[1]));
const canonReferenceIssues = validateCanonReferences(artManifest, validArtIds, assignedArtIds);
if (canonReferenceIssues.length) throw new Error('Canon sync rejected invalid references: ' + canonReferenceIssues.join('; '));

const bundle = {
  kind: 'wet_paint_playable_story_source',
  schemaVersion: '1.1.0',
  sourceRepo: 'spiralviral/WET-PAINT',
  sourceBranch,
  sourceCommitSha,
  sourceCommitDate,
  gameVersion: GAME_VERSION,
  warning: 'Read-only source snapshot for review. These TypeScript files are not imported by the Studio runtime and are never edited by Studio.',
  files: await Promise.all(storyPaths.map(async (sourcePath) => ({
    path: sourcePath,
    content: await readFile(path.join(sourceRoot, sourcePath), 'utf8'),
  }))),
};
await writeFile(path.join(canonDir, 'playable-story-source.json'), JSON.stringify(bundle, null, 2) + '\n');

const meta = (sourceFile: string) => ({
  sourceFile,
  sourceCommit: sourceCommitSha,
  canonStatus: 'established' as const,
});
const withMeta = (sourceFile: string, record: object) => ({
  ...record,
  _meta: meta(sourceFile),
});
const plainCanvas = (canvas: (typeof CANVASES)[number]) => {
  const { isSeen: _isSeen, ...data } = canvas;
  return data;
};

const canon = {
  rules: {
    gameTitle: 'Wet Paint',
    setting: PROTAGONIST.city,
    repo: 'spiralviral/WET-PAINT',
    commitSha: sourceCommitSha,
    commitDate: sourceCommitDate,
    gameVersion: GAME_VERSION,
    refrain: REFRAIN,
    difficulty: DIFFICULTY,
    startingComposure: PROTAGONIST.maxComposure,
    maxPockets: MAX_POCKETS,
    debtPerBurden: DEBT_PER_BURDEN,
    startingTrust: STARTING_TRUST,
    trustRange: { min: TRUST_MIN, max: TRUST_MAX },
    traitRange: { min: TRAIT_MIN, max: TRAIT_MAX },
    startingWitnesses: STARTING_WITNESSES,
    gridSize: GRID_SIZE,
    gridMoveRange: GRID_MOVE_RANGE,
    coverDefenseBonus: COVER_DEFENSE_BONUS,
    cityRules: CITY_RULES,
    writingRules: PART3_NOTES,
    factions: NIGHT_FACTIONS.map((faction) => faction.name),
    cityTime: {
      slotsPerChapter: ['Morning', 'Afternoon', 'Night'],
      locationsPerChapter: CITY_LOCATIONS.length,
    },
  },
  traits: Object.entries(TRAIT_META).map(([id, item]) => withMeta('src/data/rules.ts', {
    id, ...item, min: TRAIT_MIN, max: TRAIT_MAX, start: 0,
  })),
  skills: Object.entries(SKILL_META).map(([id, item]) => withMeta('src/data/rules.ts', {
    id, ...item, startingBonus: PROTAGONIST.skills[id as keyof typeof PROTAGONIST.skills],
  })),
  scars: Object.values(SCAR_TABLE).map((scar) => withMeta('src/data/itemsAndScars.ts', {
    id: 'scar_' + scar.roll, ...scar,
  })),
  itemsAndLies: [...STARTING_LIES, ...STARTING_BURDENS, ...Object.values(OPENING_ITEMS)]
    .map((item) => withMeta('src/data/itemsAndScars.ts', item as unknown as Record<string, unknown>)),
  relics: RELICS.map((item) => withMeta('src/data/relics.ts', item)),
  canvases: CANVASES.map((item) => withMeta('src/data/canvases.ts', plainCanvas(item) as unknown as Record<string, unknown>)),
  rumours: RUMOURS.map((item) => withMeta('src/data/rumours.ts', item as unknown as Record<string, unknown>)),
  thirtiethClues: THIRTIETH_CLUES.map((item) => withMeta('src/data/thirtiethName.ts', item)),
  companions: Object.values(COMPANION_PROFILES).map((item) => withMeta('src/data/companions.ts', {
    id: item.id, name: item.name, role: item.role, startingTrust: PROTAGONIST.initialTrust[item.id],
    personality: item.personality, values: item.values, dislikes: item.dislikes,
    autonomousStyle: item.autonomousStyle, sharedMoveName: item.sharedMoveName,
  })),
  characters: [
    withMeta('src/data/characters.ts', {
      id: PROTAGONIST.id, name: PROTAGONIST.name, role: PROTAGONIST.role,
      note: PROTAGONIST.summary + ' Wants: ' + PROTAGONIST.wants + ' Needs: ' + PROTAGONIST.needs,
      age: PROTAGONIST.age, city: PROTAGONIST.city,
    }),
    ...CAST.map((item) => withMeta('src/data/characters.ts', {
      id: item.id, name: item.name, role: item.role, note: item.note,
    })),
  ],
  cityLocations: CITY_LOCATIONS.map((item) => withMeta('src/data/cityTime.ts', item as unknown as Record<string, unknown>)),
  chapters: FIVE_LIES.map((item) => withMeta('src/data/alignmentAndJournal.ts', {
    id: 'ch_' + item.chapter, number: item.chapter, title: item.shortTitle,
    lie: item.lieQuote, effect: item.effectText,
  })),
  encounters: Object.values(ENCOUNTER_DEFS).map((item) => withMeta('src/data/encountersData.ts', item as unknown as Record<string, unknown>)),
  endings: ENDINGS_IN_ORDER.map((item) => withMeta('src/data/endings.ts', item)),
  replayModes: REPLAY_MODES.map((item) => withMeta('src/data/replayModes.ts', item)),
};
await writeFile(path.join(canonDir, 'canon-snapshot.json'), JSON.stringify(canon, null, 2) + '\n');

const gameTypes = await readFile(path.join(sourceRoot, 'src/types/game.ts'), 'utf8');
function extractType(name: string) {
  const re = new RegExp('export type ' + name + ' =');
  const match = re.exec(gameTypes);
  if (!match) throw new Error('Missing game type: ' + name);
  const start = match.index;
  const end = gameTypes.indexOf(';', start) + 1;
  if (end <= start) throw new Error('Unterminated type: ' + name);
  return gameTypes.slice(start, end);
}
function extractInterface(name: string) {
  const start = gameTypes.indexOf('export interface ' + name + ' {');
  if (start < 0) throw new Error('Missing game interface: ' + name);
  let depth = 0;
  const open = gameTypes.indexOf('{', start);
  for (let i = open; i < gameTypes.length; i++) {
    if (gameTypes[i] === '{') depth++;
    if (gameTypes[i] === '}') depth--;
    if (depth === 0) return gameTypes.slice(start, i + 1);
  }
  throw new Error('Unterminated interface: ' + name);
}
const contract = [
  '// Generated from spiralviral/WET-PAINT src/types/game.ts at ' + sourceCommitSha + '.',
  '// Read-only subset required by Studio story proposal contracts.',
  extractType('TimeOfDay'),
  extractInterface('Traits'),
  extractInterface('TrustMap'),
  extractInterface('Flags'),
  extractType('ArtId'),
  extractType('PocketKind'),
  extractInterface('PocketItem'),
].join('\n\n') + '\n';
await writeFile(path.join(canonDir, 'contracts.d.ts'), contract);

await rm(path.join(canonDir, 'source-files'), { recursive: true, force: true });
for (const [sourcePath] of sourceDefinitions) {
  const bytes = await readFile(path.join(sourceRoot, sourcePath));
  const snapshotPath = path.join(canonDir, 'source-files', sourcePath + '.txt');
  await mkdir(path.dirname(snapshotPath), { recursive: true });
  await writeFile(snapshotPath, bytes);
}
await mkdir(path.join(canonDir, 'historical'), { recursive: true });
const historicalText = await readFile(path.join(sourceRoot, 'public/assets/aistudio/historical/Wet_Paint_story_bible_v3-milo-dsouza-kajal-bunder.md'), 'utf8');
await writeFile(path.join(canonDir, 'historical/Wet_Paint_story_bible_v3-milo-dsouza-kajal-bunder.md'),
  '> HISTORICAL — DO NOT USE AS ACTIVE CANON. Retained as immutable legacy reference.\n\n---\n\n' + historicalText);
await copyFile(path.join(sourceRoot, 'public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md'), path.join(canonDir, 'Wet_Paint_story_bible_3e81b42c.md'));
await copyFile(path.join(sourceRoot, 'docs/WORLD_CANON.md'), path.join(canonDir, 'WORLD_CANON.md'));
await mkdir(path.join(studioRoot, 'public/manifest'), { recursive: true });
await copyFile(path.join(sourceRoot, 'public/assets/art/manifest.json'), path.join(studioRoot, 'public/manifest/wet-paint-art-manifest.json'));
await writeFile(path.join(studioRoot, 'public/manifest/wet-paint-art-manifest.meta.json'), JSON.stringify({
  repository: 'spiralviral/WET-PAINT', path: 'public/assets/art/manifest.json',
  sourceCommitSha, sourceBranch, sourceManifestSha256,
}, null, 2) + '\n');

await writeFile(path.join(studioRoot, 'src/data/currentSource.ts'), [
  '// Generated from the checked-out WET-PAINT source tree.',
  'export const CURRENT_SOURCE = ' + JSON.stringify({
    repo: 'spiralviral/WET-PAINT', sourceBranch, sourceCommitSha, sourceCommitDate,
    sourceCommitMessage, gameVersion: GAME_VERSION, sourceManifestSha256,
    sourceManifestPath: 'public/canon/source-hashes.json',
  }, null, 2) + ' as const;',
  '',
].join('\n'));
await writeFile(path.join(studioRoot, 'src/data/encounterMapReference.ts'), [
  '// Generated read-only encounter reference. Source game files are never changed.',
  'export const ENCOUNTER_MAP_REFERENCE = ' + JSON.stringify({
    gridSize: GRID_SIZE, moveRange: GRID_MOVE_RANGE, coverDefenseBonus: COVER_DEFENSE_BONUS,
    coverTiles: GALLERY_COVER_TILES, exitTiles: GALLERY_EXIT_TILES,
    enemyUnits: GALLERY_ENEMY_UNITS, scenery: GALLERY_SCENERY_TRICKS,
    saltlineRescue: { encounterId: 'ch2_drain_rescue', ...DRAIN_RESCUE_LAYOUT },
    encounters: Object.values(ENCOUNTER_DEFS),
    protagonist: { id: PROTAGONIST.id, name: PROTAGONIST.name, role: PROTAGONIST.role, city: PROTAGONIST.city, maxComposure: PROTAGONIST.maxComposure },
    cast: CAST.map(({ id, name, role }) => ({ id, name, role })),
  }, null, 2) + ' as const;',
  '',
].join('\n'));

const characterDefaults = [
  {
    id: PROTAGONIST.id, name: PROTAGONIST.name, calling: PROTAGONIST.role,
    pigment: 'WET-PAINT canonical cast', faction: PROTAGONIST.city, level: 1,
    stats: PROTAGONIST.skills, hp: PROTAGONIST.maxComposure, maxHp: PROTAGONIST.maxComposure,
    ink: 10, maxInk: 10, armor: 0, traits: ['protagonist'],
    equipment: [], flaw: PROTAGONIST.wants, hook: PROTAGONIST.needs,
    notes: PROTAGONIST.summary + '\n' + PROTAGONIST.heritageNote,
    createdAt: new Date().toISOString(),
  },
  ...CAST.map((character) => ({
    id: character.id, name: character.name, calling: character.role,
    pigment: 'WET-PAINT canonical cast', faction: PROTAGONIST.city, level: 1,
    stats: {}, hp: 8, maxHp: 8, ink: 10, maxInk: 10, armor: 0,
    traits: [character.trustKey ? 'companion' : 'cast'],
    equipment: [], flaw: 'Not recorded in the game source.',
    hook: character.note, notes: character.heritageNote,
    createdAt: new Date().toISOString(),
  })),
];
await writeFile(path.join(studioRoot, 'src/data/wetPaintCharacterDefaults.ts'), [
  "import type { CharacterRecord } from '../types/wetpaint';",
  'export const WET_PAINT_CHARACTER_DEFAULTS: CharacterRecord[] = ' + JSON.stringify(characterDefaults, null, 2) + ';',
  '',
].join('\n'));
await writeFile(path.join(studioRoot, 'src/data/defaultCharacters.ts'), [
  "import { WET_PAINT_CHARACTER_DEFAULTS } from './wetPaintCharacterDefaults';",
  'export const DEFAULT_CHARACTERS = WET_PAINT_CHARACTER_DEFAULTS;',
  '',
].join('\n'));

const studioCanonPath = path.join(studioRoot, 'src/types/studioCanon.ts');
const studioCanonText = await readFile(studioCanonPath, 'utf8');
const withoutManualPins = studioCanonText.replace(/^export const PINNED_REPO_NAME[\s\S]*?export const PINNED_GAME_VERSION = [^\n]*\n/m, '');
await writeFile(studioCanonPath, [
  "import { CURRENT_SOURCE } from '../data/currentSource';",
  'export const PINNED_REPO_NAME = CURRENT_SOURCE.repo;',
  'export const PINNED_SOURCE_BRANCH = CURRENT_SOURCE.sourceBranch;',
  'export const PINNED_COMMIT_SHA = CURRENT_SOURCE.sourceCommitSha;',
  'export const PINNED_COMMIT_DATE = CURRENT_SOURCE.sourceCommitDate;',
  'export const PINNED_COMMIT_MESSAGE = CURRENT_SOURCE.sourceCommitMessage;',
  'export const PINNED_GAME_VERSION = CURRENT_SOURCE.gameVersion;',
  '',
  withoutManualPins,
].join('\n'));
await writeFile(path.join(studioRoot, 'src/data/canonSnapshot.ts'), [
  "import snapshot from '../../public/canon/canon-snapshot.json';",
  "import sourceHashesManifest from '../../public/canon/source-hashes.json';",
  "import { CURRENT_SOURCE } from './currentSource';",
  "import type { GamePackCanon, SourceFileHash } from '../types/studioCanon';",
  '',
  'export const PINNED_SOURCE_MANIFEST = sourceHashesManifest;',
  'export const PINNED_SOURCE_FILES: SourceFileHash[] = sourceHashesManifest.files.map((file: any) => ({ ...file }));',
  'export function getPinnedFileHash(filePath: string): string | undefined { return PINNED_SOURCE_FILES.find((file) => file.path === filePath)?.sha256; }',
  'export function createPinnedCanonSnapshot(): GamePackCanon { return structuredClone(snapshot) as GamePackCanon; }',
  'export const CANON_SOURCE_COMMIT = CURRENT_SOURCE.sourceCommitSha;',
  '',
].join('\n'));

const syncReport = {
  sourceCommitSha, sourceBranch, sourceFileCount: sourceFiles.length,
  ...syncDiff, invalidReferences: canonReferenceIssues,
  sourceManifestSha256, generatedAt: new Date().toISOString(),
};
await writeFile(path.join(canonDir, 'source-sync-report.json'), JSON.stringify(syncReport, null, 2) + '\n');


console.log(JSON.stringify({
  sourceCommitSha, gameVersion: GAME_VERSION, sourceFiles: sourceFiles.length,
  snapshotCounts: Object.fromEntries(Object.entries(canon).filter(([, value]) => Array.isArray(value)).map(([key, value]) => [key, value.length])),
  playableBundleFiles: bundle.files.length,
  contractLines: contract.split('\n').length,
}, null, 2));
