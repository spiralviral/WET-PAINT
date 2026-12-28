import type { CompanionId } from './companions';

export type EncounterMode = 'menu' | 'grid' | 'cards';

export interface GridTileDef {
  x: number;
  y: number;
  kind: 'floor' | 'cover' | 'exit' | 'wall';
  label?: string;
}

export interface GridUnitDef {
  id: string;
  name: string;
  team: 'player' | 'companion' | 'enemy';
  companionId?: CompanionId;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  nerve: number;
  maxNerve: number;
  move: number;
  range: number;
  damageMin: number;
  damageMax: number;
  role?: 'commander' | 'protector' | 'flanker' | 'interceptor' | 'breaker';
}

export interface CardDef {
  id: 'truth' | 'lie' | 'bluff' | 'threat' | 'silence';
  label: string;
  damage: number;
  costText: string;
  dangerNote: string;
  needsRoll?: boolean;
  target?: number;
  ashamedBonusDamage?: number;
}

export interface EnemyCardDef {
  id: string;
  label: string;
  text: string;
  damage: number;
  special?: 'heal_self';
}

export interface EncounterDef {
  id: 'ch1_police_fight' | 'test_grid_gallery' | 'test_card_better_milo';
  mode: EncounterMode;
  title: string;
  subtitle: string;
  location: string;
  clockLabel: string;
  summary: string;
  sceneryTip: string;
}

export const ENCOUNTER_DEFS: Record<EncounterDef['id'], EncounterDef> = {
  ch1_police_fight: {
    id: 'ch1_police_fight',
    mode: 'menu',
    title: 'The Police Arrive',
    subtitle: 'Menu scuffle · 19 Orison Quay',
    location: '19 Orison Quay · Doorway',
    clockLabel: '7:48 AM',
    summary: 'Strike (always lands), Talk, Look, Scene / Item, or Run against Civic Wardens More and Petrov.',
    sceneryTip: 'Rain bucket, jammed door latch, and pipe-knocking work without a roll.',
  },
  test_grid_gallery: {
    id: 'test_grid_gallery',
    mode: 'grid',
    title: 'Koru Koru Bellhouse Gallery',
    subtitle: '8×8 grid tactics · Cover +3 defence',
    location: 'Koru Koru Bellhouse Gallery',
    clockLabel: '11:20 PM',
    summary: 'Test set-piece: 8×8 floor, move 4, display cases grant +3 defence. Deputy Registrar Elias Ndlovu and two guards hold the exits.',
    sceneryTip: 'Cut the gallery breaker or topple a display case with no roll.',
  },
  test_card_better_milo: {
    id: 'test_card_better_milo',
    mode: 'cards',
    title: 'The Better Milo',
    subtitle: 'Card duel · 10 Resolve each',
    location: 'Aoife’s Breakfast Table',
    clockLabel: '9:15 AM',
    summary: 'Argument duel: Truth, Lie, Bluff (d20 vs 12), Threat, and Silence against the rested double.',
    sceneryTip: 'Notice he never sweats — works with no roll to cut his Resolve.',
  },
};

export const GRID_SIZE = 8;
export const GRID_MOVE_RANGE = 4;
export const COVER_DEFENSE_BONUS = 3;

/** 8×8 Koru Koru Bellhouse Gallery set piece map with display cases as cover (+3 defence). */
export const GALLERY_COVER_TILES: Array<{ x: number; y: number; label: string }> = [
  { x: 2, y: 2, label: 'Case' },
  { x: 5, y: 2, label: 'Case' },
  { x: 2, y: 5, label: 'Case' },
  { x: 5, y: 5, label: 'Case' },
  { x: 3, y: 4, label: 'Plinth' },
  { x: 4, y: 3, label: 'Plinth' },
];

export const GALLERY_EXIT_TILES: Array<{ x: number; y: number }> = [
  { x: 3, y: 0 },
  { x: 4, y: 0 },
];

export const GALLERY_ENEMY_UNITS: GridUnitDef[] = [
  {
    id: 'brant',
    name: 'Deputy Registrar Elias Ndlovu',
    team: 'enemy',
    role: 'commander',
    x: 4,
    y: 1,
    hp: 9,
    maxHp: 9,
    nerve: 6,
    maxNerve: 6,
    move: 4,
    range: 3,
    damageMin: 2,
    damageMax: 4,
  },
  {
    id: 'guard_a',
    name: 'Guard Tomas Adeyemi',
    team: 'enemy',
    role: 'protector',
    x: 1,
    y: 2,
    hp: 6,
    maxHp: 6,
    nerve: 4,
    maxNerve: 4,
    move: 4,
    range: 2,
    damageMin: 1,
    damageMax: 3,
  },
  {
    id: 'guard_b',
    name: 'Guard Amina Volkov',
    team: 'enemy',
    role: 'flanker',
    x: 6,
    y: 2,
    hp: 6,
    maxHp: 6,
    nerve: 4,
    maxNerve: 4,
    move: 4,
    range: 2,
    damageMin: 1,
    damageMax: 3,
  },
  {
    id: 'guard_c',
    name: 'Guard Ivo Mensah',
    team: 'enemy',
    role: 'interceptor',
    x: 1,
    y: 4,
    hp: 6,
    maxHp: 6,
    nerve: 4,
    maxNerve: 4,
    move: 4,
    range: 2,
    damageMin: 1,
    damageMax: 3,
  },
  {
    id: 'guard_d',
    name: 'Guard Leena Das',
    team: 'enemy',
    role: 'breaker',
    x: 6,
    y: 4,
    hp: 6,
    maxHp: 6,
    nerve: 4,
    maxNerve: 4,
    move: 4,
    range: 2,
    damageMin: 1,
    damageMax: 3,
  },
];

export const GALLERY_SCENERY_TRICKS = [
  {
    id: 'breaker_switch',
    label: 'Kill the gallery light breaker',
    detail: 'Drop half the hall into hard solid shadow.',
    effectText: 'No roll · −2 nerve to all guards & blinds Ndlovu’s next shot.',
  },
  {
    id: 'topple_case',
    label: 'Tip the empty display case',
    detail: 'Glass slams across the floorboards loud enough to wake the street.',
    effectText: 'No roll · −2 nerve to the nearest enemy & puts them off balance.',
  },
] as const;

/** Exact Card Duel numbers from story.md Part 2. */
export const MILO_CARDS: CardDef[] = [
  {
    id: 'truth',
    label: 'Truth',
    damage: 3,
    ashamedBonusDamage: 6,
    costText: '3 dmg (6 if ashamed) · −1 Composure',
    dangerNote: 'Danger: costs 1 Composure. Safe against Debt.',
  },
  {
    id: 'lie',
    label: 'Lie',
    damage: 4,
    costText: '4 dmg · +1 Debt · feeds the double',
    dangerNote: 'Danger: +1 Debt, and Better Milo recovers +1 Resolve on his reply.',
  },
  {
    id: 'bluff',
    label: 'Bluff',
    damage: 4,
    needsRoll: true,
    target: 12,
    costText: '4 dmg on d20 + Mouth vs 12 · else 0',
    dangerNote: 'Risky: animated d20 roll vs 12.',
  },
  {
    id: 'threat',
    label: 'Threat',
    damage: 2,
    costText: '2 dmg · Law −1',
    dangerNote: 'Danger: Law −1.',
  },
  {
    id: 'silence',
    label: 'Silence',
    damage: 0,
    costText: 'Blocks opponent’s next card completely',
    dangerNote: 'Safe: protects Composure & Resolve.',
  },
];

export const YUKIMED_TRUTHS = [
  'I painted over the Saltline Terraces hoardings and never asked who lived behind them.',
  'I haven’t been off the drink at all. Not even one full week.',
  'I kept talking last night because silence scares me more than lying.',
];

export const BETTER_MILO_CARDS: EnemyCardDef[] = [
  {
    id: 'eight_hours',
    label: 'Eight Hours Sleep',
    text: '“Look at my hands, Milo. Not a tremor. You promised her this.”',
    damage: 2,
  },
  {
    id: 'clean_hands',
    label: 'Clean Hands',
    text: '“I signed Okoye’s statement with a dry pen. Nobody screamed.”',
    damage: 3,
  },
  {
    id: 'nice_flowers',
    label: 'Nice Flowers',
    text: '“She laughed when I brought them. When did she last laugh at you?”',
    damage: 2,
    special: 'heal_self',
  },
  {
    id: 'ninety_days',
    label: 'Ninety Days',
    text: '“You wanted last night erased. I’m the eraser.”',
    damage: 3,
  },
];

export const OKOYE_CARDS: EnemyCardDef[] = [
  {
    id: 'order',
    label: 'Order',
    text: '“A deed is how a stranger proves a room is theirs. Without a record, who is allowed to belong?”',
    damage: 2,
  },
  {
    id: 'peace',
    label: 'Peace',
    text: '“The city will ask which records can be trusted. Fear will not wait for the answer.”',
    damage: 1,
  },
  {
    id: 'necessity',
    label: 'Necessity',
    text: '“You have proved what I signed. You have not made its correction painless.”',
    damage: 3,
  },
  {
    id: 'grief',
    label: 'Grief',
    text: '“I knew their names. I said them every night for a year. Then one night I missed one, and slept.”',
    damage: 2,
    special: 'heal_self',
  },
];

export const CARD_SCENERY_TRICK = {
  id: 'never_sweats',
  label: 'Point at his dry collar — he never sweats',
  detail: 'The room is ninety percent humidity. Real men shine like damp plaster.',
  effectText: 'No roll · −2 Resolve to the Better Milo.',
};

export const OKOYE_SCENERY_TRICK = {
  id: 'bell_roll_call',
  label: 'Point to the names waiting beneath the bell',
  detail: 'The roll continues below. The names are not an abstraction while people wait to hear them.',
  effectText: 'No roll · −2 Resolve to Okoye.',
};
