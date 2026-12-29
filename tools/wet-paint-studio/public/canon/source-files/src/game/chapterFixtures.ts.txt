import type { GameState, PartyMode, ReplayModeId } from '../types/game';
import { OPENING_NODES } from '../data/story';
import { createNewGame, startPoliceEncounter } from './engine';
import { startCardDuelEncounter, startGridGalleryEncounter } from './extraCombatEngine';
import { startDrainRescueEncounter } from './drainRescueEngine';
import { getTodaysRainSeed } from './rng';
import type { CompanionId } from '../data/companions';

export type Chapter1JumpTarget =
  | 'ch1_flat'
  | 'ch1_room19'
  | 'ch1_police_fight'
  | 'ch1_philos_bar'
  | 'ch1_zoya_rooftop'
  | 'ch1_confession'
  | 'ch1_interlude_nira'
  | 'ch1_summary'
  | 'ch2_station'
  | 'ch2_pillai'
  | 'ch2_orchard_mushrooms'
  | 'ch2_grid_chase'
  | 'ch2_refuge'
  | 'ch3_breakfast'
  | 'ch3_clinic'
  | 'ch3_party_mdma'
  | 'ch3_duel_choice'
  | 'ch4_safehouse'
  | 'ch4_sluice_archive'
  | 'ch4_records_lsd'
  | 'ch4_mural_confession'
  | 'ch4_brant_gallery'
  | 'ch4_sable_offer'
  | 'ch5_betrayals'
  | 'ch5_dmt_pillai'
  | 'ch5_final_fights'
  | 'ch5_last_confession'
  | 'ch5_choose_ending'
  | 'end_lodger_question'
  // Dedicated isolated QA & ending presets
  | 'preset_drain_chase_direct'
  | 'preset_brant_gallery_direct'
  | 'preset_sable_weakened'
  | 'preset_betrayal_check'
  | 'preset_names_read'
  | 'preset_official_truth'
  | 'preset_broken_bell'
  | 'preset_new_registrar'
  | 'preset_better_man'
  | 'preset_line30';

const CHAPTER_TITLES: Record<number, string> = {
  1: 'Room 19',
  2: 'He Looked Fine',
  3: 'Ninety Days',
  4: 'Underpainting',
  5: 'Roll Call',
};

/** Remove confessed Lie pocket items cleanly so Ten Pockets match story flags. */
function withoutLieIds(state: GameState, lieItemIds: string[]): GameState {
  const dropSet = new Set(lieItemIds);
  return {
    ...state,
    pockets: state.pockets.filter((p) => !dropSet.has(p.id)),
  };
}

/** Add a clue item if not already carried. */
function withClue(state: GameState, id: string, name: string, description: string, source: string): GameState {
  if (state.pockets.some((p) => p.id === id)) return state;
  return {
    ...state,
    pockets: [
      ...state.pockets,
      { id, name, kind: 'clue', description, droppable: false, slots: 1, source },
    ],
  };
}

/** Build a schema-complete, isolated Chapter Select fixture that always starts at line 1. */
export function buildChapterFixture(
  target: Chapter1JumpTarget,
  options: {
    seedInput: string;
    partyMode: PartyMode;
    starterParty: CompanionId[];
    replayMode: ReplayModeId;
  }
): GameState {
  const seed =
    options.replayMode === 'todays_rain'
      ? getTodaysRainSeed()
      : options.seedInput.trim() || getTodaysRainSeed();

  let state = createNewGame(seed, options.partyMode, options.starterParty, options.replayMode);

  // Direct combat jumps
  if (target === 'ch1_police_fight') {
    state = {
      ...state,
      flags: {
        ...state.flags,
        room_mud_seen: true,
        room_ledger_seen: true,
        room_stamp_seen: true,
        is_test_encounter: false,
      },
    };
    return startPoliceEncounter(state);
  }
  if (target === 'preset_drain_chase_direct') {
    state = {
      ...state,
      chapter: 2,
      chapterTitle: CHAPTER_TITLES[2],
      day: 2,
      flags: {
        ...state.flags,
        room_confessed: true,
        drain_route_mapped: true,
        story_return_node: 'ch2_refuge',
        is_test_encounter: false,
      },
    };
    state = withoutLieIds(state, ['lie_room19']);
    return startDrainRescueEncounter(state);
  }
  if (target === 'preset_brant_gallery_direct') {
    state = {
      ...state,
      chapter: 4,
      chapterTitle: CHAPTER_TITLES[4],
      day: 4,
      trust: { ...state.trust, kale: Math.max(state.trust.kale, 6), biscuit: Math.max(state.trust.biscuit, 6) },
      flags: {
        ...state.flags,
        room_photos: true,
        ledger_page: true,
        room_mud_seen: true,
        room_stamp_seen: true,
        proof_order: true,
        register: 'whole',
        story_return_node: 'ch4_sable_offer',
        is_test_encounter: false,
      },
    };
    state = withClue(state, 'clue_ledger_page', 'Fresh ledger page', 'Torn page naming Deputy Brant.', 'Room 19');
    state = withClue(state, 'item_proof_order', 'Signed gate order', 'Sable’s original twelve-year-old order.', 'Sluice archive');
    return startGridGalleryEncounter(state);
  }
  if (target === 'preset_sable_weakened') {
    state = {
      ...state,
      chapter: 5,
      chapterTitle: CHAPTER_TITLES[5],
      day: 5,
      flags: {
        ...state.flags,
        room_confessed: true,
        brother_confessed: true,
        drink_confessed: true,
        mural_confessed: true,
        proof_order: true,
        register: 'whole',
        sable_secret_known: true,
        story_return_node: 'ch5_last_confession',
        is_test_encounter: false,
      },
    };
    state = withoutLieIds(state, ['lie_room19', 'lie_brother', 'lie_sober', 'lie_mural']);
    state = withClue(state, 'item_proof_order', 'Signed gate order', 'Sable’s original floodgate order.', 'Sluice archive');
    return startCardDuelEncounter(state, 'sable');
  }

  if (target === 'ch1_summary') {
    return {
      ...state,
      screen: 'SUMMARY',
      lastOutcome: 'talked_down',
      summaryNote: 'Chapter 1 summary preview opened from Chapter Select.',
    };
  }

  // Map presets to target story node IDs
  const presetNodeMap: Partial<Record<Chapter1JumpTarget, string>> = {
    preset_betrayal_check: 'ch5_betrayals',
    preset_names_read: 'ch5_choose_ending',
    preset_official_truth: 'ch5_choose_ending',
    preset_broken_bell: 'ch5_choose_ending',
    preset_new_registrar: 'ch5_choose_ending',
    preset_better_man: 'ch5_choose_ending',
    preset_line30: 'ch5_choose_ending',
  };

  const nodeId = presetNodeMap[target] ?? target;
  const node = OPENING_NODES[nodeId] ?? OPENING_NODES.ch1_flat;

  // Base clean progression matching the node's chapter (always starts at seenLineCount = 1!)
  state = {
    ...state,
    screen: 'STORY',
    chapter: node.chapter,
    chapterTitle: CHAPTER_TITLES[node.chapter] ?? 'Room 19',
    day: node.chapter,
    currentNodeId: node.id,
    location: node.location,
    timeOfDay: node.timeOfDay,
    clockLabel: node.clockLabel,
    seenLineCount: 1, // NEVER skip opening dialogue!
    inspectedChoiceIds: [],
    lastReaction: null,
  };

  // Chapter-appropriate baseline state so choices never softlock or miss prerequisites
  if (nodeId === 'ch1_philos_bar' || nodeId === 'ch1_zoya_rooftop' || nodeId === 'ch1_confession' || nodeId === 'ch1_interlude_nira') {
    state = {
      ...state,
      flags: {
        ...state.flags,
        flat_receipt_found: true,
        flat_nails_checked: true,
        room_mud_seen: true,
        room_ledger_seen: true,
        room_stamp_seen: true,
        room_photos: true,
        ledger_page: true,
      },
    };
    state = withClue(state, 'clue_ledger_page', 'Fresh ledger page', 'Torn page naming Deputy Brant.', 'Room 19');
    if (nodeId === 'ch1_interlude_nira') {
      state = { ...state, flags: { ...state.flags, room_confessed: true } };
      state = withoutLieIds(state, ['lie_room19']);
    }
  } else if (node.chapter === 2) {
    state = {
      ...state,
      flags: {
        ...state.flags,
        room_photos: true,
        ledger_page: true,
        room_mud_seen: true,
        room_stamp_seen: true,
        room_confessed: true,
        drain_route_mapped: nodeId === 'ch2_grid_chase' || nodeId === 'ch2_refuge',
      },
      trust: { ...state.trust, nira: 5, latch: 5, biscuit: 6 },
    };
    state = withoutLieIds(state, ['lie_room19']);
  } else if (node.chapter === 3) {
    state = {
      ...state,
      flags: {
        ...state.flags,
        room_photos: true,
        ledger_page: true,
        room_confessed: true,
        brother_confessed: true,
        recruited_latch: true,
        recruited_asha: true,
        recruited_biscuit: true,
        ch3_slept: nodeId === 'ch3_party_mdma' || nodeId === 'ch3_duel_choice',
        better_milo_no_sweat: nodeId === 'ch3_duel_choice',
      },
      trust: { ...state.trust, nira: 6, asha: 6, latch: 6, biscuit: 6 },
    };
    state = withoutLieIds(state, ['lie_room19', 'lie_brother']);
  } else if (node.chapter === 4) {
    state = {
      ...state,
      flags: {
        ...state.flags,
        room_photos: true,
        ledger_page: true,
        room_mud_seen: true,
        room_stamp_seen: true,
        room_confessed: true,
        brother_confessed: true,
        drink_confessed: true,
        ch3_slept: true,
        recruited_latch: true,
        recruited_asha: true,
        recruited_biscuit: true,
        proof_order: nodeId === 'ch4_records_lsd' || nodeId === 'ch4_mural_confession' || nodeId === 'ch4_brant_gallery' || nodeId === 'ch4_sable_offer',
        register: nodeId === 'ch4_brant_gallery' || nodeId === 'ch4_sable_offer' ? 'whole' : 'missing',
      },
      trust: { ...state.trust, nira: 7, kale: 6, asha: 6, latch: 6, biscuit: 7 },
    };
    state = withoutLieIds(state, ['lie_room19', 'lie_brother', 'lie_sober']);
    if (state.flags.proof_order) {
      state = withClue(state, 'item_proof_order', 'Signed gate order', 'Sable’s original floodgate order.', 'Sluice archive');
    }
  } else if (node.chapter >= 5) {
    // CRITICAL FIX: default Ch. 5 jumps confess lies 1–4 (leaving ≤ 1 unconfessed)
    // so The Better Man is NOT forced when testing Ch. 5 or open endings!
    state = {
      ...state,
      witnesses: 24,
      traits: { ...state.traits, honesty: 3, mercy: 2, law: 1, good: 2, self: 2 },
      trust: { ...state.trust, nira: 7, kale: 6, philo: 6, latch: 6, asha: 7, biscuit: 7 },
      flags: {
        ...state.flags,
        room_photos: true,
        ledger_page: true,
        room_mud_seen: true,
        room_stamp_seen: true,
        room_confessed: true,
        brother_confessed: true,
        drink_confessed: true,
        mural_confessed: true,
        disappear_confessed: nodeId === 'ch5_choose_ending' || nodeId === 'end_lodger_question',
        ch3_slept: true,
        proof_order: true,
        register: 'whole',
        sable_secret_known: true,
      },
    };
    state = withoutLieIds(state, ['lie_room19', 'lie_brother', 'lie_sober', 'lie_mural']);
    if (state.flags.disappear_confessed) {
      state = withoutLieIds(state, ['lie_disappear']);
    }
    state = withClue(state, 'item_proof_order', 'Signed gate order', 'Sable’s original floodgate order.', 'Sluice archive');
  }

  // Specific ending / QA preset overrides
  if (target === 'preset_betrayal_check') {
    state = {
      ...state,
      trust: { nira: 6, kale: 2, philo: 2, latch: 1, asha: 2, biscuit: 2 },
      lastReaction: {
        title: 'QA Preset: Low-Trust Betrayal Check',
        text: 'Kale, Philo, Latch, Asha, and Biscuit are all at Trust 1–2 so every Ch. 5 betrayal vignette fires.',
        effectLine: 'Check betrayal scenes & plain-truth win-back rolls',
      },
    };
  } else if (target === 'preset_names_read') {
    state = {
      ...state,
      witnesses: 29,
      traits: { law: 1, good: 3, honesty: 5, mercy: 4, greed: 0, self: 3 },
      lastReaction: {
        title: 'QA Preset: Names Read Ready',
        text: 'All 5 lies confessed, gate order + whole register held, 29 witnesses, Honesty 5, Mercy 4.',
        effectLine: 'Choose "Names Read" independently',
      },
    };
  } else if (target === 'preset_official_truth') {
    state = {
      ...state,
      witnesses: 18,
      traits: { law: 4, good: 1, honesty: 2, mercy: 0, greed: 0, self: 2 },
      lastReaction: {
        title: 'QA Preset: Official Truth Ready',
        text: 'All 5 lies confessed, gate order + whole register held, Law 4.',
        effectLine: 'Choose "Official Truth" independently',
      },
    };
  } else if (target === 'preset_broken_bell') {
    state = {
      ...state,
      witnesses: 10,
      traits: { law: 0, good: 0, honesty: 1, mercy: 0, greed: 0, self: 1 },
      flags: { ...state.flags, proof_order: false, register: 'missing' },
      lastReaction: {
        title: 'QA Preset: Broken Bell Ready',
        text: 'All 5 lies confessed; missing register keeps Broken Bell open cleanly.',
        effectLine: 'Choose "Broken Bell" independently',
      },
    };
  } else if (target === 'preset_new_registrar') {
    state = {
      ...state,
      witnesses: 15,
      traits: { law: 0, good: -1, honesty: 1, mercy: 0, greed: 4, self: 1 },
      flags: { ...state.flags, proof_order: false, register: 'whole' },
      lastReaction: {
        title: 'QA Preset: New Registrar Ready',
        text: 'All 5 lies confessed, whole register held, Greed 4.',
        effectLine: 'Choose "New Registrar" independently',
      },
    };
  } else if (target === 'preset_better_man') {
    state = {
      ...state,
      debt: 5,
      flags: {
        ...state.flags,
        room_confessed: false,
        brother_confessed: false,
        drink_confessed: false,
        mural_confessed: true,
        disappear_confessed: true,
        thirtieth_name_restored: true,
      },
      lastReaction: {
        title: 'QA Preset: Forced Better Man',
        text: 'Three unconfessed lies + Debt 5 force The Better Man and confirm Line 30 is excluded.',
        effectLine: 'Verifies forced ending & Line 30 exclusion',
      },
    };
  } else if (target === 'preset_line30') {
    state = {
      ...state,
      witnesses: 29,
      traits: { law: 1, good: 3, honesty: 5, mercy: 4, greed: 0, self: 3 },
      thirtiethClues: { school_photo: true, flood_mark: true, childhood_name: true },
      flags: { ...state.flags, thirtieth_name_restored: true },
      lastReaction: {
        title: 'QA Preset: Line 30 — Restored',
        text: 'All 3 clues found and the thirtieth name restored. Finish any open ending to view the tie-in.',
        effectLine: 'Also verifies exclusion check on Better Man',
      },
    };
  } else if (target === 'end_lodger_question') {
    state = {
      ...state,
      flags: { ...state.flags, selected_ending: 'names_read', thirtieth_name_restored: true },
    };
  }

  return state;
}
