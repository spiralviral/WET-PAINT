import type { GameState, StoryChoice, StoryNode } from '../types/game';
import type {
  BastianActivity, BetterMiloAppearance, ChaseOrigin, ClinicTiming,
  EntryRoute, GuardCondition, PartyVenue, ResidentSetId, SeedVariations,
} from '../types/seedVariations';
import { createRngState, pickOne, rollInt } from './rng';
import { buildSaltlineResidentOutcomeFlags, getSaltlineResidentProfiles, readSaltlineResidentOutcomes } from '../data/saltlineResidents';

function choose<T>(seed: string, key: string, values: readonly T[]): T {
  return pickOne(createRngState(`${seed}|wet-paint|variation|v1|${key}`), values).value;
}

export function deriveChapterVariations(seed: string): Pick<SeedVariations, 'chapter2' | 'chapter3' | 'chapter4'> {
  return {
    chapter2: {
      chaseOrigin: choose<ChaseOrigin>(seed, 'ch2.chase-origin', ['aster_station', 'orison_market', 'ravelin_turbine_yards']),
      bastianActivity: choose<BastianActivity>(seed, 'ch2.bastian-activity', ['selling', 'repairing', 'queueing']),
      residentSet: choose<ResidentSetId>(seed, 'ch2.resident-set', ['west_gate', 'pump_house', 'mill_steps']),
    },
    chapter3: {
      betterMiloAppearance: choose<BetterMiloAppearance>(seed, 'ch3.better-milo-appearance', ['aoifes_breakfast', 'koru_bellhouse_gallery', 'milos_bed']),
      partyVenue: choose<PartyVenue>(seed, 'ch3.party-venue', ['orison_quay_roofline', 'aveline_barge', 'serein_cinema']),
      clinicTiming: choose<ClinicTiming>(seed, 'ch3.clinic-timing', ['day', 'night']),
    },
    chapter4: {
      entryRoute: choose<EntryRoute>(seed, 'ch4.entry-route', ['vents', 'sluice', 'front_door']),
      guardCondition: choose<GuardCondition>(seed, 'ch4.guard-condition', ['asleep', 'doubled', 'playing_cards']),
      trappedClockMinute: rollInt(createRngState(`${seed}|wet-paint|variation|v1|ch4.clock-minute`), 1, 59).value,
    },
  };
}

export function getDrainResidentLabels(set: ResidentSetId): [string, string, string] {
  return getSaltlineResidentProfiles(set).map((resident) => resident.label) as [string, string, string];
}

const ORIGINS: Record<ChaseOrigin, string> = {
  aster_station: 'Aster Station',
  orison_market: 'Orison Market',
  ravelin_turbine_yards: 'Ravelin Turbine Yards',
};
const BASTIAN_LINES: Record<BastianActivity, string> = {
  selling: 'Bastian Nguyen is selling cough drops from a neat tin, counting exact coins as he speaks.',
  repairing: 'Bastian Nguyen has a dismantled cough-drop dispenser open on the counter, repairing its jammed coin slot.',
  queueing: 'Bastian Nguyen is standing in the short queue with four exact coins in his palm, waiting for cough drops.',
};
const OPENING_COPY: Record<ChaseOrigin, { caption: string; narration: string }> = {
  aster_station: {
    caption: 'He’s on the 8:10 local, hanging from the door, smiling. The wind does not move his hair.',
    narration: 'A clerk from Registrar Okoye’s office raises a brass camera from the bridge steps. The man on the footboard looks like Idris Mensah, except he never blinks and repeats “I’m fine” to strangers buying tea.',
  },
  orison_market: {
    caption: 'The market shutters are still half open. A man with Kabir’s face smiles at the tea stall and does not blink.',
    narration: 'A clerk from Registrar Okoye’s office raises a brass camera above the crowd. The man moves between the stalls, repeating “I’m fine” to strangers buying tea.',
  },
  ravelin_turbine_yards: {
    caption: 'The yard whistle blows. A man with Kabir’s face crosses the wet service track without looking down.',
    narration: 'A clerk from Registrar Okoye’s office raises a brass camera from the loading steps. The man never blinks and repeats “I’m fine” to workers waiting at the gate.',
  },
};
const APPEARANCES: Record<BetterMiloAppearance, { location: string; art: StoryNode['art']; line: string }> = {
  aoifes_breakfast: {
    location: 'Aoife’s breakfast table', art: 'flat_fan',
    line: 'The Better Milo sits beside Aoife’s kettle with marigolds and steady hands.',
  },
  koru_bellhouse_gallery: {
    location: 'Koru Bellhouse display gallery', art: 'koru_bell_tower',
    line: 'The Better Milo stands beneath the Koru Bellhouse gallery lights with marigolds and steady hands.',
  },
  milos_bed: {
    location: 'Milo’s bed · Room 19', art: 'flat_fan',
    line: 'The Better Milo sits on the edge of Milo’s bed, dressed and rested, with marigolds in one hand.',
  },
};
const VENUES: Record<PartyVenue, { location: string; art: StoryNode['art']; caption: string; detail: string }> = {
  orison_quay_roofline: {
    location: 'Orison Quay roofline', art: 'zoya_rooftop',
    caption: 'Warm speakers, paper cups, and exact-change tickets on a roof above the wet port.',
    detail: 'The party is spread across the Orison Quay roofline.',
  },
  aveline_barge: {
    location: 'Aveline Barge · upper deck', art: 'lodger_seawall',
    caption: 'Warm speakers, paper cups, and exact-change tickets on the Aveline Barge.',
    detail: 'The party moves with the rain against the Aveline Barge.',
  },
  serein_cinema: {
    location: 'Serein Cinema above the night pharmacy', art: 'serein_cinema',
    caption: 'Warm speakers, paper cups, and exact-change tickets by the Serein Cinema lobby curtain.',
    detail: 'The party fills the Serein Cinema above the night pharmacy.',
  },
};
const ROUTES: Record<EntryRoute, StoryChoice> = {
  vents: {
    id: 'ch4_entry_vents', label: 'Enter through the upper vents (Latch’s route)',
    detail: 'Dusty iron shafts overlook the clerk gallery. This is the route in this run.',
    dangerNote: 'The seeded route is available on this run.',
    effectSummary: 'Entry: vents · Next: Nacre Sluice Archive',
    effects: { flags: { ch4_entry_route: 'vents' } }, nextNodeId: 'ch4_sluice_archive',
  },
  sluice: {
    id: 'ch4_entry_sluice', label: 'Enter through the flooded sluice (Yuki’s route)',
    detail: 'Cold water to the knee, straight under the archive lock.',
    dangerNote: 'The seeded route is available on this run.',
    effectSummary: 'Entry: sluice · Next: Nacre Sluice Archive',
    effects: { flags: { ch4_entry_route: 'sluice' } }, nextNodeId: 'ch4_sluice_archive',
  },
  front_door: {
    id: 'ch4_entry_front_door', label: 'Enter through the front door (Mina’s route)',
    detail: 'Use the public entrance during the porter’s shift; the route is exposed, not hidden.',
    dangerNote: 'The seeded route is available on this run.',
    effectSummary: 'Entry: front door · Next: Nacre Sluice Archive',
    effects: { flags: { ch4_entry_route: 'front_door' } }, nextNodeId: 'ch4_sluice_archive',
  },
};
const GUARDS: Record<GuardCondition, string> = {
  asleep: 'The guard rota says the gallery watch is asleep at their post.',
  doubled: 'The guard rota has doubled the watch at the gallery entrance.',
  playing_cards: 'The gallery watch is playing cards behind the display cases.',
};

function replaceLine(node: StoryNode, lineId: string, text: string): StoryNode {
  return { ...node, lines: node.lines.map((line) => line.id === lineId ? { ...line, text } : line) };
}

/** Produces a display-safe scene copy; the canonical node table and stable IDs are never mutated. */
export function resolveSeededStoryNode(state: GameState, source: StoryNode): StoryNode {
  const v = state.variations;
  let node = source;
  if (source.id === 'ch2_station') {
    node = { ...node, location: ORIGINS[v.chapter2.chaseOrigin] };
    node = replaceLine(node, 'c2s_cap_1', OPENING_COPY[v.chapter2.chaseOrigin].caption);
    node = replaceLine(node, 'c2s_nar_1', OPENING_COPY[v.chapter2.chaseOrigin].narration);
  }
  if (source.id === 'ch2_pillai') {
    node = replaceLine(node, 'c2p_nar_1', `${BASTIAN_LINES[v.chapter2.bastianActivity]} He cannot say an untrue thing. Beside the stairwell, Latch counts exit doors with both eyes, and a filthy stray dog watches Milo’s dry palm with yellow suspicion.`);
  }
  if (source.id === 'ch2_grid_chase') {
    node = replaceLine(node, 'c2g_nar_1', `The chase has run from ${ORIGINS[v.chapter2.chaseOrigin]} to the underdrains. Three residents wait behind the rusted sluice while Deputy Registrar Elias Ndlovu’s men seal the upper lane. You can fight it out on the 8×8 grid — or drop the dry plank across the culvert and pull everyone up before the surge lands.`);
  }
  if (source.id === 'ch3_breakfast') {
    const appearance = APPEARANCES[v.chapter3.betterMiloAppearance];
    node = { ...node, location: appearance.location, art: appearance.art };
    node = replaceLine(node, 'c3b_nar_1', `${appearance.line} He has also signed Registrar Okoye’s statement claiming nobody lived in the Saltline Terraces.`);
  }
  if (source.id === 'ch3_clinic' && v.chapter3.clinicTiming === 'night') {
    node = { ...node, timeOfDay: 'Night', clockLabel: '8:45 PM', location: 'Nacre Civic Health Clinic · Second floor · Evening clinic' };
  }
  if (source.id === 'ch3_party_mdma') {
    const venue = VENUES[v.chapter3.partyVenue];
    node = { ...node, location: venue.location, art: venue.art };
    node = replaceLine(node, 'c3p_cap_1', venue.caption);
    node = replaceLine(node, 'c3p_nar_1', `Taken, rose floods the room: every hand feels kind, teeth grind, and true things come out too easily. Declined, Milo stands awkward by the speakers and notices a plain fact — the Better Milo never sweats under hot lights. ${venue.detail}`);
  }
  if (source.id === 'ch4_safehouse') {
    const route = ROUTES[v.chapter4.entryRoute];
    const stay = node.choices.filter((choice) => choice.id === 'ch4_stay_with_nira');
    node = replaceLine(node, 'c4s_nar_1', `Yuki knows the old sluice, Latch the vents, Diallo the guard rota, Mina the night porter. This run’s entry is set: ${v.chapter4.entryRoute.replace('_', ' ')}.`);
    node = { ...node, choices: [...stay, { ...route }] };
  }
  if (source.id === 'ch4_records_lsd') {
    node = { ...node, clockLabel: `11:${String(v.chapter4.trappedClockMinute).padStart(2, '0')} PM` };
    node = replaceLine(node, 'c4l_cap_1', `The wall clock argues with itself at ${node.clockLabel}. Beneath the official flood mural sit three older layers of paint.`);
  }
  if (source.id === 'ch4_brant_gallery') {
    node = replaceLine(node, 'c4bg_nar_1', `Deputy Registrar Elias Ndlovu holds the gallery. ${GUARDS[v.chapter4.guardCondition]} Foundry mud, the early stamp, the ledger page, and Biscuit’s memory of his hair oil all point straight at Pavel Costa’s killer.`);
  }
  if (source.id === 'ch2_grid_chase') node = resolveDrainShortcutOutcomes(state, node);
  if (source.id === 'ch2_refuge') node = resolveRefugeNode(state, node);
  if (source.id === 'ch2_refuge_requests') node = resolveRefugeRequestsNode(state, node);
  if (source.id === 'ch5_stairs') node = resolveChapterFiveResidentCallback(state, node);
  return node;
}

export function seededGuardCondition(state: GameState): GuardCondition {
  return state.variations.chapter4.guardCondition;
}

function resolveDrainShortcutOutcomes(state: GameState, source: StoryNode): StoryNode {
  const set = state.variations.chapter2.residentSet;
  const allSaved = [
    { id: 'left' as const, status: 'saved' as const },
    { id: 'middle' as const, status: 'saved' as const },
    { id: 'right' as const, status: 'saved' as const },
  ];
  const rush = [
    { id: 'left' as const, status: 'saved' as const },
    { id: 'middle' as const, status: 'saved' as const },
    { id: 'right' as const, status: 'lost' as const },
  ];
  return {
    ...source,
    choices: source.choices.map((choice) => {
      const outcomes = choice.id === 'ch2_drain_plank_safe'
        ? allSaved
        : choice.id === 'ch2_drain_rush'
          ? rush
          : null;
      if (!outcomes) return choice;
      const count = outcomes.filter((outcome) => outcome.status === 'saved').length;
      return {
        ...choice,
        effects: {
          ...choice.effects,
          flags: {
            ...choice.effects?.flags,
            ...buildSaltlineResidentOutcomeFlags(set, outcomes),
            ch2_residents_saved: count === 3,
            ch2_residents_saved_count: String(count),
            ch2_drain_rescue_completed: true,
          },
        },
      };
    }),
  };
}

function getRefugeResidentSummary(state: GameState): string {
  const outcomes = readSaltlineResidentOutcomes(state.flags, state.variations.chapter2.residentSet);
  const saved = outcomes.filter((outcome) => outcome.status === 'saved');
  const lost = outcomes.filter((outcome) => outcome.status === 'lost');
  if (outcomes.length === 0) {
    return 'Twelve years off the Register leaves a sharp edge on people. Yuki Baptiste stands beside the pump crank while the survivors decide whether to trust Milo.';
  }
  const arrivals = saved.length
    ? saved.map(({ profile }) => profile.name).join(', ')
    : 'Nobody from the underdrains';
  const requests = saved.map(({ profile, response }) => {
    const decision = response === 'supported' ? 'You backed it.' : response === 'set_aside' ? 'You set it aside.' : 'No answer yet.';
    return `${profile.name}: ${profile.requestTitle.toLowerCase()}. ${decision}`;
  }).join(' ');
  const missing = lost.length
    ? `Not at the refuge: ${lost.map(({ profile }) => profile.name).join(', ')}.`
    : 'All three residents reach the refuge.';
  return `The people who reach the refuge are ${arrivals}. ${requests} ${missing} Yuki Baptiste stands beside the pump crank. The other witnesses watch Milo’s paint-stained coat and decide whether to trust him; the room does not speak with one voice.`;
}

function buildResidentRequestChoices(state: GameState): StoryChoice[] {
  const outcomes = readSaltlineResidentOutcomes(state.flags, state.variations.chapter2.residentSet);
  const saved = outcomes.filter((outcome) => outcome.status === 'saved');
  const pending = saved.filter((outcome) => outcome.response === null);
  const choices: StoryChoice[] = pending.flatMap(({ profile }) => {
    const responseKey = `ch2_resident_${profile.id}_response`;
    const relationshipKey = `ch2_resident_${profile.id}_relationship`;
    return [
      {
        id: `ch2_resident_${profile.id}_support`,
        label: `Back ${profile.name}: ${profile.requestTitle}`,
        detail: profile.request,
        dangerNote: `This records that Milo backed ${profile.name}'s request.`,
        effectSummary: `${profile.name}: relationship +1`,
        effects: { flags: { [responseKey]: 'supported', [relationshipKey]: '1' } },
        nextNodeId: 'ch2_refuge_requests',
      },
      {
        id: `ch2_resident_${profile.id}_set_aside`,
        label: `Set aside ${profile.name}'s request`,
        detail: `You decide not to take up this request now. ${profile.name} will remember that.`,
        dangerNote: `This records that Milo set ${profile.name}'s request aside.`,
        effectSummary: `${profile.name}: relationship −1`,
        effects: { flags: { [responseKey]: 'set_aside', [relationshipKey]: '-1' } },
        nextNodeId: 'ch2_refuge_requests',
      },
    ];
  });
  choices.push({
    id: 'ch2_refuge_requests_return',
    label: pending.length
      ? 'Return to Idris and the group (some requests remain unanswered)'
      : 'Return to Idris and the group',
    detail: pending.length
      ? `${pending.length} saved resident request(s) remain unanswered. You can return and listen again before making the group decision.`
      : 'The saved residents have each had a chance to state what they need.',
    dangerNote: 'Unanswered requests remain unresolved; this does not count as agreement.',
    effectSummary: 'Return to the refuge decision',
    nextNodeId: 'ch2_refuge',
  });
  return choices;
}

function resolveRefugeNode(state: GameState, source: StoryNode): StoryNode {
  const outcomes = readSaltlineResidentOutcomes(state.flags, state.variations.chapter2.residentSet);
  const saved = outcomes.filter((outcome) => outcome.status === 'saved');
  const pending = saved.filter((outcome) => outcome.response === null);
  const lines = source.lines.map((line) => line.id === 'c2r_nar_1'
    ? { ...line, text: getRefugeResidentSummary(state) }
    : line);
  const choices = source.choices.filter((choice) => (
    choice.id !== 'ch2_refuge_ask_them' || pending.length > 0
  ));
  return { ...source, lines, choices };
}

function resolveRefugeRequestsNode(state: GameState, source: StoryNode): StoryNode {
  const outcomes = readSaltlineResidentOutcomes(state.flags, state.variations.chapter2.residentSet);
  const saved = outcomes.filter((outcome) => outcome.status === 'saved');
  const answered = saved.filter((outcome) => outcome.response !== null);
  const requests = saved.map(({ profile, response }) => {
    const stateLine = response === 'supported'
      ? profile.supportReaction
      : response === 'set_aside'
        ? profile.setAsideReaction
        : 'You have not answered this request.';
    return `${profile.name} (${profile.role}): ${profile.request} ${stateLine}`;
  }).join(' ');
  const lineText = saved.length
    ? `${requests} ${answered.length} of ${saved.length} requests have an answer. Each person gets to decide what their own evidence and belongings are for.`
    : 'No resident reached the refuge from the underdrains. The names that did not make it are not here to answer for themselves.';
  const lines = source.lines.map((line) => line.id === 'c2rr_nar_1'
    ? { ...line, text: lineText }
    : line);
  return { ...source, lines, choices: buildResidentRequestChoices(state) };
}

function resolveChapterFiveResidentCallback(state: GameState, source: StoryNode): StoryNode {
  const allOutcomes = readSaltlineResidentOutcomes(state.flags, state.variations.chapter2.residentSet);
  const outcomes = allOutcomes.filter((outcome) => outcome.status === 'saved');
  if (outcomes.length === 0) return source;
  const callbacks = outcomes.map(({ profile, response }) => {
    if (response === 'supported') return profile.stairsSupported;
    if (response === 'set_aside') return profile.stairsSetAside;
    return profile.stairsUnanswered;
  });
  const lost = allOutcomes.filter((outcome) => outcome.status === 'lost');
  const absence = lost.length
    ? `Not on the steps: ${lost.map(({ profile }) => profile.name).join(', ')} were not brought out of the underdrains.`
    : 'All three residents who entered the underdrains are present on the steps.';
  const lineText = `${source.lines.find((line) => line.id === 'c5st_nar_1')?.text ?? ''} ${callbacks.join(' ')} ${absence}`;
  return {
    ...source,
    lines: source.lines.map((line) => line.id === 'c5st_nar_1' ? { ...line, text: lineText } : line),
  };
}
