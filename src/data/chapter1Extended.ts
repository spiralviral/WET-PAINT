import type { GameState, StoryNode } from '../types/game';

/** Chapter 1 Beats 4–7 strictly following story.md ("Chapter 1: Room 19"). */
export const CHAPTER_1_EXTENDED_NODES: Record<string, StoryNode> = {
  ch1_philos_bar: {
    id: 'ch1_philos_bar',
    chapter: 1,
    title: 'Chapter 1: The Lattice Room',
    location: 'The Lattice Room',
    timeOfDay: 'Afternoon',
    clockLabel: '1:15 PM',
    art: 'philos_bar',
    lines: [
      {
        id: 'p_cap_1',
        kind: 'caption',
        text: 'Green glass bottles, a chipped mirror, and the smell of wet lime. Nobody here cares if you slept. Only whether your glass sits on the tab.',
      },
      {
        id: 'p_dia_philo',
        kind: 'dialogue',
        speaker: 'Aunty Philo Mensah-Lobo',
        text: '“Sit down before the ceiling fan hits you. Tell me plain what you drank last night, and who signed under your line.”',
      },
      {
        id: 'p_nar_kale',
        kind: 'narration',
        text: 'At the corner booth sits Inspector Irawati Kale-Mbaye, notebook square with the table edge. Dry coat. Watching Milo’s hands.',
      },
      {
        id: 'p_dia_kale',
        kind: 'dialogue',
        speaker: 'Inspector Kale-Mbaye',
        text: '“Harish Kamat-Morales is on Deputy Registrar Elias Brant-Sato’s early docket. I don’t like early stamps. Show me what came out of Room 19.”',
      },
    ],
    choices: [
      {
        id: 'philo_truth',
        label: 'Tell Philo the plain truth about the tab',
        detail: 'Read her what the receipt actually says, no polish.',
        dangerNote: 'Safe. Honesty earns Philo.',
        effectSummary: 'Honesty +1 · Philo +2 · flag: philo_tab_truth',
        effects: {
          traits: { honesty: 1 },
          trust: { philo: 2 },
          flags: { philo_tab_truth: true },
        },
        isInspect: true,
        setFlagOnInspect: 'philo_tab_truth',
        inspectText:
          'You lay the facts out straight across the wet steel counter. Philo nods once and crosses out a pencil mark beside your name. “Rare thing in here before dark.”',
      },
      {
        id: 'philo_dodge',
        label: 'Bluff Philo about the tab',
        detail: 'Tell her somebody else must have run up your glass.',
        dangerNote: 'Danger: Honesty −1, Philo −1. Counts toward Philo Mensah-Lobo’s 2-lie limit.',
        effectSummary: 'Honesty −1 · Philo −1',
        effects: {
          traits: { honesty: -1 },
          trust: { philo: -1 },
        },
        isInspect: true,
        inspectText:
          'Philo sets her cloth down hard. “I stood behind this counter all night, Milo. Try a straighter story before I close the shutter.”',
      },
      {
        id: 'kale_give_ledger',
        label: 'Hand Kale the torn ledger page cleanly',
        detail: 'Log the red-ink sheet straight from your coat.',
        dangerNote: 'Only if you pocketed the ledger page. Earns Kale.',
        effectSummary: 'Law +1 · Kale +2 · flag: kale_got_ledger',
        requiresFlag: 'ledger_page',
        hideIfFlag: 'kale_got_ledger',
        effects: {
          traits: { law: 1 },
          trust: { kale: 2 },
          flags: { kale_got_ledger: true },
          removeItemId: 'item_ledger_page',
        },
        isInspect: true,
        setFlagOnInspect: 'kale_got_ledger',
        inspectText:
          'Kale slips the red-ink sheet into a dry sleeve without touching the corner. “Good. That’s one thing Brant can’t wash out.”',
      },
      {
        id: 'kale_show_photos',
        label: 'Show Kale your phone photos of Room 19',
        detail: 'Four percent battery left — mud, ink, and Brant-Sato’s early stamp.',
        dangerNote: 'Only if you photographed Room 19 first.',
        effectSummary: 'Law +1 · Kale +1',
        requiresFlag: 'room_photos',
        effects: {
          traits: { law: 1 },
          trust: { kale: 1 },
        },
        isInspect: true,
        inspectText:
          'Kale leans over the cracked screen and writes down the timestamp digit by digit. “Clean work. Rare for Orison Quay.”',
      },
      {
        id: 'recruit_both',
        label: 'Head to the rooftop with Philo and Kale',
        detail: 'Bring both women onto the night lead.',
        dangerNote: 'Recruits both. Moves to the rooftop party.',
        effectSummary: 'Recruit Philo & Kale · Next: Zoya Rahman-Silva’s rooftop',
        effects: {
          flags: { recruited_philo: true, recruited_kale: true },
        },
        nextNodeId: 'ch1_zoya_rooftop',
      },
      {
        id: 'recruit_philo_only',
        label: 'Take Aunty Philo Mensah-Lobo only',
        detail: 'Keep Kale off the rooftop until you know who she reports to.',
        dangerNote: 'Recruits Philo. Leaves Kale waiting.',
        effectSummary: 'Recruit Philo · Next: Zoya Rahman-Silva’s rooftop',
        effects: {
          flags: { recruited_philo: true },
        },
        nextNodeId: 'ch1_zoya_rooftop',
      },
      {
        id: 'recruit_kale_only',
        label: 'Take Inspector Kale-Mbaye only',
        detail: 'Let Philo guard the licensed night room and take the law upstairs.',
        dangerNote: 'Recruits Kale. Leaves Philo behind.',
        effectSummary: 'Recruit Kale · Next: Zoya Rahman-Silva’s rooftop',
        effects: {
          flags: { recruited_kale: true },
        },
        nextNodeId: 'ch1_zoya_rooftop',
      },
    ],
  },

  ch1_zoya_rooftop: {
    id: 'ch1_zoya_rooftop',
    chapter: 1,
    title: 'Chapter 1: Rooftop Party',
    location: 'Terrace above Orison Quay',
    timeOfDay: 'Night',
    clockLabel: '11:20 PM',
    art: 'zoya_rooftop',
    lines: [
      {
        id: 'z_cap_1',
        kind: 'caption',
        text: 'Wet string lights sagging across the parapet. A trumpet case propped open against a water tank.',
      },
      {
        id: 'z_nar_1',
        kind: 'narration',
        text: 'Zoya Rahman-Silva, 29, trumpet player, leans on the rusted rail drinking warm lime soda. She knows Deputy Registrar Elias Brant-Sato by his hair oil and his habit of arriving when music hides footsteps.',
      },
      {
        id: 'z_dia_1',
        kind: 'dialogue',
        speaker: 'Zoya Rahman-Silva',
        text: '“Saw him carry something heavy up the back stair last night. Wrapped tight in mill tarp. He didn’t want help.”',
      },
      {
        id: 'z_nar_2',
        kind: 'narration',
        text: 'Someone passes a folded paper square down the rail. You can take the line and let the night turn acid yellow — or say no, stay sober, and listen to every plain word Zoya Rahman-Silva has.',
      },
    ],
    choices: [
      {
        id: 'zoya_decline_drug',
        label: 'Decline and sit down sober (boring choice)',
        detail: 'No penalty. Listen carefully and get Zoya Rahman-Silva’s full account.',
        dangerNote: 'Safe. Zero Self loss, zero comedown pocket, full clue.',
        effectSummary: 'No penalty · Essential clue gained · Clear-headed',
        effects: {
          flags: { zoya_declined_drug: true, zoya_clue_brant: true },
        },
        nextNodeId: 'ch1_zoya_after',
      },
      {
        id: 'zoya_take_drug',
        label: 'Take the cocaine (acid yellow)',
        detail: 'Instant certainty, numb gums, jaw locked, talking over everyone. Then a mean flat dawn.',
        dangerNote: 'Danger: Self −1 · Mouth −2 next fight · Adds Comedown burden to Ten Pockets.',
        effectSummary: 'Self −1 · Mouth −2 · Acid yellow bleed · Comedown pocket',
        effects: {
          flags: { zoya_night_taken: true, zoya_took_drug: true, zoya_clue_brant: true },
        },
        nextNodeId: 'ch1_zoya_after',
      },
    ],
  },

  ch1_zoya_after: {
    id: 'ch1_zoya_after',
    chapter: 1,
    title: 'Chapter 1: After the Last Set',
    location: 'Terrace landing',
    timeOfDay: 'Night',
    clockLabel: '12:40 AM',
    art: 'zoya_silhouette',
    lines: [
      {
        id: 'za_nar_1',
        kind: 'narration',
        text: 'The crowd thins down to wet cups and folded chairs. Zoya Rahman-Silva clicks her trumpet case shut and looks straight at Milo.',
      },
      {
        id: 'za_dia_1',
        kind: 'dialogue',
        speaker: 'Zoya Rahman-Silva',
        text: '“My place is two floors down. If you’re clear-headed and you want to come downstairs with me, say yes plainly. If not, no hard feelings.”',
      },
      {
        id: 'za_nar_2',
        kind: 'narration',
        text: 'Both adults. Clear question, clear yes or no. Desire never counts as forgiveness, and this is not a punishment route.',
      },
    ],
    choices: [
      {
        id: 'zoya_go_downstairs',
        label: '“Yes — let’s go downstairs together” (only when both are clear-headed)',
        detail: 'Mutual, unhurried, awkward and warm in silhouette. Cut to rain on the ceiling fan in the morning.',
        dangerNote: 'Not available if Milo took the night substance. Not a punishment route.',
        effectSummary: 'flag: zoya_went_downstairs · Morning-after honesty choice with Nira',
        hideIfFlag: 'zoya_took_drug',
        effects: {
          flags: { zoya_went_downstairs: true },
        },
        nextNodeId: 'ch1_confession',
      },
      {
        id: 'zoya_say_no',
        label: '“Thank you, Zoya Rahman-Silva — I’ll head down alone tonight”',
        detail: 'Shake her hand at the iron stair and walk back out into the monsoon.',
        dangerNote: 'Safe. Zero penalty.',
        effectSummary: 'Clean goodbye · Next: Confession to Nira',
        nextNodeId: 'ch1_confession',
      },
    ],
  },

  ch1_confession: {
    id: 'ch1_confession',
    chapter: 1,
    title: 'Chapter 1: Confession',
    location: 'Orison Quay stair',
    timeOfDay: 'Morning',
    clockLabel: '6:30 AM',
    art: 'room19_door',
    lines: [
      {
        id: 'c_cap_1',
        kind: 'caption',
        text: 'Don’t say it if you can’t pay for it.',
      },
      {
        id: 'c_nar_1',
        kind: 'narration',
        text: 'The painted lettering on Door 19 looks softer around the wet edges. Nira waits on the landing with her file zipped dry inside her jacket.',
      },
      {
        id: 'c_dia_1',
        kind: 'dialogue',
        speaker: 'Nira Sawant-Bello',
        text: '“Say it once without improving the sentence. Did you ever own a studio on Orison Quay?”',
      },
    ],
    choices: [
      {
        id: 'zoya_tell_nira_plain',
        label: 'Tell Nira plainly you went downstairs with Zoya Rahman-Silva last night',
        detail: 'No hedging, no story. Not a punishment route.',
        dangerNote: 'Only if you went downstairs with Zoya Rahman-Silva.',
        effectSummary: 'Honesty +1',
        requiresFlag: 'zoya_went_downstairs',
        hideIfFlag: 'zoya_told_nira',
        effects: {
          traits: { honesty: 1 },
          flags: { zoya_told_nira: true },
        },
        isInspect: true,
        setFlagOnInspect: 'zoya_told_nira',
        inspectText:
          '“Okay,” Nira says flatly, not angry and not amused. “Thank you for not making me guess. Now answer the door question.”',
      },
      {
        id: 'zoya_dodge_nira',
        label: 'Dodge the question about where you slept',
        detail: 'Say you stayed up talking music and leave the rest blank.',
        dangerNote: 'Only if you went downstairs with Zoya Rahman-Silva. Honesty −1.',
        effectSummary: 'Honesty −1',
        requiresFlag: 'zoya_went_downstairs',
        hideIfFlag: 'zoya_told_nira',
        effects: {
          traits: { honesty: -1 },
          flags: { zoya_told_nira: true },
        },
        isInspect: true,
        setFlagOnInspect: 'zoya_told_nira',
        inspectText:
          'Nira taps her pen against the folder once. “Fine. Your business. Now answer about the studio.”',
      },
      {
        id: 'confess_room19_yes',
        label: 'Confess: “There was never a studio.”',
        detail: 'Undo the lie at the door. Frees 1 pocket slot. The room fades tonight — with any clue left inside.',
        dangerNote: 'Best truth. Honesty +2 · Nira +2 · flag: room_confessed.',
        effectSummary: 'Honesty +2 · Nira +2 · Frees Lie pocket · Room fades tonight',
        effects: {
          flags: { room_faded: true },
        },
        nextNodeId: 'ch1_interlude_nira',
      },
      {
        id: 'confess_room19_no',
        label: 'Keep the lie alive for now',
        detail: 'Say the lease is real and buy yourself one more night.',
        dangerNote: 'Danger: keeps 1 lie slot filled in Ten Pockets. Moves you closer to “The Better Man” ending.',
        effectSummary: 'Lie kept · 1 pocket stays red',
        nextNodeId: 'ch1_interlude_nira',
      },
    ],
  },

  ch1_interlude_nira: {
    id: 'ch1_interlude_nira',
    chapter: 1,
    title: 'Interlude: Nira',
    location: 'Nira’s desk · Rain on glass',
    timeOfDay: 'Morning',
    clockLabel: '7:10 AM',
    art: 'nira_interlude',
    lines: [
      {
        id: 'ni_cap_1',
        kind: 'caption',
        text: '“I keep a list of what men tell me. It isn’t bitterness. It’s filing.”',
      },
      {
        id: 'ni_cap_2',
        kind: 'caption',
        text: '“His went: studio, mural, sober, brother.”',
      },
      {
        id: 'ni_cap_3',
        kind: 'caption',
        text: '“I underlined the last one and hated myself for hoping.”',
      },
    ],
    choices: [
      {
        id: 'start_chapter_2',
        label: 'Continue to Chapter 2: He Looked Fine',
        detail: 'Morning local at 8:10 AM — a smiling Kabir hangs from the footboard.',
        dangerNote: 'Advances to Day 2. Rotating recruits left behind lose 1 trust.',
        effectSummary: 'Begin Chapter 2: He Looked Fine',
        effects: {
          flags: { ch1_complete: true },
        },
        nextNodeId: 'ch2_station',
      },
      {
        id: 'finish_chapter_1',
        label: 'Stop here & review Chapter 1 summary',
        detail: 'Review carried flags, seed variations, pocket burdens, and the ending-order ledger.',
        dangerNote: 'Saves Chapter 1 completion and opens the summary screen.',
        effectSummary: 'Complete Chapter 1',
        effects: {
          flags: { ch1_complete: true },
        },
      },
    ],
  },
};

export const CHAPTER_1_EXTENDED_REACTIONS: Record<string, { title: string; text: string }> = {
  recruit_both: {
    title: 'Philo and Kale both climb aboard',
    text: 'Philo wraps dry towels around two glasses; Kale zips her notebook dry. Both watch the road up Orison Quay differently.',
  },
  recruit_philo_only: {
    title: 'Philo locks the shutter behind you',
    text: '“Keep your voice low on the roof,” she mutters. “Rich folks hate a loud truth.”',
  },
  recruit_kale_only: {
    title: 'Kale checks the rain gauge',
    text: '“Brant stays dry while clerks die,” she says. “Let’s see what the trumpet player actually saw.”',
  },
  zoya_decline_drug: {
    title: 'Clear-headed on the parapet',
    text: 'You keep your hands flat on the iron rail and listen to every beat. Zoya Rahman-Silva gives you the exact hour, the mill tarp, the two shadows on the back stair, and Brant-Sato’s hair oil. No hangover tax.',
  },
  zoya_take_drug: {
    title: 'Acid yellow floods the rooftop',
    text: 'Everything sharpens to a loud buzzing glare. You talk over Zoya Rahman-Silva twice, feel brilliant, miss half her timeline, still hear Brant carried something heavy upstairs — and then dawn lands flat and mean in your pockets.',
  },
  zoya_go_downstairs: {
    title: 'Silhouette, then morning rain',
    text: 'A stuck bolt, warm laughter, clumsy honest hands in silhouette. Morning arrives with tea on the sill and zero pretence. You owe nobody a false story.',
  },
  zoya_say_no: {
    title: 'A clean goodbye on the stairs',
    text: 'Zoya Rahman-Silva nods with no sting at all. “Find that clerk’s name before the river does.”',
  },
  confess_room19_yes: {
    title: 'Room 19 begins to thin',
    text: '“Confession undoes the magic, not the hurt.” Nira stares through the paint as it loosens under the damp. One pocket opens in your coat.',
  },
  confess_room19_no: {
    title: 'The painted name holds solid',
    text: 'Door 19 stays stubbornly real behind you. The lie keeps occupying a pocket in your coat — and the city keeps watching.',
  },
  finish_chapter_1: {
    title: 'Chapter 1 Complete',
    text: 'All choices, clues, recruited allies, night flags, and confession state are preserved for Chapter 2.',
  },
};

export function getDynamicChapter1LineText(state: GameState, lineId: string, baseText: string): string {
  if (lineId === 'z_cap_1') {
    return `A ${state.variations.zoyaParty} on the wet terrace. String lights sagging across the parapet. A trumpet case propped open against a water tank.`;
  }
  if (lineId === 'p_dia_philo') {
    return `“Sit down before the ceiling fan hits you. Tell me plain about the ${state.variations.receiptDrink}, and why ${state.variations.receiptPartner} signed below your line.”`;
  }
  if (lineId === 'za_nar_1' && state.flags.zoya_took_drug) {
    return 'The dawn turns flat and mean behind your eyes. Your jaw aches. Zoya Rahman-Silva packs her horn quietly and keeps a careful distance.';
  }
  if (lineId === 'za_dia_1' && state.flags.zoya_took_drug) {
    return '“You’re wired and shaking, Milo. Go home, drink water, and call somebody you trust.”';
  }
  if (lineId === 'c_nar_1') {
    if (state.flags.room_photos && state.flags.ledger_page) {
      return 'You have both the photos and the torn page safe outside. Nira waits on the landing with her file zipped dry inside her jacket.';
    }
    if (state.flags.room_photos) {
      return 'Your phone photos are safe outside; anything still inside Room 19 fades with it tonight.';
    }
    if (state.flags.ledger_page) {
      return 'The torn page is safe outside; any clue left on the boards fades if the room disappears.';
    }
    return 'Any clue still inside Room 19 will fade tonight if you confess — the story stays honest either way.';
  }
  return baseText;
}
