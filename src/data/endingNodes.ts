import type { StoryNode } from '../types/game';

export const ENDING_NODES: Record<string, StoryNode> = {
  end_names_read: {
    id: 'end_names_read',
    chapter: 5,
    title: 'Ending: Names Read',
    location: 'Koru Bellhouse steps · Dawn rain',
    timeOfDay: 'Morning',
    clockLabel: '5:30 AM',
    art: 'aftermath',
    lines: [
      {
        id: 'enr_cap_1',
        kind: 'caption',
        text: 'Residents reading their own names into the rain.',
      },
      {
        id: 'enr_nar_1',
        kind: 'narration',
        text: 'Okoye’s lie breaks when twenty-nine wet voices refuse to stay quiet. The hoardings come down before the banks open. Milo tells Aoife everything — every flat truth without rounding the edges — and leaves the rest in her hands.',
      },
    ],
    choices: [
      {
        id: 'after_names_read',
        label: 'Continue to the witness register & seawall',
        detail: 'See whether Line 30 opens and meet the Lodger.',
        dangerNote: 'Safe.',
        effectSummary: 'Final scene',
        nextNodeId: 'end_lodger_question',
      },
    ],
  },

  end_official_truth: {
    id: 'end_official_truth',
    chapter: 5,
    title: 'Ending: Official Truth',
    location: 'Sessions court · Morning',
    timeOfDay: 'Morning',
    clockLabel: '9:00 AM',
    art: 'nira_interlude',
    lines: [
      {
        id: 'eot_cap_1',
        kind: 'caption',
        text: 'A judge’s stamp over half a page.',
      },
      {
        id: 'eot_nar_1',
        kind: 'narration',
        text: 'Inspector Diallo’s timestamps hold. A court convicts Regional Registrar Marek Okoye, while Veyra Quay quietly admits only half of what happened in the Saltline Terraces. It isn’t everything. It is on paper.',
      },
    ],
    choices: [
      {
        id: 'after_official_truth',
        label: 'Continue to the witness register & seawall',
        detail: 'See whether Line 30 opens and meet the Lodger.',
        dangerNote: 'Safe.',
        effectSummary: 'Final scene',
        nextNodeId: 'end_lodger_question',
      },
    ],
  },

  end_broken_bell: {
    id: 'end_broken_bell',
    chapter: 5,
    title: 'Ending: Broken Bell',
    location: 'Over Veyra Quay · First light',
    timeOfDay: 'Morning',
    clockLabel: '5:15 AM',
    art: 'title',
    lines: [
      {
        id: 'ebb_cap_1',
        kind: 'caption',
        text: 'Deeds and records bleaching blank across the city.',
      },
      {
        id: 'ebb_nar_1',
        kind: 'narration',
        text: 'The Register rips down the spine and vanishes into grey drizzle. Nobody is erased anymore — and neither are mortgages, court orders, or promises written in red ink. The city starts the morning loud and unowned.',
      },
    ],
    choices: [
      {
        id: 'after_broken_bell',
        label: 'Continue to the witness register & seawall',
        detail: 'See whether Line 30 opens and meet the Lodger.',
        dangerNote: 'Safe.',
        effectSummary: 'Final scene',
        nextNodeId: 'end_lodger_question',
      },
    ],
  },

  end_new_registrar: {
    id: 'end_new_registrar',
    chapter: 5,
    title: 'Ending: New Registrar',
    location: 'Registrar’s desk · Rain outside',
    timeOfDay: 'Morning',
    clockLabel: '8:00 AM',
    art: 'philos_bar',
    lines: [
      {
        id: 'enreg_cap_1',
        kind: 'caption',
        text: 'Milo offering someone tea.',
      },
      {
        id: 'enreg_nar_1',
        kind: 'narration',
        text: 'The ink stains stay under Milo’s nails. The chair is dry and the window faces north light. When a nervous stranger sits across the desk with a story too large for their pocket, Milo pours two calm cups and reaches for the pen.',
      },
    ],
    choices: [
      {
        id: 'after_new_registrar',
        label: 'Continue to the witness register & seawall',
        detail: 'See whether Line 30 opens and meet the Lodger.',
        dangerNote: 'Safe.',
        effectSummary: 'Final scene',
        nextNodeId: 'end_lodger_question',
      },
    ],
  },

  end_better_man: {
    id: 'end_better_man',
    chapter: 5,
    title: 'Ending: The Better Man',
    location: 'Aoife’s doorway · Reflected in wet glass',
    timeOfDay: 'Morning',
    clockLabel: '7:30 AM',
    art: 'zoya_silhouette',
    lines: [
      {
        id: 'ebm_cap_1',
        kind: 'caption',
        text: 'The double at Aoife’s door, Milo’s reflection shouting.',
      },
      {
        id: 'ebm_nar_1',
        kind: 'narration',
        text: 'Too many lies kept. The rested, charming Better Milo takes the coat, the keys, and the breakfast seat. You watch from behind the wet pane with one last card left in your sleeve: a single Truth card. Played, you get your body back — and lose the night’s proof.',
      },
    ],
    choices: [
      {
        id: 'bm_play_truth_card',
        label: 'Play the last Truth card',
        detail: 'Take your body back from the double. The night’s proof washes away with him.',
        dangerNote: 'Body reclaimed · proof lost · Line 30 stays blank in The Better Man.',
        effectSummary: 'Honesty +1 · Reclaims body',
        effects: {
          traits: { honesty: 1 },
          flags: { better_man_truth_played: true, proof_order: false },
        },
        nextNodeId: 'end_lodger_question',
      },
      {
        id: 'bm_stay_glass',
        label: 'Keep quiet inside the glass',
        detail: 'Let the Better Milo stay at her door with dry shoes.',
        dangerNote: 'Line 30 stays blank.',
        effectSummary: 'Double keeps Milo’s life',
        nextNodeId: 'end_lodger_question',
      },
    ],
  },

  end_lodger_question: {
    id: 'end_lodger_question',
    chapter: 5,
    title: 'The Lodger’s Question',
    location: 'Veyra Quay seawall · Sunrise',
    timeOfDay: 'Morning',
    clockLabel: '6:20 AM',
    art: 'lodger_seawall',
    lines: [
      {
        id: 'elq_line30',
        kind: 'caption',
        text: 'Line 30 waits beneath twenty-nine dry signatures.',
      },
      {
        id: 'elq_nira',
        kind: 'narration',
        text: 'Aoife stands beside the wet parapet.',
      },
      {
        id: 'elq_biscuit',
        kind: 'narration',
        text: 'Beside the concrete bollards, a soaked stray watches carefully.',
      },
      {
        id: 'elq_lodger',
        kind: 'dialogue',
        speaker: 'The Lodger',
        text: '“When you told her you were not the kind who disappears. Did you mean it?”',
      },
    ],
    choices: [
      {
        id: 'lodger_ans_yes',
        label: '“Yes.”',
        detail: '“That was not true,” it says kindly. “It may become so.”',
        dangerNote: 'Final choice of the game.',
        effectSummary: 'Complete Wet Paint',
        effects: {
          flags: { game_complete: true, lodger_answer: 'yes' },
        },
      },
      {
        id: 'lodger_ans_no',
        label: '“No.”',
        detail: 'It nods, and pays him exact change.',
        dangerNote: 'Final choice of the game.',
        effectSummary: 'Complete Wet Paint',
        effects: {
          flags: { game_complete: true, lodger_answer: 'no' },
        },
      },
      {
        id: 'lodger_ans_dont_know',
        label: '“I don’t know yet.”',
        detail: 'It has never heard anything so accurate. It stays for the sunrise.',
        dangerNote: 'Final choice of the game.',
        effectSummary: 'Complete Wet Paint',
        effects: {
          traits: { honesty: 1 },
          flags: { game_complete: true, lodger_answer: 'dont_know' },
        },
      },
    ],
  },
};
