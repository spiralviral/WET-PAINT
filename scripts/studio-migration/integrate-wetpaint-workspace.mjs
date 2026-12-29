import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const read = (name) => readFile(path.join(root, name), 'utf8');
const write = (name, data) => writeFile(path.join(root, name), data);

function patch(text, before, after, label) {
  if (!text.includes(before)) throw new Error('WET-PAINT adaptation anchor missing: ' + label);
  return text.replace(before, after);
}

function extractObjectProperty(source, marker, label) {
  const markerAt = source.indexOf(marker);
  const openAt = source.indexOf('{', markerAt);
  if (markerAt < 0 || openAt < 0) throw new Error('Could not find existing ' + label + ' configuration.');
  let depth = 0;
  let quote = '';
  let escaped = false;
  for (let index = openAt; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === "'" || char === '"' || char === '`') { quote = char; continue; }
    if (char === '{') depth += 1;
    if (char === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(openAt, index + 1);
    }
  }
  throw new Error('Unclosed existing ' + label + ' configuration.');
}

let defaults = await read('src/data/defaults.ts');
defaults = patch(defaults,
  "import { DEFAULT_CHARACTERS } from './defaultCharacters';",
  [
    "import { DEFAULT_CHARACTERS } from './defaultCharacters';",
    "import { DEFAULT_WET_PAINT_WIKI_NOTES } from './defaultWetPaintWikiNotes';",
    "import { DEFAULT_WET_PAINT_TIMELINE } from './defaultWetPaintTimeline';",
    "import { DEFAULT_WET_PAINT_RULEBOOKS } from './defaultWetPaintRulebook';",
    "import { DEFAULT_WET_PAINT_ENCOUNTER } from './defaultWetPaintEncounter';",
    "import { DEFAULT_WET_PAINT_SAVED_NAMES } from './defaultWetPaintSavedNames';",
  ].join('\n'), 'WET-PAINT workspace data imports');

const start = defaults.indexOf('export function createDefaultWorkspace(): StudioWorkspace {');
const returnStart = defaults.indexOf('  return {', start);
const returnEnd = defaults.indexOf('\n  };', returnStart);
if (start < 0 || returnStart < 0 || returnEnd < 0) throw new Error('Could not isolate workspace return object.');
const prefix = defaults.slice(0, returnStart);
if (!prefix.includes('const maps =')) throw new Error('Expected the source Studio map collection before the workspace return.');

const miniObject = extractObjectProperty(defaults, '    mini: {', 'Miniature');
const pixelObject = extractObjectProperty(defaults, '    pixel: {', 'Pixel Card');
const configs = [
  '  const mini: StudioWorkspace[\'mini\'] = ' + miniObject + ';',
  '  const pixel: StudioWorkspace[\'pixel\'] = ' + pixelObject + ';',
  "  mini.name = DEFAULT_CHARACTERS[0]?.name || 'Milo Okafor';",
  "  mini.accentColor = '#E01616';",
  "  mini.baseColor = '#FFFFFF';",
  "  mini.cloakColor = '#000000';",
  "  pixel.name = DEFAULT_CHARACTERS[0]?.name || 'Milo Okafor';",
  "  pixel.subtitle = 'Painter and sometime sign-writer · Veyra Quay';",
  "  pixel.pigmentColor = '#E01616';",
  "  pixel.cloakColor = '#000000';",
].join('\n');

const result = [
  '  return {',
  '    version: 1, system: DEFAULT_SYSTEM, maps, activeMapId: maps[0].id,',
  "    characters: DEFAULT_CHARACTERS, activeCharacterId: DEFAULT_CHARACTERS[0]?.id || 'milo',",
  '    bestiary: DEFAULT_BESTIARY, encounter: DEFAULT_WET_PAINT_ENCOUNTER,',
  '    rulebooks: DEFAULT_WET_PAINT_RULEBOOKS, activeRulebookId: DEFAULT_WET_PAINT_RULEBOOKS[0].id,',
  '    wikiNotes: DEFAULT_WET_PAINT_WIKI_NOTES, activeWikiNoteId: DEFAULT_WET_PAINT_WIKI_NOTES[0].id,',
  '    timeline: DEFAULT_WET_PAINT_TIMELINE, mini, pixel,',
  '    savedNames: DEFAULT_WET_PAINT_SAVED_NAMES,',
  "    diceScript: ['output 1d20 + 3 named \"Mouth check vs Normal 12\"', 'output 2d6 named \"Stranger mood\"', 'output 1d6 named \"Scar check\"'].join(String.fromCharCode(10)),",
  '    diceHistory: [],',
  '  };',
].join('\n');

defaults = prefix + configs + '\n' + result + defaults.slice(returnEnd + '\n  };'.length);
await write('src/data/defaults.ts', defaults);

let characters = await read('src/components/CharacterStudio.tsx');
const constantsStart = characters.indexOf('const FIRST_NAMES =');
const componentStart = characters.indexOf('export const CharacterStudio');
if (constantsStart < 0 || componentStart < 0 || componentStart < constantsStart) {
  throw new Error('Character generator block not found.');
}
const draftFactory = [
  "function createCharacterDraft(system: SystemConfig, suffix = ''): CharacterRecord {",
  "  const calling = system.callings[0] || 'Studio-only cast draft';",
  "  const faction = system.factions[0] || 'Veyra Quay';",
  '  return {',
  "    id: makeId('char'), name: 'New WET-PAINT cast draft' + suffix,",
  "    calling, pigment: system.pigments[0]?.name || 'Black', faction, level: 1,",
  '    stats: {}, hp: 0, maxHp: 0, ink: 0, maxInk: 0, armor: 0,',
  "    traits: ['studio-only draft'], equipment: [],",
  "    flaw: 'Not established in active game canon.',",
  "    hook: 'Add a canon-backed role or story connection before proposing this record.',",
  "    notes: 'Studio-only authoring draft. This record does not add a character to WET-PAINT source or active canon. The game does not use character levels, Ink, or Armor as generic RPG statistics.',",
  '    createdAt: new Date().toISOString().slice(0, 10),',
  '  };',
  '}',
  '',
  '',
].join('\n');
characters = characters.slice(0, constantsStart) + draftFactory + characters.slice(componentStart);
characters = patch(characters,
  'const c = generateRandomCharacter(system, active?.level || 1);',
  'const c = createCharacterDraft(system);',
  'new cast draft');
characters = patch(characters,
  'const party = [1, 2, 3, 4].map(() => generateRandomCharacter(system, 1));',
  "const party = [1, 2, 3, 4].map((index) => createCharacterDraft(system, ' ' + (index + 1)));",
  'four cast drafts');
characters = characters.replaceAll('New Random', 'New Studio Draft').replaceAll('Roll Party (4)', 'Add 4 Cast Drafts');
characters = characters.replace('Instant character sheet & party generator', 'Canonical WET-PAINT cast; new entries are Studio-only drafts');
characters = characters.replace('Character Sheet</h1>', 'Character / Cast Record</h1>');
characters = characters.replace('<div className="text-xs font-medium text-graphite">HP</div>', '<div className="text-xs font-medium text-graphite">Composure display · protagonist only</div>');
characters = characters.replace('<div className="text-xs font-medium text-graphite">Wet Ink</div>', '<div className="text-xs font-medium text-graphite">Ink · not a WET-PAINT game stat</div>');
characters = characters.replace('<div className="text-xs font-medium text-graphite">Armor</div>', '<div className="text-xs font-medium text-graphite">Armor · Studio-only</div>');
characters = characters.replace('                Level', '                Studio tier · not a game level');
await write('src/components/CharacterStudio.tsx', characters);

let pixel = await read('src/components/PixelCardStudio.tsx');
pixel = patch(pixel,
  "const HAIR_SWATCHES = ['#22252b', '#5c3c24', '#a16207', '#b91c1c', '#1e3a8a', '#94a3b8'];",
  "const HAIR_SWATCHES = ['#000000', '#242424', '#555555', '#FFFFFF'];",
  'WET-PAINT noir hair palette');
pixel = patch(pixel,
  "const PIGMENT_SWATCHES = ['#1D4ED8', '#C83E2B', '#C28218', '#1F6E52', '#1E242B', '#7C3AED'];",
  "const PIGMENT_SWATCHES = ['#000000', '#FFFFFF', '#E01616'];",
  'WET-PAINT accent palette');
pixel = pixel.replace('32x32 pixel portrait', '32x32 WET-PAINT noir cast portrait');
await write('src/components/PixelCardStudio.tsx', pixel);

let miniControls = await read('src/components/MiniatureStudioControls.tsx');
miniControls = miniControls.replace(
  '{FINISH_PARAMS[mini.finish].label} · Drag to orbit · Scroll to zoom',
  '{FINISH_PARAMS[mini.finish].label} · WET-PAINT concept preview · PNG snapshot only · Drag to orbit'
);
miniControls = miniControls.replaceAll('Export PNG', 'Export PNG Snapshot');
await write('src/components/MiniatureStudioControls.tsx', miniControls);

let app = await read('src/App.tsx');
const tick = String.fromCharCode(96);
const dollar = '$';
const oldPixel = 'pixel: { ...ws.pixel, name: c.name, subtitle: ' + tick + dollar + '{c.calling} · ' + dollar + '{c.pigment}' + tick + ' }';
const newPixel = "pixel: { ...ws.pixel, name: c.name, subtitle: c.calling + ' · Veyra Quay', pigmentColor: '#E01616', cloakColor: '#000000' }";
app = patch(app, oldPixel, newPixel, 'Character to Pixel Card transfer');
app = app.replace('mini: { ...ws.mini, name: c.name }', 'mini: { ...ws.mini, name: c.name }');
await write('src/App.tsx', app);

console.log('Applied WET-PAINT source-backed defaults; preserved current Studio Miniature/Pixel enum configs and labelled non-canon cast drafts.');
