import type { StoryNode } from '../types/game';

export const CHAPTER_2_NODES: Record<string, StoryNode> = {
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
        nextNodeId: 'ch2_refuge_requests',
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

  ch2_refuge_requests: {
    id: 'ch2_refuge_requests',
    chapter: 2,
    title: 'Chapter 2: What the Residents Want',
    location: 'Kestrel Cistern Refuge',
    timeOfDay: 'Night',
    clockLabel: '12:32 AM',
    art: 'room19_inside',
    lines: [
      {
        id: 'c2rr_cap_1',
        kind: 'caption',
        text: 'Nobody here is a vote, a number, or a proof object.',
      },
      {
        id: 'c2rr_nar_1',
        kind: 'narration',
        text: 'The people who made it out tell you what they need. You can back a request or set it aside; neither choice changes what happened to the others.',
      },
    ],
    choices: [],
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

};
