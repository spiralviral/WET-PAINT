import type { PoliceRoute, StoryNode } from '../types/game';
import { CHAPTER_1_EXTENDED_NODES, CHAPTER_1_EXTENDED_REACTIONS } from './chapter1Extended';
import { CHAPTER_2_TO_5_NODES, CHAPTER_2_TO_5_REACTIONS } from './chapters2to5';
import { OPENING_ITEMS } from './itemsAndScars';

export const SEED_POOLS = {
  zoyaParty: ['wedding', 'wake', 'film wrap'] as const,
  policeRoute: ['stairs', 'roof', 'both'] as const,
  receiptDrink: ['three cheap rums and soda', 'two warm whiskies', 'a double gin and lime', 'four quarters of country cane'],
  receiptPartner: ['Inez Lobo-Kim, the sign-painter', 'a clerk who forgot his surname', 'Dara Imani-Costa from the dock gate', 'nobody willing to sign clear'],
};

export function routeDescription(route: PoliceRoute): string {
  if (route === 'stairs') {
    return 'Heavy boots climb the iron stairwell below. Both Civic Wardens come up the front way.';
  }
  if (route === 'roof') {
    return 'Sheet metal pops on the roof terrace. They dropped down from the water tank.';
  }
  return 'Boots on the stairs and shadows along the parapet above. They split the landing.';
}

export const OPENING_NODES: Record<string, StoryNode> = {
  ch1_flat: {
    id: 'ch1_flat',
    chapter: 1,
    title: 'Chapter 1: Room 19',
    location: 'Milo’s flat',
    timeOfDay: 'Morning',
    clockLabel: '7:00 AM',
    art: 'flat_fan',
    lines: [
      {
        id: 'cap_1',
        kind: 'caption',
        text: 'My tongue is an ashtray left out in the rain. The fan turns. It does not help. Somewhere in last night there is a woman, and in front of her a man is talking. Big hands. Big plans. A studio on Orison Quay. I would like to meet this man. I would like to break his jaw.',
      },
      {
        id: 'cap_2',
        kind: 'caption',
        text: 'Seven in the morning. The city is already sweating. My phone is at four percent and so am I.',
      },
      {
        id: 'global_context',
        kind: 'narration',
        text: 'The Meridian Compact governs the whole world. There are no national lines left on the forms, only ports, districts, and one Global Civic Registry. Every family in Veyra Quay carries more than one migration route in its history; nobody here comes from a single place.',
      },
      {
        id: 'msg_1',
        kind: 'message',
        speaker: 'Nira Sawant-Bello',
        text: 'You said your studio was at 19 Orison Quay. I’m here. There’s a dead man in it. Your name is on the door.',
      },
      {
        id: 'nar_1',
        kind: 'narration',
        text: 'I have never had a studio. I have a damp mattress, a tin of primer, and a cracked screen showing a missed call from Dr. Anu Alvarez-Patel.',
      },
    ],
    choices: [
      {
        id: 'inspect_receipt',
        label: 'Check the crumpled receipt beside the bed',
        detail: 'The Lattice Room. See what last night cost.',
        dangerNote: 'Adds 1 object to your pockets (if you keep it). No roll.',
        effectSummary: 'Reveals bar receipt · +1 pocket object',
        isInspect: true,
        setFlagOnInspect: 'flat_receipt_found',
        addItemOnInspect: OPENING_ITEMS.bar_receipt,
        inspectText:
          'Damp paper from The Lattice Room. You tucked it in your coat so you would remember what you ordered—and who was sitting across from you.',
      },
      {
        id: 'inspect_nails',
        label: 'Look at your hands under the bare bulb',
        detail: 'Something stayed under the fingernails.',
        dangerNote: 'No roll. Time holds.',
        effectSummary: 'Finds red paint under your nails',
        isInspect: true,
        setFlagOnInspect: 'flat_nails_checked',
        inspectText:
          'Red under your nails. Sign-writer’s enamel, thin and half-cured. Fresh enough to leave marks on a doorknob.',
      },
      {
        id: 'inspect_draft',
        label: 'Open the unsent message draft',
        detail: 'Thumb resting on half a sentence.',
        dangerNote: 'No roll. Time holds.',
        effectSummary: 'Reads draft: “I’m not like other”',
        isInspect: true,
        setFlagOnInspect: 'flat_message_seen',
        inspectText:
          'Unsent draft, timed 3:14 AM: “I’m not like other”. No recipient. No ending. You lock the screen before finishing the thought.',
      },
      {
        id: 'anu_call',
        label: 'Call Dr. Anu Alvarez-Patel back and say what happened',
        detail: 'Tell her you drank, barely slept, and got a message about a body.',
        dangerNote: 'Safe choice. Honesty helps you stay steady.',
        effectSummary: 'Honesty +1 · Self +1 · flag: anu_called',
        effects: {
          traits: { honesty: 1, self: 1 },
          flags: { anu_called: true },
        },
        nextNodeId: 'ch1_room19',
      },
      {
        id: 'anu_text',
        label: 'Text Dr. Anu Alvarez-Patel “all fine”',
        detail: 'Two plain words that aren’t true.',
        dangerNote: 'Danger: Honesty −1. Adds 1 Burden to Ten Pockets.',
        effectSummary: 'Honesty −1 · Burden: “All fine” text',
        effects: {
          traits: { honesty: -1 },
          addItem: OPENING_ITEMS.small_lie_note,
        },
        nextNodeId: 'ch1_room19',
      },
      {
        id: 'anu_ignore',
        label: 'Turn the phone face down',
        detail: 'Leave the missed call on the floor and pull on your boots.',
        dangerNote: 'Danger: Self −1.',
        effectSummary: 'Self −1',
        effects: {
          traits: { self: -1 },
        },
        nextNodeId: 'ch1_room19',
      },
    ],
  },

  ch1_room19: {
    id: 'ch1_room19',
    chapter: 1,
    title: 'Chapter 1: Room 19',
    location: '19 Orison Quay',
    timeOfDay: 'Morning',
    clockLabel: '7:40 AM',
    art: 'room19_inside',
    lines: [
      {
        id: 'r_cap_1',
        kind: 'caption',
        text: 'Don’t say it if you can’t pay for it.',
      },
      {
        id: 'r_nar_1',
        kind: 'narration',
        text: 'The door is real. My name is painted across it in my own brush lettering, neat as a bill of sale. Inside are bare boards, no history, and the night clerk Harish Kamat-Morales lying flat on his back.',
      },
      {
        id: 'r_dia_1',
        kind: 'dialogue',
        speaker: 'Nira Sawant-Bello',
        text: '“You said north light,” Nira says. “There’s no window.”',
      },
      {
        id: 'r_nar_2',
        kind: 'narration',
        text: 'She has not touched anything. She is watching my face the way claims adjusters watch wet plaster.',
      },
    ],
    choices: [
      {
        id: 'clue_mud',
        label: 'Inspect Kamat’s shoes',
        detail: 'Look at what he walked through before he died.',
        dangerNote: 'No roll. Useful clue.',
        effectSummary: 'Clue: pale foundry mud',
        isInspect: true,
        setFlagOnInspect: 'room_mud_seen',
        inspectText:
          'Pale foundry mud packed into the welts of Kamat’s shoes. Not rain silt from Orison Quay. That clay comes from the old drain belt behind the Saltline Terraces.',
      },
      {
        id: 'clue_ledger',
        label: 'Read the torn ledger page on the floor',
        detail: 'A sheet ripped free from a heavy book.',
        dangerNote: 'No roll. Shows the crime’s paper trail.',
        effectSummary: 'Clue: torn ledger page in red ink',
        isInspect: true,
        setFlagOnInspect: 'room_ledger_seen',
        inspectText:
          'A torn ledger page inked in dark red. Columns of names, half-blotted. Same red you had under your fingernails, only older and sharper.',
      },
      {
        id: 'clue_stamp',
        label: 'Check the Civic Police file tucked by the wall',
        detail: 'Someone started paperwork before you arrived.',
        dangerNote: 'No roll. Gives leverage against the Civic Wardens.',
        effectSummary: 'Clue: early Deputy Registrar Elias Brant-Sato stamp',
        isInspect: true,
        setFlagOnInspect: 'room_stamp_seen',
        inspectText:
          'A thin Civic Police file already stamped by Deputy Registrar Elias Brant-Sato before anyone made a call. The ink on the hour is still glossy.',
      },
      {
        id: 'act_photo',
        label: 'Photograph everything first',
        detail: 'Use your last four percent of battery on the mud, ledger, and stamp.',
        dangerNote: 'Safe with the law. No violence. Uses 1 pocket for photos.',
        effectSummary: 'Law +1 · flag: room_photos · +1 clue pocket',
        effects: {
          traits: { law: 1 },
          flags: { room_photos: true },
          addItem: OPENING_ITEMS.room_photos,
        },
        startCombat: true,
      },
      {
        id: 'act_pocket_ledger',
        label: 'Pocket the torn ledger page',
        detail: 'Fold the red-ink sheet into your coat before uniforms arrive.',
        dangerNote: 'Danger: Law −1, Kale −1. Uses 1 pocket.',
        effectSummary: 'Law −1 · Kale −1 · flag: ledger_page · +1 clue pocket',
        effects: {
          traits: { law: -1 },
          trust: { kale: -1 },
          flags: { ledger_page: true },
          addItem: OPENING_ITEMS.ledger_page,
        },
        startCombat: true,
      },
      {
        id: 'act_cover_body',
        label: 'Cover the body with your shirt',
        detail: 'Give Harish Kamat-Morales a plain decency before the doors burst.',
        dangerNote: 'No roll. Nira remembers.',
        effectSummary: 'Good +1 · Mercy +1 · Nira +1',
        effects: {
          traits: { good: 1, mercy: 1 },
          trust: { nira: 1 },
          flags: { shirt_used_on_body: true },
        },
        startCombat: true,
      },
    ],
  },
  ...CHAPTER_1_EXTENDED_NODES,
  ...CHAPTER_2_TO_5_NODES,
};

export const REACTION_COPY: Record<string, { title: string; text: string }> = {
  anu_call: {
    title: 'She picks up on the second ring',
    text: '“Don’t hang up and don’t invent a story,” Dr. Anu Alvarez-Patel says. “Drink water. Call me before you touch anything else tonight.” Your pulse slows a notch.',
  },
  anu_text: {
    title: 'Sent: “all fine”',
    text: 'The green tick lands before the fan finishes a turn. Lying to the doctor is cheap right up until it fills your pockets.',
  },
  anu_ignore: {
    title: 'Face down on the tiles',
    text: 'The phone stops lighting up. The room feels smaller than it did five minutes ago.',
  },
  act_photo: {
    title: 'Three frames before the screen dims',
    text: 'Mud, red ink, Brant-Sato’s early stamp. Nira nods once. “Good. Now nobody can say we moved it.” Then we hear them arriving.',
  },
  act_pocket_ledger: {
    title: 'Red ink against your ribs',
    text: 'You slide the ledger page inside your coat. Nira stares hard at the empty spot on the floorboards. “Inspector Kale-Mbaye won’t like that.” Then we hear them arriving.',
  },
  act_cover_body: {
    title: 'Cotton over a stranger’s eyes',
    text: 'You pull your shirt over Harish Kamat-Morales’s face. The air smells of primer and monsoon salt. Nira says nothing, which from her is high praise. Then we hear them arriving.',
  },
  ...CHAPTER_1_EXTENDED_REACTIONS,
  ...CHAPTER_2_TO_5_REACTIONS,
};
