import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { GAME_VERSION, DIFFICULTY, TRAIT_META, SKILL_META, CITY_RULES, PART3_NOTES, REFRAIN,
  STARTING_WITNESSES, MAX_POCKETS, STARTING_TRUST, DEBT_PER_BURDEN, TRAIT_MIN, TRAIT_MAX,
  TRUST_MIN, TRUST_MAX } from '../game-source/src/data/rules';
import { STARTING_LIES, STARTING_BURDENS, OPENING_ITEMS, SCAR_TABLE } from '../game-source/src/data/itemsAndScars';
import { RELICS } from '../game-source/src/data/relics';
import { CANVASES } from '../game-source/src/data/canvases';
import { RUMOURS } from '../game-source/src/data/rumours';
import { THIRTIETH_CLUES } from '../game-source/src/data/thirtiethName';
import { COMPANION_PROFILES } from '../game-source/src/data/companions';
import { PROTAGONIST, CAST } from '../game-source/src/data/characters';
import { CITY_LOCATIONS, NIGHT_FACTIONS } from '../game-source/src/data/cityTime';
import { ENCOUNTER_DEFS, GRID_SIZE, GRID_MOVE_RANGE, COVER_DEFENSE_BONUS } from '../game-source/src/data/encountersData';
import { ENDINGS_IN_ORDER } from '../game-source/src/data/endings';
import { REPLAY_MODES } from '../game-source/src/data/replayModes';
import { FIVE_LIES } from '../game-source/src/data/alignmentAndJournal';

const studioRoot = path.resolve(process.argv[2] ?? 'tools/wet-paint-studio');
const canonDir = path.join(studioRoot, 'public/canon');
const sourceRoot = path.resolve('game-source');
const sourceCommitSha = 'f753b066f6d502480db6d16ee3e544b8461c1127';
const sourceBranch = 'work/okafor-scene-art-studio-v2';
const sourceCommitDate = '2026-12-28T23:48:17Z';
const sourceCommitMessage = 'canon: establish Milo Okafor and Veyra Quay as active story';

const sourceDefinitions = [
  ['public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md', 'Canonical Story Bible · Version 3.3'],
  ['docs/WORLD_CANON.md', 'Current WET-PAINT world canon'],
  ['src/types/game.ts', 'Game type contracts'],
  ['src/data/rules.ts', 'Core rules and starting values'],
  ['src/data/itemsAndScars.ts', 'Pockets, lies, burdens and scars'],
  ['src/data/relics.ts', 'Relics'],
  ['src/data/canvases.ts', 'Canvases'],
  ['src/data/rumours.ts', 'Rumours'],
  ['src/data/thirtiethName.ts', 'Thirtieth Name clues'],
  ['src/data/companions.ts', 'Companion profiles and rescue scenes'],
  ['src/data/characters.ts', 'Protagonist and cast'],
  ['src/data/cityTime.ts', 'Locations and night factions'],
  ['src/data/encountersData.ts', 'Encounter definitions and encounter cards'],
  ['src/data/endings.ts', 'Ending evaluation and epilogue'],
  ['src/data/replayModes.ts', 'Replay modes'],
  ['src/data/story.ts', 'Opening and Chapter 1 playable story graph'],
  ['src/data/chapter1Extended.ts', 'Extended Chapter 1 story graph'],
  ['src/data/chapters2to5.ts', 'Aggregated Chapters 2–5 story graph'],
  ['src/data/alignmentAndJournal.ts', 'Five lies, party and companion narrative rules'],
  ['src/data/chapterSeedVariations.ts', 'Seeded chapter variations and betrayal vignettes'],
  ['src/data/encounters.ts', 'Encounter construction and encounter helpers'],
  ['src/game/engine.ts', 'Core state transition engine'],
  ['src/game/alignmentLogic.ts', 'Alignment and lie logic'],
  ['src/game/canvasesLogic.ts', 'Canvas mechanics'],
  ['src/game/cityTimeLogic.ts', 'City movement and night phase'],
  ['src/game/companionLogic.ts', 'Companion behaviour and orders'],
  ['src/game/extraCombatEngine.ts', 'Grid and card encounter mechanics'],
  ['src/game/rng.ts', 'Deterministic random stream'],
  ['src/game/storage.ts', 'Save and migration implementation'],
  ['src/data/chapter2Nodes.ts', 'Chapter 2 playable story graph'],
  ['src/data/chapter3Nodes.ts', 'Chapter 3 playable story graph'],
  ['src/data/chapter4Nodes.ts', 'Chapter 4 playable story graph'],
  ['src/data/chapter5Nodes.ts', 'Chapter 5 playable story graph'],
  ['src/data/chapter5Betrayals.ts', 'Chapter 5 companion betrayal scenes'],
  ['src/data/chapterReactions.ts', 'Chapter 2–5 choice reaction text'],
  ['src/data/endingNodes.ts', 'Playable ending scenes'],
  ['src/data/directorLocationTables.ts', 'Procedural director location tables'],
  ['src/data/directorQuestions.ts', 'Procedural director questions'],
  ['src/data/saltlineResidents.ts', 'Saltline resident records and outcome flags'],
  ['src/game/cardDuelEngine.ts', 'Registrar and Better Milo card duel engine'],
  ['src/game/cardDuelRules.ts', 'Card duel rules and witness proof'],
  ['src/game/chapter5BetrayalEngine.ts', 'Chapter 5 betrayal resolution'],
  ['src/game/companionWarningEngine.ts', 'Companion warning system'],
  ['src/game/drainRescueCompanions.ts', 'Underdrain rescue companion rules'],
  ['src/game/drainRescueEngine.ts', 'Underdrain rescue state machine'],
  ['src/game/drainRescueTactics.ts', 'Underdrain grid pathing and tactical intent'],
  ['src/game/galleryEnemyTurn.ts', 'Gallery enemy turns'],
  ['src/game/galleryGridEngine.ts', 'Gallery grid encounter state machine'],
  ['src/game/galleryGridSupport.ts', 'Gallery grid support operations'],
  ['src/game/galleryGuardSetup.ts', 'Gallery guard setup'],
  ['src/game/galleryTactics.ts', 'Gallery tactical rules'],
  ['src/game/proceduralDirector.ts', 'Procedural story director'],
  ['src/game/seedVariationResolver.ts', 'Seed variation resolver'],
  ['src/types/chapter5Betrayals.ts', 'Chapter 5 betrayal type contracts'],
  ['src/types/drainRescue.ts', 'Underdrain rescue type contracts'],
  ['src/types/proceduralDirector.ts', 'Procedural director type contracts'],
  ['src/types/seedVariations.ts', 'Seed variation type contracts'],
] as const;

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
  fetchedAt: new Date().toISOString(),
  files: sourceFiles,
};
await writeFile(path.join(canonDir, 'source-hashes.json'), JSON.stringify(manifest, null, 2) + '\n');

const storyPaths = [
  'src/data/story.ts',
  'src/data/chapter1Extended.ts',
  'src/data/chapter2Nodes.ts',
  'src/data/chapter3Nodes.ts',
  'src/data/chapter4Nodes.ts',
  'src/data/chapter5Nodes.ts',
  'src/data/chapter5Betrayals.ts',
  'src/data/chapterReactions.ts',
  'src/data/endingNodes.ts',
];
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

console.log(JSON.stringify({
  sourceCommitSha, gameVersion: GAME_VERSION, sourceFiles: sourceFiles.length,
  snapshotCounts: Object.fromEntries(Object.entries(canon).filter(([, value]) => Array.isArray(value)).map(([key, value]) => [key, value.length])),
  playableBundleFiles: bundle.files.length,
  contractLines: contract.split('\n').length,
}, null, 2));
