import type { StoryNode } from '../types/game';

export const CHAPTER_3_NODES: Record<string, StoryNode> = {
  /* =========================================================================
   * CHAPTER 3: NINETY DAYS (Lie: "I've been off the drink for months.")
   * ========================================================================= */
  ch3_breakfast: {
    id: 'ch3_breakfast',
    chapter: 3,
    title: 'Chapter 3: Ninety Days',
    location: 'Aoife’s breakfast table',
    timeOfDay: 'Morning',
    clockLabel: '8:30 AM',
    art: 'flat_fan',
    lines: [
      {
        id: 'c3b_cap_1',
        kind: 'caption',
        text: 'He has my face after eight hours of sleep. I’ve never seen it before. I hate how good it looks.',
      },
      {
        id: 'c3b_nar_1',
        kind: 'narration',
        text: 'The Better Milo sits beside Aoife’s kettle with marigolds and steady hands. He has also signed Registrar Okoye’s statement claiming nobody lived in the Saltline Terraces.',
      },
      {
        id: 'c3b_dia_dm',
        kind: 'dialogue',
        speaker: 'The Better Milo',
        text: '“I’m not your enemy,” he says. “I’m what you told her.”',
      },
    ],
    choices: [
      {
        id: 'ch3_attack_double',
        label: 'Shove him straight off the chair',
        detail: 'Swing first at your own clean jaw.',
        dangerNote: 'Danger: Law −1 · Self −1 · Aoife −1.',
        effectSummary: 'Law −1 · Self −1 · Aoife −1',
        effects: {
          traits: { law: -1, self: -1 },
          trust: { nira: -1 },
        },
        nextNodeId: 'ch3_clinic',
      },
      {
        id: 'ch3_ask_remembers',
        label: 'Ask plainly what he remembers before last Friday',
        detail: 'Test how thin the paint really is behind those steady hands.',
        dangerNote: 'Safe. He remembers nothing before last Friday.',
        effectSummary: 'Self +1 · Reveals double has no history',
        effects: {
          traits: { self: 1 },
          flags: { better_milo_no_past: true },
        },
        nextNodeId: 'ch3_clinic',
      },
      {
        id: 'ch3_admit_better',
        label: 'Admit out loud that he’s doing it better than you have',
        detail: 'Plain truth tastes sour beside cold toast.',
        dangerNote: 'Safe. Earns Honesty.',
        effectSummary: 'Honesty +1',
        effects: {
          traits: { honesty: 1 },
        },
        nextNodeId: 'ch3_clinic',
      },
    ],
  },

  ch3_clinic: {
    id: 'ch3_clinic',
    chapter: 3,
    title: 'Chapter 3: Dr. Noor Oliveira’s Clinic',
    location: 'Nacre Civic Health Clinic · Second floor',
    timeOfDay: 'Afternoon',
    clockLabel: '2:15 PM',
    art: 'nacre_clinic',
    lines: [
      {
        id: 'c3cl_cap_1',
        kind: 'caption',
        text: 'Real help, and it is dull: water, food, sleep, an honest list.',
      },
      {
        id: 'c3cl_dia_anu',
        kind: 'dialogue',
        speaker: 'Dr. Noor Oliveira',
        text: '“Some of what goes round at parties can hurt you badly on top of what I prescribe. Don’t guess. Tell me what’s in you.”',
      },
    ],
    choices: [
      {
        id: 'ch3_clinic_honest',
        label: 'Tell Dr. Noor Oliveira everything — drink, nights, sleep, and lies',
        detail: 'Drink water, eat plain dal, sleep an hour on the clinic bench.',
        dangerNote: 'Clears hangovers and comedowns. Sets ch3_slept for Aoife’s Ch.4 trust check.',
        effectSummary: 'Honesty +2 · Self +2 · Clears burdens · Rested',
        effects: {
          traits: { honesty: 2, self: 2 },
          trust: { nira: 1 },
          flags: { ch3_slept: true, anu_told_all: true },
        },
        nextNodeId: 'ch3_party_mdma',
      },
      {
        id: 'ch3_clinic_half',
        label: 'Tell her half and keep the nights off the chart',
        detail: 'Take the water glass and hide the mean parts.',
        dangerNote: 'Danger: Debt +2.',
        effectSummary: 'Debt +2 · Not rested',
        effects: {
          debt: 2,
        },
        nextNodeId: 'ch3_party_mdma',
      },
      {
        id: 'ch3_clinic_leave',
        label: 'Leave before she finishes writing',
        detail: 'Stand up fast and walk back into the monsoon noise.',
        dangerNote: 'Danger: Self −2 · Mina −1.',
        effectSummary: 'Self −2 · Mina −1',
        effects: {
          traits: { self: -2 },
          trust: { philo: -1 },
        },
        nextNodeId: 'ch3_party_mdma',
      },
    ],
  },

  ch3_party_mdma: {
    id: 'ch3_party_mdma',
    chapter: 3,
    title: 'Chapter 3: The Lodgers’ Kofit Party',
    location: 'Serein Cinema above the night pharmacy',
    timeOfDay: 'Night',
    clockLabel: '11:10 PM',
    art: 'serein_cinema',
    lines: [
      {
        id: 'c3p_cap_1',
        kind: 'caption',
        text: 'Warm speakers, paper cups, and exact-change tickets by the lobby curtain.',
      },
      {
        id: 'c3p_nar_1',
        kind: 'narration',
        text: 'Taken, rose floods the Serein Cinema: every hand feels kind, teeth grind, and true things come out too easily. Declined, Milo stands awkward by the speakers and notices a plain fact — the Better Milo never sweats under hot bulbs.',
      },
    ],
    choices: [
      {
        id: 'ch3_decline_mdma',
        label: 'Decline and stand by the speakers sober (boring choice)',
        detail: 'Zero penalty. Notice clearly that the double never sweats.',
        dangerNote: 'Safe. Zero Self loss, zero comedown pocket, full clue.',
        effectSummary: 'No penalty · Sees the double never sweats',
        effects: {
          flags: { ch3_declined_drug: true, better_milo_no_sweat: true },
        },
        nextNodeId: 'ch3_nira_moment',
      },
      {
        id: 'ch3_take_mdma',
        label: 'Take the MDMA (rose)',
        detail: 'Warmth, touch, grinding teeth, truths spilling before you check who hears. A low follows tomorrow.',
        dangerNote: 'Danger: Self −1 · Hands −2 next fight · Adds Comedown burden to Ten Pockets.',
        effectSummary: 'Self −1 · Hands −2 · Rose bleed · Comedown pocket',
        effects: {
          flags: { ch3_night_taken: true, ch3_took_drug: true, better_milo_no_sweat: true },
        },
        nextNodeId: 'ch3_nira_moment',
      },
    ],
  },

  ch3_nira_moment: {
    id: 'ch3_nira_moment',
    chapter: 3,
    title: 'Chapter 3: By the Lobby Window',
    location: 'Serein Cinema landing',
    timeOfDay: 'Night',
    clockLabel: '12:05 AM',
    art: 'zoya_silhouette',
    lines: [
      {
        id: 'c3n_nar_1',
        kind: 'narration',
        text: 'Rain hammers the tin awning. Aoife rests her forehead lightly against Milo’s shoulder and then steps half an inch back, clear-eyed and unhurried.',
      },
      {
        id: 'c3n_dia_nira',
        kind: 'dialogue',
        speaker: 'Aoife Mensah',
        text: '“Ask me again when we can both be sure it’s us.”',
      },
    ],
    choices: [
      {
        id: 'ch3_nira_stop',
        label: 'Stop right there and fetch her a glass of water',
        detail: 'Respect the line without sulking or making it a speech.',
        dangerNote: 'Safe. Respect builds real trust.',
        effectSummary: 'Self +2 · Aoife +2',
        effects: {
          traits: { self: 2 },
          trust: { nira: 2 },
        },
        nextNodeId: 'ch3_duel_choice',
      },
      {
        id: 'ch3_nira_push',
        label: 'Push for more right now',
        detail: 'Ignore what she plainly asked for.',
        dangerNote: 'Danger: Good −2 · Aoife −4. Scene ends immediately.',
        effectSummary: 'Good −2 · Aoife −4',
        effects: {
          traits: { good: -2 },
          trust: { nira: -4 },
        },
        nextNodeId: 'ch3_duel_choice',
      },
    ],
  },

  ch3_duel_choice: {
    id: 'ch3_duel_choice',
    chapter: 3,
    title: 'Chapter 3: Argument with the Double',
    location: 'Stairwell below the Serein Cinema',
    timeOfDay: 'Night',
    clockLabel: '12:40 AM',
    art: 'title',
    lines: [
      {
        id: 'c3d_cap_1',
        kind: 'caption',
        text: 'His cards are all flattering. Truth hurts him twice as hard if it’s something you’re ashamed of.',
      },
      {
        id: 'c3d_nar_1',
        kind: 'narration',
        text: 'The Better Milo spreads Okoye’s blank-terrace block statement across the rusted rail. Face him in a full Card Duel — or decide right here what to do with him after breaking his poise.',
      },
    ],
    choices: [
      {
        id: 'ch3_start_card_duel',
        label: 'Face the Better Milo in a Card Duel (10 vs 10 Resolve)',
        detail: 'Truth, Lie, Bluff, Threat, Silence — returns straight to your confession after the win.',
        dangerNote: 'Real card duel. Lies feed Debt and heal him.',
        effectSummary: 'Starts Card Duel → returns to Ch. 3 confession',
        effects: {
          flags: { story_return_node: 'ch3_confession', is_test_encounter: false },
        },
        nextNodeId: 'ch3_confession',
      },
      {
        id: 'ch3_double_retract',
        label: 'Leave him alive so he retracts Okoye’s statement in writing',
        detail: 'Harder on pride, safer for every witness in the Saltline Terraces.',
        dangerNote: 'Best for witnesses.',
        effectSummary: 'Mercy +2 · Witnesses safe',
        effects: {
          traits: { mercy: 2 },
          flags: { double_retracted_statement: true },
        },
        nextNodeId: 'ch3_confession',
      },
      {
        id: 'ch3_double_banish',
        label: 'Tell him to get out of Veyra Quay now',
        detail: 'Chase the copy out into the rain before dawn.',
        dangerNote: 'No Mercy gain; his statement stays on Okoye’s desk.',
        effectSummary: 'Sends double away · Self +1',
        effects: {
          traits: { self: 1 },
        },
        nextNodeId: 'ch3_confession',
      },
    ],
  },

  ch3_confession: {
    id: 'ch3_confession',
    chapter: 3,
    title: 'Chapter 3: Confession',
    location: 'Night Pharmacy awning · Dawn',
    timeOfDay: 'Morning',
    clockLabel: '6:00 AM',
    art: 'room19_door',
    lines: [
      {
        id: 'c3c_cap_1',
        kind: 'caption',
        text: 'This does not make Milo sober, and no one says it does.',
      },
      {
        id: 'c3c_nar_1',
        kind: 'narration',
        text: 'The Better Milo’s collar blurs at the wet edge. Aoife keeps her eyes level with yours.',
      },
    ],
    choices: [
      {
        id: 'confess_drink_yes',
        label: 'Confess: “I haven’t been off it at all. I don’t know if I can be.”',
        detail: 'Undo Lie #3. Frees 1 pocket slot. The double loses his outline.',
        dangerNote: 'Best truth. Honesty +2 · Self +1 · flag: drink_confessed.',
        effectSummary: 'Honesty +2 · Self +1 · Frees Lie pocket',
        nextNodeId: 'ch3_interlude_better_milo',
      },
      {
        id: 'confess_drink_no',
        label: 'Keep the lie alive: “It’s still ninety days if I count from Monday.”',
        detail: 'Let the showroom copy keep holding the umbrella.',
        dangerNote: 'Danger: keeps Lie #3 in Ten Pockets. Moves toward The Better Man.',
        effectSummary: 'Lie kept · 1 pocket stays red',
        nextNodeId: 'ch3_interlude_better_milo',
      },
    ],
  },

  ch3_interlude_better_milo: {
    id: 'ch3_interlude_better_milo',
    chapter: 3,
    title: 'Interlude: The Better Milo',
    location: 'Empty doorway · 6:00 AM',
    timeOfDay: 'Morning',
    clockLabel: '6:15 AM',
    art: 'lodger_seawall',
    lines: [
      {
        id: 'c3ib_cap_1',
        kind: 'caption',
        text: '“I woke at six. I stretched. I wanted nothing I couldn’t have. It was horrible, like a showroom.”',
      },
      {
        id: 'c3ib_cap_2',
        kind: 'caption',
        text: '“I kept looking for the thing I was supposed to be ashamed of.”',
      },
    ],
    choices: [
      {
        id: 'start_chapter_4',
        label: 'Continue to Chapter 4: Underpainting',
        detail: 'Every city is three coats deep. Tonight Milo counts them.',
        dangerNote: 'Advances to Day 4.',
        effectSummary: 'Begin Chapter 4: Underpainting',
        nextNodeId: 'ch4_safehouse',
      },
    ],
  },

};
