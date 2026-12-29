import type { StoryNode } from '../types/game';

export const CHAPTER_5_NODES: Record<string, StoryNode> = {
  /* =========================================================================
   * CHAPTER 5: ROLL CALL (Lie: "I'm not the type who disappears.")
   * ========================================================================= */
  ch5_betrayals: {
    id: 'ch5_betrayals',
    chapter: 5,
    title: 'Chapter 5: Roll Call',
    location: 'Koru Bellhouse steps · Before midnight',
    timeOfDay: 'Night',
    clockLabel: '11:40 PM',
    art: 'title',
    lines: [
      {
        id: 'c5b_cap_1',
        kind: 'caption',
        text: 'Midnight is twenty minutes off. My left hand has been missing since the tram.',
      },
      {
        id: 'c5b_nar_1',
        kind: 'narration',
        text: 'Every companion at Trust 2 or lower is waiting at the bottom step. If they have not warned you already, you hear them first. Then they turn one by one, in the order you know them. Any one can still be won back with one costly plain truth — no polish, no bargaining.',
      },
    ],
    choices: [
      {
        id: 'ch5_hold_steady',
        label: 'Own every broken promise out loud on the steps',
        detail: 'Stand square in the rain so anyone still watching knows where to find you.',
        dangerNote: 'Safe. Steadies shaky companions before the climb.',
        effectSummary: 'Honesty +1 · Aoife +1 · Next: The stairs',
        effects: {
          traits: { honesty: 1 },
          trust: { nira: 1 },
        },
        nextNodeId: 'ch5_stairs',
      },
      {
        id: 'ch5_push_past',
        label: 'Push straight past the crowd toward the Koru Bell Tower',
        detail: 'Don’t stop for explanations while the roll call bell warms up.',
        dangerNote: 'Danger: Mercy −1.',
        effectSummary: 'Mercy −1 · Next: The stairs',
        effects: {
          traits: { mercy: -1 },
        },
        nextNodeId: 'ch5_stairs',
      },
    ],
  },

  ch5_stairs: {
    id: 'ch5_stairs',
    chapter: 5,
    title: 'Chapter 5: The Crowd on the Stairs',
    location: 'Koru Bellhouse stone stairway',
    timeOfDay: 'Night',
    clockLabel: '11:46 PM',
    art: 'police_both',
    lines: [
      {
        id: 'c5st_nar_1',
        kind: 'narration',
        text: 'Guards, neighbours, and people who would rather not know jam the wet stone landing. Every Saltline Terraces resident brought safely up counts when the roll is read.',
      },
    ],
    choices: [
      {
        id: 'ch5_stairs_talk',
        label: 'Speak plain to the neighbours and clear a lane for the residents',
        detail: 'Let the people from behind the hoardings walk up in daylight glare.',
        dangerNote: 'Best for Names Read.',
        effectSummary: 'Mercy +1 · Witnesses +2',
        effects: {
          traits: { mercy: 1 },
          witnesses: 2,
        },
        nextNodeId: 'ch5_dmt_pillai',
      },
      {
        id: 'ch5_stairs_force',
        label: 'Shove straight through the uniform cordon',
        detail: 'Fast, loud, leaves bruises on people who didn’t sign Okoye’s ink.',
        dangerNote: 'Danger: Law −1 · Mercy −1.',
        effectSummary: 'Law −1 · Mercy −1',
        effects: {
          traits: { law: -1, mercy: -1 },
        },
        nextNodeId: 'ch5_dmt_pillai',
      },
    ],
  },

  ch5_dmt_pillai: {
    id: 'ch5_dmt_pillai',
    chapter: 5,
    title: 'Chapter 5: Behind the Bell',
    location: 'Belfry ledge · With Bastian Nguyen',
    timeOfDay: 'Night',
    clockLabel: '11:51 PM',
    art: 'zoya_rooftop',
    lines: [
      {
        id: 'c5d_cap_1',
        kind: 'caption',
        text: 'Taken, the room folds open into every colour. Moving geometry, the Lodgers, and no good words afterwards.',
      },
      {
        id: 'c5d_dia_lodger',
        kind: 'dialogue',
        speaker: 'Bastian Nguyen / The Lodger',
        text: '“You make things that are not so,” it says. “Would you like to keep one forever?”',
      },
    ],
    choices: [
      {
        id: 'ch5_ask_ink_sober',
        label: 'Decline the DMT and ask over tea: “Why did you give Okoye the ink?”',
        detail: 'Bastian Nguyen answers plainly: any believer can withdraw belief. Okoye starts at 7 Resolve.',
        dangerNote: 'Safe. Zero Self loss, zero comedown pocket, full advantage.',
        effectSummary: 'No penalty · Okoye weakened (7 Resolve)',
        effects: {
          flags: { ch5_declined_drug: true, sable_secret_known: true },
        },
        nextNodeId: 'ch5_final_fights',
      },
      {
        id: 'ch5_dmt_ink',
        label: 'Take DMT (every colour) and ask: “Why did you give Okoye the ink?”',
        detail: 'A few minutes that feel enormous. Same true answer, heavier bill.',
        dangerNote: 'Danger: Self −1 · Mouth −2 next fight · Adds Comedown burden.',
        effectSummary: 'Self −1 · Every colour bleed · Okoye weakened (7 Resolve)',
        effects: {
          flags: { ch5_night_taken: true, ch5_took_drug: true, sable_secret_known: true },
        },
        nextNodeId: 'ch5_final_fights',
      },
      {
        id: 'ch5_dmt_real_nira',
        label: 'Answer: “No. She can have the real one.”',
        detail: 'Refuse the neat fiction. Keep the flawed real man standing in the rain.',
        dangerNote: 'Safe. Strong honesty & self-control.',
        effectSummary: 'Honesty +1 · Self +2 · Okoye weakened (7 Resolve)',
        effects: {
          traits: { honesty: 1, self: 2 },
          flags: { ch5_real_nira_chosen: true, sable_secret_known: true },
        },
        nextNodeId: 'ch5_final_fights',
      },
      {
        id: 'ch5_dmt_erase_self',
        label: 'Answer: “Make it so I never said anything to her.”',
        detail: 'Ask to erase the whole bad night from Aoife’s memory.',
        dangerNote: 'Danger: Honesty −3 · Debt +5 (adds 1 Debt burden pocket).',
        effectSummary: 'Honesty −3 · Debt +5',
        effects: {
          traits: { honesty: -3 },
          debt: 5,
        },
        nextNodeId: 'ch5_final_fights',
      },
    ],
  },

  ch5_final_fights: {
    id: 'ch5_final_fights',
    chapter: 5,
    title: 'Chapter 5: Okoye & the Bell',
    location: 'Koru Bell Tower gallery',
    timeOfDay: 'Night',
    clockLabel: '11:56 PM',
    art: 'koru_bell_tower',
    lines: [
      {
        id: 'c5ff_nar_1',
        kind: 'narration',
        text: 'Okoye waits beside the bronze bell rope. Four cards lie on the rail between you: Order, Peace, Necessity and Grief. The roll call continues below.',
      },
      {
        id: 'c5ff_dia_order',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“Order. A deed is how a stranger proves a room is theirs. A birth entry lets a child be counted. A death record tells a family the city has not misplaced one of its own. The page is not the person. It is how the city is forced to recognise them.”',
      },
      {
        id: 'c5ff_dia_peace',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“Peace. You will call this one false list. The city will hear that the record itself can lie. People will ask whether their deeds, births and deaths are next. Some will be right to ask. Others will be afraid. Both will stand outside the same office.”',
      },
      {
        id: 'c5ff_dia_necessity',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“Necessity. I believed the city would come down if I told the truth. I still believe the damage may spread beyond this tower. You have proved what I signed; you have not made its correction painless.”',
      },
      {
        id: 'c5ff_dia_grief',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“Grief. I knew their names. I said them every night for a year. Then one night I missed one, and slept. I could remember them perfectly and still leave them where I put them.”',
      },
      {
        id: 'c5ff_dia_sable',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“Tell them, and nobody trusts a deed, a court or a birth certificate again. Is your conscience worth that?”',
      },
    ],
    choices: [
      {
        id: 'ch5_start_sable_duel',
        label: 'Face Okoye in the final Card Duel',
        detail: 'Proof-backed Truth hits twice as hard. Starts at 7 Resolve if you learned the ink secret.',
        dangerNote: 'Final playable duel → returns to the last confession.',
        effectSummary: 'Starts Card Duel vs Okoye → returns to last confession',
        effects: {
          flags: { story_return_node: 'ch5_last_confession', is_test_encounter: false },
        },
        nextNodeId: 'ch5_last_confession',
      },
      {
        id: 'ch5_speak_past_sable',
        label: 'Withdraw your belief and step past him toward the rope',
        detail: 'Plain refusal without letting his calm voice buy one more minute.',
        dangerNote: 'Safe with Honesty.',
        effectSummary: 'Honesty +1 · Next: Last confession',
        effects: {
          traits: { honesty: 1 },
        },
        nextNodeId: 'ch5_last_confession',
      },
    ],
  },

  ch5_last_confession: {
    id: 'ch5_last_confession',
    chapter: 5,
    title: 'Chapter 5: The Last Confession',
    location: 'Belfry rail · 11:59 PM',
    timeOfDay: 'Night',
    clockLabel: '11:59 PM',
    art: 'room19_door',
    lines: [
      {
        id: 'c5lc_cap_1',
        kind: 'caption',
        text: 'Don’t say it if you can’t pay for it.',
      },
      {
        id: 'c5lc_nar_1',
        kind: 'narration',
        text: 'Milo’s own name sits near the bottom of the wet roll-call sheet. One last minute before midnight strikes: confess Lie #5 — and any earlier lie still sitting heavy in your coat.',
      },
    ],
    choices: [
      {
        id: 'confess_disappear_yes',
        label: 'Confess: “I’ve been wanting to disappear from this conversation since it began.”',
        detail: 'Undo Lie #5. Frees the last lie slot in Ten Pockets.',
        dangerNote: 'Best truth. Honesty +2 · flag: disappear_confessed.',
        effectSummary: 'Honesty +2 · Frees Lie #5 pocket',
        nextNodeId: 'ch5_interlude_biscuit',
      },
      {
        id: 'confess_all_kept_here',
        label: 'Confess Lie #5 AND every earlier lie you still kept',
        detail: 'Empty your red pockets right on the belfry floor before midnight.',
        dangerNote: 'Clears all 5 base lies at once. Honesty +2 per lie confessed.',
        effectSummary: 'Clears remaining base lies · +2 Honesty each',
        nextNodeId: 'ch5_interlude_biscuit',
      },
      {
        id: 'confess_disappear_no',
        label: 'Keep the lie alive until the bell hits twelve',
        detail: 'Stand silent while your own name stays on the erased page.',
        dangerNote: 'Danger: keeps Lie #5 in Ten Pockets. May force The Better Man.',
        effectSummary: 'Lie kept · 1 pocket stays red',
        nextNodeId: 'ch5_interlude_biscuit',
      },
    ],
  },

  ch5_interlude_biscuit: {
    id: 'ch5_interlude_biscuit',
    chapter: 5,
    title: 'Interlude: Biscuit',
    location: 'Koru Bellhouse bottom step · Midnight',
    timeOfDay: 'Night',
    clockLabel: '12:00 AM',
    art: 'aftermath',
    lines: [
      {
        id: 'c5ib_cap_1',
        kind: 'caption',
        text: '“A kid said I could talk. I’ve been stuck with it since.”',
      },
      {
        id: 'c5ib_cap_2',
        kind: 'caption',
        text: '“You know what nobody asks a dog born from a lie? If he wants to be true.”',
      },
    ],
    choices: [
      {
        id: 'to_ending_choice',
        label: 'Face the Midnight Roll Call (Choose your ending)',
        detail: 'Checks unconfessed lies + Debt penalty first, exactly as written in the story bible.',
        dangerNote: '3+ effective lies forces The Better Man.',
        effectSummary: 'Evaluate endings',
        nextNodeId: 'ch5_choose_ending',
      },
    ],
  },

  /* =========================================================================
   * ENDING CHECK & PLAYABLE ENDING SCENES + LINE 30 + LODGER'S QUESTION
   * ========================================================================= */
  ch5_choose_ending: {
    id: 'ch5_choose_ending',
    chapter: 5,
    title: 'The Endings, in Order of Checking',
    location: 'Koru Bellhouse roof · Midnight',
    timeOfDay: 'Night',
    clockLabel: '12:01 AM',
    art: 'lodger_seawall',
    lines: [
      {
        id: 'ce_nar_1',
        kind: 'narration',
        text: 'The monsoon drops flat across Veyra Quay. First count unconfessed lies, adding 1 if Debt is 5 or more. Three or more forces The Better Man.',
      },
    ],
    choices: [
      {
        id: 'pick_names_read',
        label: 'Ending: Names Read',
        detail: 'Residents reading their own names into the rain.',
        dangerNote: 'Needs: Gate order, register, 20+ witnesses, Honesty 3+, Mercy 2+.',
        effectSummary: 'Play ending: Names Read',
        effects: { flags: { selected_ending: 'names_read' } },
        nextNodeId: 'end_names_read',
      },
      {
        id: 'pick_official_truth',
        label: 'Ending: Official Truth',
        detail: 'A judge’s stamp over half a page.',
        dangerNote: 'Needs: Gate order, register, Law 2+.',
        effectSummary: 'Play ending: Official Truth',
        effects: { flags: { selected_ending: 'official_truth' } },
      nextNodeId: 'end_official_truth',
      },
      {
        id: 'pick_broken_bell',
        label: 'Ending: Broken Bell',
        detail: 'Deeds and records bleaching blank across the city.',
        dangerNote: 'Always available (when not forced into The Better Man).',
        effectSummary: 'Play ending: Broken Bell',
        effects: { flags: { selected_ending: 'broken_bell' } },
        nextNodeId: 'end_broken_bell',
      },
      {
        id: 'pick_new_registrar',
        label: 'Ending: New Registrar',
        detail: 'Milo offering someone tea.',
        dangerNote: 'Needs: Register, Greed 3+.',
        effectSummary: 'Play ending: New Registrar',
        effects: { flags: { selected_ending: 'new_registrar' } },
        nextNodeId: 'end_new_registrar',
      },
      {
        id: 'pick_better_man',
        label: 'Ending: The Better Man (forced by 3+ effective lies)',
        detail: 'The double at Aoife’s door, Milo’s reflection shouting.',
        dangerNote: 'Forced when unconfessed lies (+1 if Debt ≥ 5) total 3 or more.',
        effectSummary: 'Play ending: The Better Man',
        effects: { flags: { selected_ending: 'better_man' } },
        nextNodeId: 'end_better_man',
      },
    ],
  },

};
