import type { GameState, StoryNode } from '../types/game';
import { OPENING_ITEMS } from './itemsAndScars';

/**
 * Full playable Chapters 2–5, interludes, all 5 endings, Line 30 scene,
 * and the Lodger's seawall question — strictly faithful to Wet_Paint_story_bible_3e81b42c.md.
 */
export const CHAPTER_2_TO_5_NODES: Record<string, StoryNode> = {
  /* =========================================================================
   * CHAPTER 2: HE LOOKED FINE (Lie: "I saw your brother. He looked fine.")
   * ========================================================================= */
  ch2_station: {
    id: 'ch2_station',
    chapter: 2,
    title: 'Chapter 2: He Looked Fine',
    location: 'Veyra Quay Loop Line platform',
    timeOfDay: 'Morning',
    clockLabel: '8:10 AM',
    art: 'aftermath',
    lines: [
      {
        id: 'c2s_cap_1',
        kind: 'caption',
        text: 'He’s on the 8:10 local, hanging from the door, smiling. The wind does not move his hair.',
      },
      {
        id: 'c2s_nar_1',
        kind: 'narration',
        text: 'A clerk from Registrar Okoye’s office raises a brass camera from the bridge steps. The man on the footboard looks like Idris Mensah, except he never blinks and repeats “I’m fine” to strangers buying tea.',
      },
      {
        id: 'c2s_dia_nira',
        kind: 'dialogue',
        speaker: 'Aoife Mensah',
        text: '“Don’t grab him in front of the cameras,” Aoife whispers, gripping her folder dry against her ribs. “Wait — look at his cuffs. That isn’t skin.”',
      },
    ],
    choices: [
      {
        id: 'ch2_station_tell',
        label: 'Tell the crowd plainly: “He isn’t Idris”',
        detail: 'Shout over the whistle before Okoye’s clerk takes another frame.',
        dangerNote: 'Safe with Honesty. Crowd stares; you lose the element of surprise.',
        effectSummary: 'Honesty +1 · Witnesses +1',
        effects: {
          traits: { honesty: 1 },
          witnesses: 1,
          flags: { ch2_station_approach: 'told_crowd' },
        },
        nextNodeId: 'ch2_pillai',
      },
      {
        id: 'ch2_station_tail',
        label: 'Say nothing and tail him down the footbridge',
        detail: 'Keep your coat collar up and match his stiff pace toward the Night Pharmacy Arcade.',
        dangerNote: 'Safe choice. Steady nerves.',
        effectSummary: 'Self +1 · flag: ch2_station_tailed',
        effects: {
          traits: { self: 1 },
          flags: { ch2_station_approach: 'tailed', ch2_station_tailed: true },
        },
        nextNodeId: 'ch2_pillai',
      },
      {
        id: 'ch2_station_grab',
        label: 'Grab his forearm at the barrier',
        detail: 'Find out right now what holds a spoken lie together.',
        dangerNote: 'Danger: Law −1. His arm is cold and wet like fresh paint.',
        effectSummary: 'Law −1 · Learns the double is wet paint',
        effects: {
          traits: { law: -1 },
          flags: { ch2_station_approach: 'grabbed', ch2_touched_false_kabir: true },
        },
        nextNodeId: 'ch2_pillai',
      },
    ],
  },

  ch2_pillai: {
    id: 'ch2_pillai',
    chapter: 2,
    title: 'Chapter 2: Above the Night Pharmacy',
    location: 'Night Pharmacy Arcade landing',
    timeOfDay: 'Afternoon',
    clockLabel: '12:20 PM',
    art: 'philos_bar',
    lines: [
      {
        id: 'c2p_cap_1',
        kind: 'caption',
        text: 'They rent rooms above the night pharmacy, pay in exact change, and may not be from Earth. Nobody finds this more remarkable than the rent.',
      },
      {
        id: 'c2p_nar_1',
        kind: 'narration',
        text: 'Bastian Nguyen sets four exact coins beside a tin of cough drops. He cannot say an untrue thing. Beside the stairwell, Latch counts exit doors with both eyes, and a filthy stray dog watches Milo’s dry palm with yellow suspicion.',
      },
      {
        id: 'c2p_dia_pillai',
        kind: 'dialogue',
        speaker: 'Bastian Nguyen',
        text: '“Is he her brother?” “No.” “Is her brother alive?” “Yes. You did not know that when you said it.”',
      },
    ],
    choices: [
      {
        id: 'ch2_kind_biscuit',
        label: 'Buy Biscuit a warm bun for nothing in return',
        detail: 'No favour asked, no trick behind your hand. A talking dog remembers who meant it.',
        dangerNote: 'Safe. Earns Biscuit’s trust toward keeping him alive at the end.',
        effectSummary: 'Good +1 · Biscuit +2 · Recruits Biscuit',
        isInspect: true,
        setFlagOnInspect: 'recruited_biscuit',
        effects: {
          traits: { good: 1 },
          trust: { biscuit: 2 },
          flags: { recruited_biscuit: true },
        },
        inspectText:
          'Biscuit sniffs the wrapper, swears at a passing bicycle, and decides your left cuff is dry enough to trot beside. “Fair’s fair,” he says.',
      },
      {
        id: 'ch2_recruit_latch',
        label: 'Recruit Latch (promise nobody learns where the drains open)',
        detail: 'Latch talks too fast and knows every dry grate under the mills.',
        dangerNote: 'Earns Latch. Breaking this promise later triggers his warning.',
        effectSummary: 'Latch +1 · Recruits Latch · Drain lead',
        effects: {
          trust: { latch: 1 },
          flags: { recruited_latch: true, ch2_latch_promised: true },
        },
        nextNodeId: 'ch2_orchard_mushrooms',
      },
      {
        id: 'ch2_leave_latch_alone',
        label: 'Keep moving alone toward the Mistral Orchard',
        detail: 'Let Latch keep his stairs to himself and head out before high tide.',
        dangerNote: 'Latch stays wary (−1). You still reach the orchard.',
        effectSummary: 'Latch −1 · Next: Mistral Orchard',
        effects: {
          trust: { latch: -1 },
        },
        nextNodeId: 'ch2_orchard_mushrooms',
      },
    ],
  },

  ch2_orchard_mushrooms: {
    id: 'ch2_orchard_mushrooms',
    chapter: 2,
    title: 'Chapter 2: The Flooded Orchard',
    location: 'Orchard behind the Ravelin Turbine Yards',
    timeOfDay: 'Night',
    clockLabel: '10:45 PM',
    art: 'mistral_orchard',
    lines: [
      {
        id: 'c2m_cap_1',
        kind: 'caption',
        text: 'Ankle-deep rainwater between broken mango trees. Old chalk watermarks on every brick wall.',
      },
      {
        id: 'c2m_nar_1',
        kind: 'narration',
        text: 'Somebody passes bitter caps wrapped in banana leaf. Taken, the world turns moss green: laughter about a frog turns into crying about someone’s brother, and every high-water line glows along the bricks. Declined, Yuki’s old flood chart and Latch’s chalk arrows show the exact same drain route sober.',
      },
    ],
    choices: [
      {
        id: 'ch2_decline_mushrooms',
        label: 'Decline and read the flood chart sober (boring choice)',
        detail: 'Zero penalty. Trace the real chalk watermarks to the Saltline Underdrains.',
        dangerNote: 'Safe. Zero Self loss, zero comedown pocket, full route.',
        effectSummary: 'No penalty · Drain route mapped',
        effects: {
          flags: { ch2_declined_drug: true, drain_route_mapped: true },
        },
        nextNodeId: 'ch2_grid_chase',
      },
      {
        id: 'ch2_take_mushrooms',
        label: 'Take the mushrooms (moss green)',
        detail: 'Heavy body, turning stomach, walls breathing. See where the water stood on every brick.',
        dangerNote: 'Danger: Self −1 · Legs −2 next fight · Adds Comedown burden to Ten Pockets.',
        effectSummary: 'Self −1 · Legs −2 · Moss green bleed · Comedown pocket',
        effects: {
          flags: { ch2_night_taken: true, ch2_took_drug: true, drain_route_mapped: true },
        },
        nextNodeId: 'ch2_grid_chase',
      },
    ],
  },

  ch2_grid_chase: {
    id: 'ch2_grid_chase',
    chapter: 2,
    title: 'Chapter 2: Storm Drain Chase',
    location: 'Saltline Underdrains',
    timeOfDay: 'Night',
    clockLabel: '11:40 PM',
    art: 'saltline_underdrains',
    lines: [
      {
        id: 'c2g_cap_1',
        kind: 'caption',
        text: 'Ndlovu’s lanterns swing down the culvert. The tide climbs one step every two turns.',
      },
      {
        id: 'c2g_nar_1',
        kind: 'narration',
        text: 'Three residents sit trapped behind a rusted sluice grate while Deputy Registrar Elias Ndlovu’s men seal the upper lane. You can fight it out on the 8×8 grid — or drop the dry plank across the culvert and pull everyone up before the surge lands.',
      },
    ],
    choices: [
      {
        id: 'ch2_start_grid_fight',
        label: 'Open the sluice and run the rising-tide rescue',
        detail: 'Pull the three residents through the grate, then reach the north stairs before the tide and Ndlovu’s men close the route.',
        dangerNote: 'The tide rises one row every two turns. Each resident lost costs 2 Witnesses; Composure at 0 triggers a Scar and rescue scene.',
        effectSummary: 'Dedicated underdrain rescue board · 3 residents · rising tide · telegraphed pursuers',
        effects: {
          flags: { story_return_node: 'ch2_refuge', is_test_encounter: false },
        },
        nextNodeId: 'ch2_refuge',
      },
      {
        id: 'ch2_drain_plank_safe',
        label: 'Bridge the culvert and get all three residents to the stairs',
        detail: 'Use the mill plank and Latch’s back grate cleanly. Everyone makes it out wet.',
        dangerNote: 'Safe. All 3 witnesses saved.',
        effectSummary: 'Witnesses intact · Good +1 · Next: The refuge',
        effects: {
          traits: { good: 1 },
          flags: { ch2_residents_saved: true },
        },
        nextNodeId: 'ch2_refuge',
      },
      {
        id: 'ch2_drain_rush',
        label: 'Hold the gate yourself while leaving the third man behind',
        detail: 'Fast exit through the side pipe — somebody misses the stair.',
        dangerNote: 'Danger: Witnesses −2.',
        effectSummary: 'Witnesses −2 · Law −1',
        effects: {
          traits: { law: -1 },
          witnesses: -2,
        },
        nextNodeId: 'ch2_refuge',
      },
    ],
  },

  ch2_refuge: {
    id: 'ch2_refuge',
    chapter: 2,
    title: 'Chapter 2: The Refuge',
    location: 'Dry cistern behind the Saltline Terraces',
    timeOfDay: 'Night',
    clockLabel: '12:30 AM',
    art: 'room19_inside',
    lines: [
      {
        id: 'c2r_cap_1',
        kind: 'caption',
        text: 'The real Idris is thin, irritable, and alive. He will not be rescued like luggage.',
      },
      {
        id: 'c2r_nar_1',
        kind: 'narration',
        text: 'Twelve years off the Register leaves a sharp edge on people. Yuki Baptiste stands beside the pump crank while twenty-nine names look at Milo’s paint-stained coat and vote on whether to trust him.',
      },
      {
        id: 'c2r_dia_kabir',
        kind: 'dialogue',
        speaker: 'Idris Mensah',
        text: '“Don’t look relieved, painter. You told my sister I looked fine before you knew I breathed. Now tell these people what you’re offering.”',
      },
    ],
    choices: [
      {
        id: 'ch2_refuge_secret',
        label: 'Promise to keep the refuge secret',
        detail: 'No names handed to Ndlovu, no press tip for your own comfort.',
        dangerNote: 'Safe. Earns Latch and Biscuit.',
        effectSummary: 'Good +1 · Latch +2 · Biscuit +1 · Recruits Yuki',
        effects: {
          traits: { good: 1 },
          trust: { latch: 2, biscuit: 1 },
          flags: { refuge_secret_kept: true, recruited_asha: true },
        },
        nextNodeId: 'ch2_confession',
      },
      {
        id: 'ch2_refuge_ask_them',
        label: 'Ask what the residents want before promising anything',
        detail: 'Hand the room back to the people who actually live behind the hoardings.',
        dangerNote: 'Best for solidarity. Earns Yuki Baptiste.',
        effectSummary: 'Mercy +1 · Yuki +2 · Recruits Yuki',
        effects: {
          traits: { mercy: 1 },
          trust: { asha: 2 },
          flags: { residents_consulted: true, recruited_asha: true },
        },
        nextNodeId: 'ch2_confession',
      },
      {
        id: 'ch2_refuge_overpromise',
        label: 'Promise dry flats and compensation you cannot deliver',
        detail: 'Big voice, familiar grin, zero backing.',
        dangerNote: 'Danger: Debt +2.',
        effectSummary: 'Debt +2 · Recruits Yuki',
        effects: {
          debt: 2,
          flags: { recruited_asha: true },
        },
        nextNodeId: 'ch2_confession',
      },
      {
        id: 'ch2_refuge_offer_names',
        label: 'Offer names to the Civic Police in exchange for protection',
        detail: 'Hand a partial list to the docket and hope the courts behave.',
        dangerNote: 'Danger: Latch −4, Witnesses −4.',
        effectSummary: 'Law +2 · Latch −4 · Witnesses −4',
        effects: {
          traits: { law: 2 },
          trust: { latch: -4 },
          witnesses: -4,
        },
        nextNodeId: 'ch2_confession',
      },
    ],
  },

  ch2_confession: {
    id: 'ch2_confession',
    chapter: 2,
    title: 'Chapter 2: Confession',
    location: 'Footbridge over the flooded siding',
    timeOfDay: 'Morning',
    clockLabel: '6:15 AM',
    art: 'room19_door',
    lines: [
      {
        id: 'c2c_cap_1',
        kind: 'caption',
        text: 'Don’t say it if you can’t pay for it.',
      },
      {
        id: 'c2c_nar_1',
        kind: 'narration',
        text: 'The smiling false Idris waits under the tin roof, still dry in the downpour. Aoife holds her dry umbrella over neither of you and waits.',
      },
    ],
    choices: [
      {
        id: 'confess_brother_yes',
        label: 'Confess: “I never saw your brother. I only wanted you to stop looking like that.”',
        detail: 'Undo Lie #2. Frees 1 pocket slot. The false Idris runs like wet paint.',
        dangerNote: 'Best truth. Honesty +2 · Mercy +1 · flag: brother_confessed.',
        effectSummary: 'Honesty +2 · Mercy +1 · Frees Lie pocket',
        nextNodeId: 'ch2_interlude_philo',
      },
      {
        id: 'confess_brother_no',
        label: 'Keep the lie alive: “He looked alright to me when I saw him.”',
        detail: 'Buy yourself silence and let the smiling copy stay standing.',
        dangerNote: 'Danger: keeps Lie #2 in Ten Pockets. Moves toward The Better Man.',
        effectSummary: 'Lie kept · 1 pocket stays red',
        nextNodeId: 'ch2_interlude_philo',
      },
    ],
  },

  ch2_interlude_philo: {
    id: 'ch2_interlude_philo',
    chapter: 2,
    title: 'Interlude: Aunty Mina Alvarez',
    location: 'The Lattice Room · Before opening',
    timeOfDay: 'Morning',
    clockLabel: '7:00 AM',
    art: 'philos_bar',
    lines: [
      {
        id: 'c2ip_cap_1',
        kind: 'caption',
        text: '“Rule of the house. No fighting, no singing after one, no promises.”',
      },
      {
        id: 'c2ip_cap_2',
        kind: 'caption',
        text: '“People think the last one’s a joke. I’ve mopped up after a promise.”',
      },
    ],
    choices: [
      {
        id: 'start_chapter_3',
        label: 'Continue to Chapter 3: Ninety Days',
        detail: 'Morning breakfast — someone wearing Milo’s rested face has flowers.',
        dangerNote: 'Advances to Day 3. Rotating recruits left behind lose 1 trust.',
        effectSummary: 'Begin Chapter 3: Ninety Days',
        nextNodeId: 'ch3_breakfast',
      },
    ],
  },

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
        label: 'Present the early stamp and ledger page — arrest Ndlovu cleanly',
        detail: 'Diallo takes the cuffs; the guards step aside from the glass.',
        dangerNote: 'Safe. Best for Official Truth.',
        effectSummary: 'Law +2 · Ndlovu arrested',
        effects: {
          traits: { law: 2 },
          trust: { kale: 1 },
          flags: { brant_arrested: true },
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
        text: 'Regional Registrar Marek Okoye pours hot tea with two calm fingers. He offers Milo a clean record, a dry gallery exhibition under his real name, and quiet doors shut forever.',
      },
      {
        id: 'c4so_dia_sable',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“You imagine I hate them. Tell the city everything is built on paper and watch the roofs cave in.”',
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
        text: 'Every companion at Trust 2 or lower turns at the bottom step right now. Any one of them can still be won back with one costly plain truth — no polish, no bargaining.',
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
        text: 'Registrar Okoye waits beside the bronze bell rope with four quiet words: Order, Peace, Necessity, and Grief.',
      },
      {
        id: 'c5ff_dia_sable',
        kind: 'dialogue',
        speaker: 'Registrar Okoye',
        text: '“Tell them,” Okoye says, “and nobody trusts a deed, a court or a birth certificate again. Is your conscience worth that?”',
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

export const CHAPTER_2_TO_5_REACTIONS: Record<string, { title: string; text: string }> = {
  ch2_take_mushrooms: {
    title: 'Moss green floods the orchard',
    text: 'The ground breathes under your boots. Laughter at a frog turns suddenly into crying about Idris, then about yourself. Every high-water mark glows along the wet brick walls.',
  },
  ch2_decline_mushrooms: {
    title: 'Steady boots, real chart',
    text: 'You read Yuki’s waterproof flood chart under a pocket torch and mark every turn toward the Saltline Underdrains with zero hangover tax.',
  },
  confess_brother_yes: {
    title: 'The false Idris dissolves',
    text: 'His painted smile runs gray down his collar into the puddle. One red slot opens in your coat.',
  },
  ch3_take_mdma: {
    title: 'Rose floods the Serein Cinema',
    text: 'Warm speakers, sore teeth, true things leaving your mouth too fast. You catch the Better Milo standing dry beneath the bulbs — a hollow low waits tomorrow.',
  },
  ch3_decline_mdma: {
    title: 'Awkward and clear-headed',
    text: 'Standing stiff by the bass cabinet pays off: the Better Milo never once sweats in the hot room.',
  },
  confess_drink_yes: {
    title: 'The double loses his outline',
    text: 'Confession undoes the magic, not the habit. Nobody pretends you’re cured — only honest.',
  },
  ch4_take_lsd: {
    title: 'Electric blue climbs the archive walls',
    text: 'The clock ticks sideways and earlier paint rises out of the plaster like wet ribs. You spot the false restoration seam — and lose the night to no sleep.',
  },
  ch4_decline_lsd: {
    title: 'Low lamp, sharp eye',
    text: 'A painter’s angle catches every layer of overpaint without borrowing a minute from tomorrow.',
  },
  confess_mural_yes: {
    title: 'The frame opens clean',
    text: 'Pavel Costa’s true register drops dry and whole into your hands.',
  },
  confess_mural_no: {
    title: 'Canvas ripped open',
    text: 'The damaged register tears across six names. Six witnesses vanish from the ink.',
  },
  ch5_dmt_ink: {
    title: 'Every colour behind the bell',
    text: 'For a few minutes that feel like a lifetime, moving geometry explains how a lie grows teeth. Any believer can withdraw belief — Okoye drops to 7 Resolve.',
  },
  ch5_ask_ink_sober: {
    title: 'Tea behind the bell',
    text: 'Bastian Nguyen answers straight without leaving the floor. Any believer can withdraw belief — Okoye drops to 7 Resolve.',
  },
  confess_all_kept_here: {
    title: 'Every red pocket emptied',
    text: 'You read each lie out loud before midnight strikes. The coat hangs light. Whatever happens next happens true.',
  },
  lodger_ans_yes: {
    title: '“It may become so.”',
    text: 'The Lodger folds its hands on the concrete wall beside you as first light hits the bay.',
  },
  lodger_ans_no: {
    title: 'Exact change on concrete',
    text: 'The Lodger nods once and leaves three dry coins on the seawall before walking off.',
  },
  lodger_ans_dont_know: {
    title: 'Sunrise on the seawall',
    text: 'The Lodger has never heard anything so accurate. It stays beside you while the monsoon thins.',
  },
};
