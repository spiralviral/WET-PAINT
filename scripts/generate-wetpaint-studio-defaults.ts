import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { GAME_VERSION, DIFFICULTY, TRAIT_META, SKILL_META, CITY_RULES, PART3_NOTES, REFRAIN, STARTING_WITNESSES, MAX_POCKETS, DEBT_PER_BURDEN } from '../src/data/rules';
import { PROTAGONIST, CAST } from '../src/data/characters';
import { CITY_LOCATIONS, NIGHT_FACTIONS } from '../src/data/cityTime';
import { FIVE_LIES } from '../src/data/alignmentAndJournal';
import { GALLERY_ENEMY_UNITS, GRID_SIZE, GRID_MOVE_RANGE, COVER_DEFENSE_BONUS } from '../src/data/encountersData';
const studio = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const source = JSON.parse(await readFile(path.join(studio, 'public/canon/source-hashes.json'), 'utf8'));
const updatedAt = source.commitDate.slice(0, 10);
async function put(name: string, data: string) {
  const target = path.join(studio, 'src/data', name);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
}
function moduleFile(imports: string[], declaration: string) { return [...imports, declaration, ''].join('\n'); }

const system = {
  gameTitle: 'WET-PAINT',
  tagline: 'Noir narrative investigation and tactical encounters in Veyra Quay.',
  coreRoll: 'd20 + skill vs 8 / 12 / 16; 2d6 stranger mood; d6 Scar checks.',
  attributes: [...Object.values(TRAIT_META).map(x => x.label), ...Object.values(SKILL_META).map(x => x.label)],
  pools: [
    { name: 'Composure', base: PROTAGONIST.maxComposure, maxLabel: 'Composure' },
    { name: 'Witnesses', base: STARTING_WITNESSES, maxLabel: 'Witnesses' },
    { name: 'Pockets', base: MAX_POCKETS, maxLabel: 'Slots' },
    { name: 'Debt', base: 0, maxLabel: 'Debt' },
  ],
  pigments: [
    { name: 'Black', hex: '#000000', domain: 'Ink and shadow' },
    { name: 'Paper White', hex: '#FFFFFF', domain: 'Paper and exposed evidence' },
    { name: 'Signal Red', hex: '#E01616', domain: 'Blood, magic, Aoife and lies' },
  ],
  callings: [...new Set([PROTAGONIST.role, ...CAST.map(x => x.role)])],
  factions: NIGHT_FACTIONS.map(x => x.name),
  rulesNotes: [...CITY_RULES, ...PART3_NOTES, REFRAIN].join('\n\n'),
  sourceUrl: 'https://github.com/spiralviral/WET-PAINT',
};
await put('defaultSystem.ts', moduleFile(["import type { SystemConfig } from '../types/wetpaint';"],
  'export const DEFAULT_SYSTEM: SystemConfig = ' + JSON.stringify(system, null, 2) + ';'));

const characters = [
  {
    id: PROTAGONIST.id, name: PROTAGONIST.name, calling: PROTAGONIST.role,
    pigment: 'Black / Paper White / Signal Red', faction: PROTAGONIST.city, level: 1,
    stats: { Eye: PROTAGONIST.skills.eye, Mouth: PROTAGONIST.skills.mouth, Hands: PROTAGONIST.skills.hands, Legs: PROTAGONIST.skills.legs },
    hp: PROTAGONIST.maxComposure, maxHp: PROTAGONIST.maxComposure, ink: 0, maxInk: 0, armor: 0,
    traits: Object.entries(PROTAGONIST.initialTrust).map(([id, value]) => id + ' trust ' + value),
    equipment: [], flaw: PROTAGONIST.wants, hook: PROTAGONIST.needs,
    notes: PROTAGONIST.summary + '\n\n' + PROTAGONIST.heritageNote + '\n\nStudio-only sheet mapping: generic HP mirrors starting Composure. Ink and Armor are not game stats.',
    createdAt: updatedAt,
  },
  ...CAST.map(x => ({
    id: x.id, name: x.name, calling: x.role, pigment: 'Black / Paper White / Signal Red',
    faction: PROTAGONIST.city, level: 1, stats: {}, hp: 0, maxHp: 0, ink: 0, maxInk: 0, armor: 0,
    traits: [x.trustKey ? 'companion' : 'cast'], equipment: [],
    flaw: 'No canonical combat value recorded.', hook: x.note,
    notes: x.heritageNote + '\n\nNo unrecorded combat statistics are inferred.',
    createdAt: updatedAt,
  })),
];
await put('defaultCharacters.ts', moduleFile(["import type { CharacterRecord } from '../types/wetpaint';"],
  'export const DEFAULT_CHARACTERS: CharacterRecord[] = ' + JSON.stringify(characters, null, 2) + ';'));

const roleMap: Record<string, 'Skirmisher' | 'Brute' | 'Artillery' | 'Controller' | 'Swarm' | 'Boss'> = {
  commander: 'Boss', protector: 'Brute', flanker: 'Skirmisher', interceptor: 'Controller', breaker: 'Brute',
};
const bestiary = GALLERY_ENEMY_UNITS.map(x => ({
  id: 'wp_' + x.id, name: x.name, role: roleMap[x.role || 'protector'],
  pigment: 'Black / Paper White / Signal Red', faction: 'Civic Police · Global Civic Registry',
  threat: Math.max(1, Math.ceil((x.hp + x.nerve) / 5)), crLabel: 'WET-PAINT grid unit',
  hp: x.hp, armor: 0, attack: x.damageMin + '–' + x.damageMax + ' damage',
  special: 'Source values: nerve ' + x.nerve + ', move ' + x.move + ', range ' + x.range + '. Threat is a Studio sorting hint only.',
}));
await put('defaultBestiary.ts', moduleFile(["import type { BestiaryEntry } from '../types/wetpaint';"],
  'export const DEFAULT_BESTIARY: BestiaryEntry[] = ' + JSON.stringify(bestiary, null, 2) + ';'));

const wiki = [
  { id: 'wp_note_milo', title: PROTAGONIST.name, category: 'Character', tags: ['canonical','protagonist'],
    content: [PROTAGONIST.role, PROTAGONIST.summary, PROTAGONIST.wants, PROTAGONIST.needs, PROTAGONIST.heritageNote].join('\n\n'), updatedAt },
  ...CAST.map(x => ({ id: 'wp_note_cast_' + x.id, title: x.name, category: 'Character',
    tags: ['canonical', x.trustKey ? 'companion' : 'cast'], content: [x.role, x.note, x.heritageNote].join('\n\n'), updatedAt })),
  ...CITY_LOCATIONS.map(x => ({ id: 'wp_note_location_' + x.id, title: x.name, category: 'Location',
    tags: ['canonical','Veyra Quay'], content: [x.shortRole, x.dangerNote, x.goodRollText, x.badRollText].join('\n\n'), updatedAt })),
  ...NIGHT_FACTIONS.map(x => ({ id: 'wp_note_faction_' + x.id, title: x.name, category: 'Faction',
    tags: ['canonical','night faction'], content: [x.goodText, x.badText, x.goodLabel, x.badLabel].join('\n\n'), updatedAt })),
  { id: 'wp_note_rules', title: 'Core WET-PAINT rules', category: 'Rule', tags: ['canonical','rules'],
    content: [...CITY_RULES, ...PART3_NOTES, REFRAIN].join('\n\n'), updatedAt },
];
await put('defaultWetPaintWikiNotes.ts', moduleFile(["import type { WikiNote } from '../types/wetpaint';"],
  'export const DEFAULT_WET_PAINT_WIKI_NOTES: WikiNote[] = ' + JSON.stringify(wiki, null, 2) + ';'));

const timeline = FIVE_LIES.map(x => ({
  id: 'wp_timeline_chapter_' + x.chapter, era: 'WET-PAINT · Veyra Quay',
  dateLabel: 'Chapter ' + x.chapter, title: x.shortTitle,
  summary: x.lieQuote + ' ' + x.effectText, linkedNoteTitle: PROTAGONIST.city,
}));
await put('defaultWetPaintTimeline.ts', moduleFile(["import type { TimelineEvent } from '../types/wetpaint';"],
  'export const DEFAULT_WET_PAINT_TIMELINE: TimelineEvent[] = ' + JSON.stringify(timeline, null, 2) + ';'));

const rulebook = {
  id: 'wp_rules_reference', title: 'WET-PAINT · Rules and Canon Reference',
  subtitle: PROTAGONIST.name + ' · ' + PROTAGONIST.city + ' · Game version ' + GAME_VERSION,
  theme: 'archival', twoColumn: true, updatedAt,
  markdown: [
    '# WET-PAINT', '',
    'A noir narrative investigation and tactical game set in ' + PROTAGONIST.city + '. The protagonist is ' + PROTAGONIST.name + ', ' + PROTAGONIST.role + '.',
    '', '## Core checks', '',
    'Risky checks use d20 + relevant skill against Easy ' + DIFFICULTY.easy + ', Normal ' + DIFFICULTY.normal + ', Hard ' + DIFFICULTY.hard + '. Stranger mood uses 2d6; Scar checks use d6.',
    '', '## Traits and skills', '',
    ...Object.values(TRAIT_META).map(x => '- **' + x.label + '** — ' + x.lowLabel + ' / ' + x.highLabel),
    ...Object.values(SKILL_META).map(x => '- **' + x.label + '** — ' + x.note),
    '', '## Resources', '',
    'Starting Composure: ' + PROTAGONIST.maxComposure + '. Witnesses: ' + STARTING_WITNESSES + '. Pocket capacity: ' + MAX_POCKETS + '. Debt per burden: ' + DEBT_PER_BURDEN + '.',
    '', '## Canon rules', '', ...CITY_RULES, '', ...PART3_NOTES, '', '**Refrain:** ' + REFRAIN,
    '', '## Tactical encounters', '',
    'The game uses ' + GRID_SIZE + '×' + GRID_SIZE + ' encounter grids, movement range ' + GRID_MOVE_RANGE + ', and cover defence +' + COVER_DEFENSE_BONUS + '.',
  ].join('\n'),
};
await put('defaultWetPaintRulebook.ts', moduleFile(["import type { RulebookDoc } from '../types/wetpaint';"],
  'export const DEFAULT_WET_PAINT_RULEBOOKS: RulebookDoc[] = ' + JSON.stringify([rulebook], null, 2) + ';'));

const encounter = { partySize: 3, partyTier: 1, slots: GALLERY_ENEMY_UNITS.slice(0, 3).map(x => ({ entryId: 'wp_' + x.id, qty: 1 })) };
await put('defaultWetPaintEncounter.ts', moduleFile(["import type { StudioWorkspace } from '../types/wetpaint';"],
  "export const DEFAULT_WET_PAINT_ENCOUNTER: StudioWorkspace['encounter'] = " + JSON.stringify(encounter, null, 2) + ';'));
const saved = [...new Set([PROTAGONIST.name, ...CAST.map(x => x.name), ...CITY_LOCATIONS.map(x => x.name), ...NIGHT_FACTIONS.map(x => x.name)])];
await put('defaultWetPaintSavedNames.ts', moduleFile([], 'export const DEFAULT_WET_PAINT_SAVED_NAMES: string[] = ' + JSON.stringify(saved, null, 2) + ';'));
console.log(JSON.stringify({ sourceCommit: source.commitSha, characters: characters.length, enemies: bestiary.length, wikiNotes: wiki.length, timeline: timeline.length }));
