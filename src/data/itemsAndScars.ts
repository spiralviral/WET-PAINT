import type { PocketItem, ScarRecord } from '../types/game';

/** Part 3: Milo starts with five slots full of unconfessed lies, plus his morning hangover burden. */
export const STARTING_LIES: PocketItem[] = [
  {
    id: 'lie_room19',
    name: 'Lie: Studio at 19 Orison Quay',
    kind: 'lie',
    description: '“I’ve got a studio at 19 Orison Quay.” Holds one pocket until confessed to Nira.',
    droppable: false,
    slots: 1,
    source: 'Chapter 1',
  },
  {
    id: 'lie_brother',
    name: 'Lie: Kabir looked fine',
    kind: 'lie',
    description: '“I saw your brother. He looked fine.” Holds one pocket until confessed.',
    droppable: false,
    slots: 1,
    source: 'Chapter 2',
  },
  {
    id: 'lie_sober',
    name: 'Lie: Ninety days off drink',
    kind: 'lie',
    description: '“I’ve been off the drink for months.” Holds one pocket until confessed.',
    droppable: false,
    slots: 1,
    source: 'Chapter 3',
  },
  {
    id: 'lie_mural',
    name: 'Lie: Restored the flood mural',
    kind: 'lie',
    description: '“I restored the flood mural.” Holds one pocket until confessed.',
    droppable: false,
    slots: 1,
    source: 'Chapter 4',
  },
  {
    id: 'lie_disappear',
    name: 'Lie: Not the type who disappears',
    kind: 'lie',
    description: '“I’m not the type who disappears.” Holds one pocket until confessed.',
    droppable: false,
    slots: 1,
    source: 'Chapter 5',
  },
];

export const STARTING_BURDENS: PocketItem[] = [
  {
    id: 'burden_hangover',
    name: 'Hangover',
    kind: 'burden',
    description: 'Ashtray mouth, turning ceiling fan, ringing head. Clears with food, water, and rest.',
    droppable: false,
    slots: 1,
    source: 'Opening morning',
  },
];

export const OPENING_ITEMS: Record<string, PocketItem> = {
  bar_receipt: {
    id: 'item_bar_receipt',
    name: 'The Lattice Room receipt',
    kind: 'object',
    description: 'Damp thermal paper stamped at The Lattice Room. Shows what you drank and who signed below you.',
    droppable: true,
    slots: 1,
    source: 'Milo’s flat',
  },
  room_photos: {
    id: 'item_room_photos',
    name: 'Phone photos (4% battery)',
    kind: 'clue',
    description: 'Clear frames of the foundry mud, red-ink ledger page, and Deputy Registrar Elias Brant-Sato’s early Civic Police stamp.',
    droppable: true,
    slots: 1,
    source: '19 Orison Quay',
  },
  ledger_page: {
    id: 'item_ledger_page',
    name: 'Torn ledger page',
    kind: 'clue',
    description: 'Red ink on thin paper. Pulled from beneath Harish Kamat-Morales’s hand. Brant-Sato will kill to get it back.',
    droppable: true,
    slots: 1,
    source: '19 Orison Quay',
  },
  small_lie_note: {
    id: 'burden_all_fine',
    name: 'Burden: “All fine” text',
    kind: 'burden',
    description: 'You texted Dr. Anu Alvarez-Patel “all fine.” Small lies still sit heavy in your coat.',
    droppable: false,
    slots: 1,
    source: 'Milo’s flat',
  },
};

/** Exact Part 3 Scars table (d6 when Composure hits 0). */
export const SCAR_TABLE: Record<number, ScarRecord> = {
  1: {
    roll: 1,
    name: 'Split knuckles',
    costNow: 'Hands −1 until rest.',
    leaves: 'Hands +1 permanently.',
    handsDeltaNow: -1,
    handsDeltaPermanent: 1,
    activePenaltyLabel: 'Hands −1 until rest',
  },
  2: {
    roll: 2,
    name: 'Broken nose',
    costNow: 'Strangers are warier.',
    leaves: 'Drinkers at Philo Mensah-Lobo’s trust him.',
    waryStrangers: true,
    philoDrinkersTrust: true,
    activePenaltyLabel: 'Strangers wary (−1 mood)',
  },
  3: {
    roll: 3,
    name: 'Cracked rib',
    costNow: 'Legs −1 this chapter.',
    leaves: 'Composure +2 permanently.',
    legsDeltaChapter: -1,
    composureMaxDelta: 2,
    activePenaltyLabel: 'Legs −1 this chapter',
  },
  4: {
    roll: 4,
    name: 'Ringing ear',
    costNow: 'Misses one overheard clue.',
    leaves: 'Eye +1, he watches mouths.',
    missedClueNote: true,
    eyeDeltaPermanent: 1,
    activePenaltyLabel: 'Ringing ear',
  },
  5: {
    roll: 5,
    name: 'The shakes',
    costNow: 'Hands −1 until food and sleep.',
    leaves: 'Self +1 permanently.',
    handsDeltaNow: -1,
    selfDeltaPermanent: 1,
    activePenaltyLabel: 'Hands −1 until food & sleep',
  },
  6: {
    roll: 6,
    name: 'Blood in the eye',
    costNow: 'Strangers are warier.',
    leaves: 'Sees one hidden paint layer.',
    waryStrangers: true,
    hiddenLayerSeen: true,
    activePenaltyLabel: 'Strangers wary (−1 mood)',
  },
};

export function debtBurdenItem(index: number): PocketItem {
  return {
    id: `burden_debt_${index}`,
    name: `Burden: 5 Debt (#${index})`,
    kind: 'burden',
    description: 'Every 5 Debt counts as one more unconfessed lie and takes a pocket slot.',
    droppable: false,
    slots: 1,
    source: 'Accumulated Debt',
  };
}
