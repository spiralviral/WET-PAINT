import type { StoryNode } from '../types/game';

export const CHAPTER_4_NODES: Record<string, StoryNode> = {
  /* =========================================================================
   * CHAPTER 4: UNDERPAINTING (Lie: "I restored the flood mural.")
   * ========================================================================= */
  ch4_safehouse: {
    id: 'ch4_safehouse',
    chapter: 4,
    title: 'Chapter 4: The Safehouse',
    location: 'Upper loft above the dry pump',
    timeOfDay: 'Morning',
    clockLabel: '9:00 AM',
    art: 'zoya_silhouette',
    lines: [
      {
        id: 'c4s_cap_1',
        kind: 'caption',
        text: 'Every city is three coats deep. Tonight I can count them.',
      },
      {
        id: 'c4s_nar_1',
        kind: 'narration',
        text: 'Yuki knows the old sluice, Latch the vents, Diallo the guard rota, Mina the night porter. Each route cuts straight into Koru Bellhouse.',
      },
      {
        id: 'c4s_dia_nira',
        kind: 'dialogue',
        speaker: 'Aoife Mensah',
        text: '“This doesn’t mean I believe you,” she says by the stuck window. “I know. It’s still nice.”',
      },
    ],
    choices: [
      {
        id: 'ch4_stay_with_nira',
        label: 'Stay by the stuck window with Aoife before moving out',
        detail: 'Slow, funny, her cold feet and the monsoon rattling the latch — only if Aoife trusts you (7+) and you slept.',
        dangerNote: 'Consent-first adult scene. Desire never counts as forgiveness.',
        effectSummary: 'Cuts to rain · Aoife +1',
        isInspect: true,
        setFlagOnInspect: 'ch4_stayed_nira',
        effects: {
          trust: { nira: 1 },
        },
        inspectText:
          'You wedge the rusted latch with a folded receipt while she laughs at your hands. Neither of you pretends tomorrow is solved. The frame cuts quietly to rain.',
      },
      {
        id: 'ch4_entry_sluice',
        label: 'Enter Koru Bellhouse through the flooded sluice (Yuki’s route)',
        detail: 'Cold water to the knee, straight under the archive lock.',
        dangerNote: 'Sets entry route.',
        effectSummary: 'Entry: old sluice · Next: Nacre Sluice Archive',
        effects: { flags: { ch4_entry_route: 'sluice' } },
        nextNodeId: 'ch4_sluice_archive',
      },
      {
        id: 'ch4_entry_vents',
        label: 'Enter through the upper vents (Latch’s route)',
        detail: 'Dusty iron shafts overlooking the clerk gallery.',
        dangerNote: 'Sets entry route.',
        effectSummary: 'Entry: vents · Next: Nacre Sluice Archive',
        effects: { flags: { ch4_entry_route: 'vents' } },
        nextNodeId: 'ch4_sluice_archive',
      },
    ],
  },

  ch4_sluice_archive: {
    id: 'ch4_sluice_archive',
    chapter: 4,
    title: 'Chapter 4: Nacre Sluice Archive',
    location: 'Nacre Sluice Archive · Knee deep',
    timeOfDay: 'Afternoon',
    clockLabel: '3:00 PM',
    art: 'nacre_sluice_archive',
    lines: [
      {
        id: 'c4sa_nar_1',
        kind: 'narration',
        text: 'Floating inside a rusted tin sits the original gate order — stamped and signed by Regional Registrar Marek Okoye twelve years ago.',
      },
      {
        id: 'c4sa_dia_asha',
        kind: 'dialogue',
        speaker: 'Yuki Baptiste',
        text: 'Yuki reads it. “That’s the hour. That’s my pump. I did it.”',
      },
    ],
    choices: [
      {
        id: 'ch4_asha_kind',
        label: '“You didn’t know the terrace blocks were full.”',
        detail: 'Give her the truth Okoye hid from her shift sheet.',
        dangerNote: 'Safe. Gains proof_order.',
        effectSummary: 'Mercy +2 · Yuki +1 · flag: proof_order',
        effects: {
          traits: { mercy: 2 },
          trust: { asha: 1 },
          flags: { proof_order: true },
          addItem: {
            id: 'item_proof_order',
            name: 'Signed gate order',
            kind: 'clue',
            description: 'Okoye’s original twelve-year-old order opening the Saltline Terraces floodgates.',
            droppable: false,
            slots: 1,
            source: 'Nacre Sluice Archive',
          },
        },
        nextNodeId: 'ch4_records_lsd',
      },
      {
        id: 'ch4_asha_public',
        label: '“You’ll have to say it in public when we read the names.”',
        detail: 'Clean record, heavy room.',
        dangerNote: 'Safe. Gains proof_order.',
        effectSummary: 'Honesty +1 · Law +1 · flag: proof_order',
        effects: {
          traits: { honesty: 1, law: 1 },
          flags: { proof_order: true },
        },
        nextNodeId: 'ch4_records_lsd',
      },
      {
        id: 'ch4_asha_quiet',
        label: '“Keep your name off it. We’ll say Okoye pulled the lever.”',
        detail: 'Protect Yuki at the cost of a plain record.',
        dangerNote: 'Danger: Honesty −1 · Aoife −2.',
        effectSummary: 'Honesty −1 · Yuki +2 · Aoife −2 · flag: proof_order',
        effects: {
          traits: { honesty: -1 },
          trust: { asha: 2, nira: -2 },
          flags: { proof_order: true },
        },
        nextNodeId: 'ch4_records_lsd',
      },
    ],
  },

  ch4_records_lsd: {
    id: 'ch4_records_lsd',
    chapter: 4,
    title: 'Chapter 4: Aster Records Hall',
    location: 'Aster Records Hall',
    timeOfDay: 'Night',
    clockLabel: '11:00 PM',
    art: 'nira_interlude',
    lines: [
      {
        id: 'c4l_cap_1',
        kind: 'caption',
        text: 'The wall clock argues with itself. Beneath the official flood mural sit three older layers of paint.',
      },
      {
        id: 'c4l_nar_1',
        kind: 'narration',
        text: 'Taken, electric blue floods the room: hours refuse to end and earlier paint shows right through plaster. Declined, a low brass lamp angled sideways and a painter’s patience reveal the exact same brushstrokes sober.',
      },
    ],
    choices: [
      {
        id: 'ch4_decline_lsd',
        label: 'Decline and hold a low lamp along the wall sober (boring choice)',
        detail: 'Zero penalty. Spot the invented brushwork and the hidden frame seam.',
        dangerNote: 'Safe. Zero Self loss, zero comedown pocket, full clue.',
        effectSummary: 'No penalty · underpainting_seen',
        effects: {
          flags: { ch4_declined_drug: true, underpainting_seen: true },
        },
        nextNodeId: 'ch4_mural_confession',
      },
      {
        id: 'ch4_take_lsd',
        label: 'Take the LSD (electric blue)',
        detail: 'Hours stall, thoughts loop, earlier paint bleeds through plaster. No sleep tonight.',
        dangerNote: 'Danger: Self −1 · Eye −2 next fight · Adds Comedown burden to Ten Pockets.',
        effectSummary: 'Self −1 · Eye −2 · Electric blue bleed · Comedown pocket',
        effects: {
          flags: { ch4_night_taken: true, ch4_took_drug: true, underpainting_seen: true },
        },
        nextNodeId: 'ch4_mural_confession',
      },
    ],
  },

  ch4_mural_confession: {
    id: 'ch4_mural_confession',
    chapter: 4,
    title: 'Chapter 4: The Mural & Confession',
    location: 'Gallery mural frame',
    timeOfDay: 'Night',
    clockLabel: '12:15 AM',
    art: 'room19_door',
    lines: [
      {
        id: 'c4m_nar_1',
        kind: 'narration',
        text: 'Pavel Costa hid the true register inside this frame. The painted surface carries Milo’s invented restoration — and refuses to open for a liar.',
      },
    ],
    choices: [
      {
        id: 'confess_mural_yes',
        label: 'Confess: “I never touched this wall.”',
        detail: 'Undo Lie #4. Frees 1 pocket slot. The true register slides out whole.',
        dangerNote: 'Best truth. Honesty +2 · Aoife +1 · register: whole.',
        effectSummary: 'Honesty +2 · Aoife +1 · Whole register · Frees Lie pocket',
        effects: {
          flags: { register: 'whole' },
        },
        nextNodeId: 'ch4_brant_gallery',
      },
      {
        id: 'confess_mural_no',
        label: 'Refuse and let Aoife cut the frame open',
        detail: 'Steel rips canvas. You get the book torn across six witness names.',
        dangerNote: 'Danger: register: damaged · Witnesses −6 · Lie #4 stays in Ten Pockets.',
        effectSummary: 'Damaged register · Witnesses −6 · Lie kept',
        effects: {
          witnesses: -6,
          flags: { register: 'damaged' },
        },
        nextNodeId: 'ch4_brant_gallery',
      },
    ],
  },

  ch4_brant_gallery: {
    id: 'ch4_brant_gallery',
    chapter: 4,
    title: 'Chapter 4: Deputy Registrar Elias Ndlovu',
    location: 'Koru Bellhouse display gallery',
    timeOfDay: 'Night',
    clockLabel: '12:55 AM',
    art: 'police_stairs',
    lines: [
      {
        id: 'c4bg_nar_1',
        kind: 'narration',
        text: 'Deputy Registrar Elias Ndlovu holds the gallery with four guards behind glass display cases. Foundry mud, the early stamp, the ledger page, and Biscuit’s memory of his hair oil all point straight at Pavel Costa’s killer.',
      },
    ],
    choices: [
      {
        id: 'ch4_biscuit_hair_oil',
        label: 'Let Biscuit smell the oil on Ndlovu’s collar',
        detail: 'Biscuit remembers the sharp machine oil from the foundry yard.',
        dangerNote: 'Requires Biscuit present and the foundry mud clue.',
        effectSummary: 'Identifies Ndlovu’s hair oil · Adds corroborating evidence',
        requiresPartyMember: 'biscuit',
        requiresFlags: ['room_mud_seen'],
        isInspect: true,
        setFlagOnInspect: 'biscuit_hair_oil_identified',
        inspectText: 'Biscuit noses the air once, then plants himself against Ndlovu’s side of the room. The same bitter hair oil clings to the collar — the smell from the foundry yard. This is not a guess anymore.',
      },
      {
        id: 'ch4_start_grid_brant',
        label: 'Fight Ndlovu & guards on the 8×8 grid',
        detail: 'Use display cases as cover, cut the breaker, then return straight to Okoye’s offer.',
        dangerNote: 'Real grid tactics encounter.',
        effectSummary: 'Starts 8×8 Grid combat → returns to Okoye’s offer',
        effects: {
          flags: { story_return_node: 'ch4_sable_offer', is_test_encounter: false },
        },
        nextNodeId: 'ch4_sable_offer',
      },
      {
        id: 'ch4_arrest_brant',
        label: 'Present the early stamp and Room 19 ledger evidence — arrest Ndlovu',
        detail: 'Diallo takes the cuffs; the guards step aside from the glass.',
        dangerNote: 'Requires Diallo active and both the early stamp and ledger evidence.',
        effectSummary: 'Law +2 · Diallo arrests Ndlovu',
        requiresPartyMember: 'kale',
        requiresFlags: ['room_stamp_seen', 'room_ledger_seen'],
        effects: {
          traits: { law: 2 },
          trust: { kale: 1 },
          flags: { brant_arrested: true },
        },
        nextNodeId: 'ch4_sable_offer',
      },
      {
        id: 'ch4_talkdown_brant',
        label: 'Show Ndlovu the torn ledger page and talk him down',
        detail: 'Put the names and the red ink in front of him. No cuffs, no fight.',
        dangerNote: 'Requires the ledger page in hand and the Room 19 ledger evidence.',
        effectSummary: 'Law +1 · Ndlovu stands down',
        requiresFlags: ['ledger_page', 'room_ledger_seen'],
        effects: {
          traits: { law: 1 },
          flags: { brant_talked_down: true },
        },
        nextNodeId: 'ch4_sable_offer',
      },
    ],
  },

  ch4_sable_offer: {
    id: 'ch4_sable_offer',
    chapter: 4,
    title: 'Chapter 4: Okoye’s Offer',
    location: 'Registrar’s veranda · Tea service',
    timeOfDay: 'Morning',
    clockLabel: '5:45 AM',
    art: 'lodger_seawall',
    lines: [
      {
        id: 'c4so_nar_1',
        kind: 'narration',
        text: 'The gallery’s hard light has gone gray. Two cups wait on the registrar’s veranda. The proof from the gallery stays beneath Milo’s coat. Okoye does not ask him to sit.',
      },
      {
        id: 'c4so_dia_sable',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“A registry is not a story. It is how a stranger proves a room is theirs, how a child is counted, how a court knows whose claim it is hearing. The page is not the person. It is how the city is made to recognise them.”',
      },
      {
        id: 'c4so_dia_milo',
        kind: 'dialogue',
        speaker: 'Milo Okafor',
        text: '“You signed a page saying almost nobody lived in the Saltline Terraces.”',
      },
      {
        id: 'c4so_dia_sable_2',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“I signed it. I know what the page says. You think you can remove one false line and leave every other entry untouched. Every person who relies on the Registry will ask whether their home, their child’s name, their claim or their dead have also been entered for convenience.”',
      },
      {
        id: 'c4so_dia_sable_3',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“Some of those questions will be justified. Others will be fear looking for somewhere to land. Courts may stop accepting records until they can tell which are sound. The wait will not fall on officials alone.”',
      },
      {
        id: 'c4so_dia_milo_2',
        kind: 'dialogue',
        speaker: 'Milo Okafor',
        text: '“The Saltline families have already waited twelve years.”',
      },
      {
        id: 'c4so_dia_sable_4',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“I know. I can recite their names. That does not put them back. It does not make me certain the city can survive the way you mean to tell it.”',
      },
      {
        id: 'c4so_dia_milo_3',
        kind: 'dialogue',
        speaker: 'Milo Okafor',
        text: '“You want me to take the clean page while theirs stay blank.”',
      },
      {
        id: 'c4so_dia_sable_5',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“I can give you a clean record and a real exhibition under your name. A room where your work is not pasted on a wall scheduled for demolition. You can be seen for what you make. You can stop living inside a name you invented. I am asking you to leave the city’s record alone.”',
      },
    ],
    choices: [
      {
        id: 'ch4_sable_refuse',
        label: 'Refuse the tea and the exhibition',
        detail: 'Walk out wet with the Register buttoned under your coat.',
        dangerNote: 'Safe.',
        effectSummary: 'Greed −1 · Self +1',
        effects: {
          traits: { greed: -1, self: 1 },
        },
        nextNodeId: 'ch4_interlude_sable',
      },
      {
        id: 'ch4_sable_time',
        label: 'Ask for time before answering',
        detail: 'Leave the teacup cooling on his saucer.',
        dangerNote: 'Danger: Debt +2.',
        effectSummary: 'Debt +2',
        effects: {
          debt: 2,
        },
        nextNodeId: 'ch4_interlude_sable',
      },
      {
        id: 'ch4_sable_accept',
        label: 'Accept the show and intend to cheat him',
        detail: 'Take the keys and smile the way you used to.',
        dangerNote: 'Danger: Greed +3 · Law −1 · Latch −3.',
        effectSummary: 'Greed +3 · Law −1 · Latch −3',
        effects: {
          traits: { greed: 3, law: -1 },
          trust: { latch: -3 },
        },
        nextNodeId: 'ch4_interlude_sable',
      },
    ],
  },

  ch4_interlude_sable: {
    id: 'ch4_interlude_sable',
    chapter: 4,
    title: 'Interlude: Registrar Okoye',
    location: 'Registrar’s desk · Rain on ledger',
    timeOfDay: 'Morning',
    clockLabel: '6:10 AM',
    art: 'nira_interlude',
    lines: [
      {
        id: 'c4is_cap_1',
        kind: 'caption',
        text: '“You imagine I hate them. I have their names by heart.”',
      },
      {
        id: 'c4is_cap_2',
        kind: 'caption',
        text: '“I said them every night for a year. Then one night I missed one, and slept.”',
      },
    ],
    choices: [
      {
        id: 'start_chapter_5',
        label: 'Continue to Chapter 5: Roll Call',
        detail: 'Midnight is twenty minutes off. Milo’s own name joins the list.',
        dangerNote: 'Advances to Day 5 — final chapter.',
        effectSummary: 'Begin Chapter 5: Roll Call',
        nextNodeId: 'ch5_betrayals',
      },
    ],
  },

};
