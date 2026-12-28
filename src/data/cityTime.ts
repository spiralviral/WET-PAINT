import type { TimeOfDay } from '../types/game';

export type CityLocationId =
  | 'tank_bunder'
  | 'philos_bar'
  | 'records_hall'
  | 'rooftop_terrace'
  | 'salt_chawl_drains';

export interface CityLocationDef {
  id: CityLocationId;
  name: string;
  shortRole: string;
  dangerNote: string;
  timeFlavor: Record<TimeOfDay, string>;
  goodRollText: string;
  badRollText: string;
  goodEffectLabel: string;
  badEffectLabel: string;
}

/** Exact five places worth going per Part 3 ("The city keeps time"), grounded strictly in story.md. */
export const CITY_LOCATIONS: CityLocationDef[] = [
  {
    id: 'tank_bunder',
    name: 'Room 19 · Orison Quay',
    shortRole: 'Room 19 landing · Door lettering',
    dangerNote: 'd6 uncertain check: 1–3 draws watchers / strain (−1 Composure); 4–6 lets you study the wall cleanly (+1 Eye note / +1 Composure).',
    timeFlavor: {
      Morning: 'Fresh rain runs down the painted letters on Door 19.',
      Afternoon: 'Neighbours keep their curtains tilted an inch behind the landing rail.',
      Night: 'The stairwell bulb flickers once for every tram passing below.',
    },
    goodRollText: 'You read the landing cleanly before anybody turns a latch. A quiet minute to steady your breath.',
    badRollText: 'Two footsteps pause below the iron rail. You leave fast with tightened ribs.',
    goodEffectLabel: 'Composure +1',
    badEffectLabel: 'Composure −1',
  },
  {
    id: 'philos_bar',
    name: 'The Lattice Room',
    shortRole: 'Plain talk · Water & rest',
    dangerNote: 'd6 uncertain check: 1–3 means sharp talk and a ledger reminder (+1 Debt); 4–6 earns quiet tea and a breather (+2 Composure).',
    timeFlavor: {
      Morning: 'Chairs stacked on damp steel tables. Philo wipes glasses in silence.',
      Afternoon: 'Dock clerks count exact change into wet saucers.',
      Night: 'Green glass bottles glow behind the mirror. Gossip thickens in the heat.',
    },
    goodRollText: 'Philo sets plain tea and a dry stool beside the fan. Your head clears a notch.',
    badRollText: 'Somebody brings up your unpaid line in front of two clerks. Philo marks the slate.',
    goodEffectLabel: 'Composure +2 · Philo +1',
    badEffectLabel: 'Debt +1',
  },
  {
    id: 'records_hall',
    name: 'Aster Records Hall',
    shortRole: 'Deeds, stamps & clerk counters',
    dangerNote: 'd6 uncertain check: 1–3 draws Brant-Sato’s clerks (+1 Debt); 4–6 lets you catch a stamped trail (Law +1).',
    timeFlavor: {
      Morning: 'Brass fans rattle over damp ledger stacks.',
      Afternoon: 'Long queues under leaking fluorescent tubes.',
      Night: 'Night clerks trade wet tea through iron grilles.',
    },
    goodRollText: 'You spot an out-of-sequence docket line before the clerk turns the page.',
    badRollText: 'A runner writes down your coat colour and nods toward Deputy Registrar Elias Brant-Sato’s door.',
    goodEffectLabel: 'Law +1',
    badEffectLabel: 'Debt +1',
  },
  {
    id: 'rooftop_terrace',
    name: 'Orison Quay roofline',
    shortRole: 'Water tank · Zoya Rahman-Silva’s lookout',
    dangerNote: 'd6 uncertain check: 1–3 leaves you cold and exposed (Self −1); 4–6 steadies your nerves over the rain (+1 Self).',
    timeFlavor: {
      Morning: 'Wet string lights sag over empty plastic chairs.',
      Afternoon: 'The Ravelin Turbine Yards stacks cut through flat monsoon cloud.',
      Night: 'Music drifts from two terraces away while rain hits the tin tank.',
    },
    goodRollText: 'Up above the street noise, you map the back stair angles clearly.',
    badRollText: 'The damp wind cuts straight through your shirt and drags last night back up.',
    goodEffectLabel: 'Self +1',
    badEffectLabel: 'Self −1',
  },
  {
    id: 'salt_chawl_drains',
    name: 'Saltline Underdrains',
    shortRole: 'Foundry mud belt · Witnesses',
    dangerNote: 'd6 uncertain check: 1–3 spooks a watcher (−1 witness); 4–6 confirms names still hold (+1 witness note / Asha +1).',
    timeFlavor: {
      Morning: 'Pale clay silt pools right at the mouth of the grate.',
      Afternoon: 'Runoff thunders behind the painted redevelopment hoardings.',
      Night: 'Lantern light slides once behind the iron bars, then blinks out.',
    },
    goodRollText: 'Someone behind the grate recognises your name from the hoardings and nods once.',
    badRollText: 'A boot splashes too close to the ditch. Somebody moves deeper out of sight.',
    goodEffectLabel: 'Witnesses +1 · Asha +1',
    badEffectLabel: 'Witnesses −1',
  },
];

export type NightFactionId = 'sable' | 'brant' | 'lodgers' | 'residents';

export interface NightFactionDef {
  id: NightFactionId;
  name: string;
  goodText: string;
  badText: string;
  goodLabel: string;
  badLabel: string;
}

/** Four night factions: the regional registry, civic enforcement, the Lodgers, and the residents. */
export const NIGHT_FACTIONS: NightFactionDef[] = [
  {
    id: 'sable',
    name: 'Regional Registrar Prakash Sable-Ng',
    goodText: 'Sable-Ng misfiles a clerk’s tea memo and delays tonight’s erasure stamp.',
    badText: 'Sable-Ng signs another clean margin line against the Saltline Terraces.',
    goodLabel: 'Witnesses +1',
    badLabel: 'Witnesses −1',
  },
  {
    id: 'brant',
    name: 'Deputy Registrar Elias Brant-Sato',
    goodText: 'Brant-Sato spends the night chasing a wrong stairwell lead across the docks.',
    badText: 'Brant-Sato circulates a fresh whisper tying Milo’s coat to the Orison Quay door.',
    goodLabel: 'Composure +1',
    badLabel: 'Debt +1',
  },
  {
    id: 'lodgers',
    name: 'The Lodgers',
    goodText: 'Exact change rests on the landing rail above the night pharmacy. Something holds still for you.',
    badText: 'Two lamps stay unlit above the night pharmacy. Their silence leans heavier on Milo’s lies.',
    goodLabel: 'Self +1',
    badLabel: 'Composure −1',
  },
  {
    id: 'residents',
    name: 'Saltline Terraces Residents',
    goodText: 'The terrace blocks pass a dry ledger copy hand to hand before dawn.',
    badText: 'Another family shuts their shutters and drops off the headcount.',
    goodLabel: 'Nira +1 · Asha +1',
    badLabel: 'Witnesses −1',
  },
];
