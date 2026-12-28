import { CITY_LOCATIONS, NIGHT_FACTIONS, type CityLocationId } from '../data/cityTime';
import type { CityMoveEntry, GameState, NightReport, RollLogEntry, TimeOfDay } from '../types/game';
import { applyEffects } from './engine';
import { rechargeRelic } from './relicsLogic';
import { rollDie } from './rng';
import { ripenRumoursAtNight } from './rumoursLogic';
import { describeLocationSnapshot, resolveLocationSnapshot } from './proceduralDirector';

export const DAY_SLOTS: TimeOfDay[] = ['Morning', 'Afternoon', 'Night'];

function logRoll(state: GameState, entry: Omit<RollLogEntry, 'id' | 'atScene'>): GameState {
  const full: RollLogEntry = {
    ...entry,
    id: state.nextRollId,
    atScene: `Day ${state.day} · ${state.timeOfDay}`,
  };
  return {
    ...state,
    latestRoll: full,
    rollLog: [full, ...state.rollLog].slice(0, 40),
    nextRollId: state.nextRollId + 1,
  };
}

function pushCityLog(state: GameState, entry: Omit<CityMoveEntry, 'id'>): GameState {
  const existing = state.cityMovesLog ?? [];
  const nextId = (existing[0]?.id ?? 0) + 1;
  return {
    ...state,
    cityMovesLog: [{ ...entry, id: nextId }, ...existing].slice(0, 30),
  };
}

/**
 * Runs the end-of-day Night Moves for Okoye, Ndlovu, the Lodgers, and the residents.
 * Uses the exact Part 3 d6 rule: 1–3 goes against Milo, 4–6 goes for him.
 */
export function runNightMoves(input: GameState, visitedToday: string[]): GameState {
  let state = input;
  const moves: NightReport['moves'] = [];

  for (const faction of NIGHT_FACTIONS) {
    const d = rollDie(state.rng, 6);
    state = { ...state, rng: d.rng };
    const good = d.value >= 4;

    state = logRoll(state, {
      label: `Night move: ${faction.name}`,
      die: 'd6',
      rolls: [d.value],
      total: d.value,
      outcome: good ? 'For Milo (4–6)' : 'Against Milo (1–3)',
    });

    if (faction.id === 'sable') {
      state = applyEffects(state, { witnesses: good ? 1 : -1 });
    } else if (faction.id === 'brant') {
      state = applyEffects(state, good ? { composure: 1 } : { debt: 1 });
    } else if (faction.id === 'lodgers') {
      state = applyEffects(state, good ? { traits: { self: 1 } } : { composure: -1 });
    } else if (faction.id === 'residents') {
      state = applyEffects(
        state,
        good ? { trust: { nira: 1, asha: 1 } } : { witnesses: -1 }
      );
    }

    moves.push({
      factionId: faction.id,
      factionName: faction.name,
      roll: d.value,
      favorable: good,
      text: good ? faction.goodText : faction.badText,
      effectLabel: good ? faction.goodLabel : faction.badLabel,
    });
  }

  const missedPlaces = CITY_LOCATIONS.filter((loc) => !visitedToday.includes(loc.id)).map(
    (loc) => loc.name
  );

  const report: NightReport = {
    dayCompleted: state.day,
    moves,
    missedPlaces,
  };

  const ripened = ripenRumoursAtNight(state);
  state = ripened.state;
  const rumourNote =
    ripened.manifestedTitles.length > 0
      ? ` Rumours came true by night: ${ripened.manifestedTitles.join(', ')}.`
      : '';

  state = pushCityLog(state, {
    day: state.day,
    timeOfDay: 'Night',
    kind: 'night_moves',
    title: `End of Day ${state.day}: Night Moves`,
    text: `Missed: ${missedPlaces.join(', ') || 'none'}. All 4 factions moved.${rumourNote}`,
  });

  return {
    ...state,
    day: state.day + 1,
    timeOfDay: 'Morning',
    clockLabel: '7:00 AM',
    cityDaySlotsUsed: 0,
    visitedLocationsToday: [],
    lastNightReport: report,
  };
}

/**
 * Visits one of the 5 Veyra Quay places.
 * Costs 1 of the 3 day slots (Morning, Afternoon, Night).
 * Uncertain event rolled on a seeded d6: 1–3 against Milo, 4–6 for Milo.
 * Visiting during Night completes the day and triggers all 4 night faction moves.
 */
export function visitCityLocation(input: GameState, locationId: CityLocationId): GameState {
  const loc = CITY_LOCATIONS.find((l) => l.id === locationId);
  if (!loc) return input;

  let state = input;
  const currentSlotIdx = Math.min(2, state.cityDaySlotsUsed ?? 0);
  const slotTime = DAY_SLOTS[currentSlotIdx];
  const visitedToday = Array.from(new Set([...(state.visitedLocationsToday ?? []), locationId]));

  // Seeded d6 check (1–3 against Milo, 4–6 for Milo)
  const d = rollDie(state.rng, 6);
  state = { ...state, rng: d.rng };
  const good = d.value >= 4;

  state = logRoll(state, {
    label: `Visit ${loc.name} (${slotTime})`,
    die: 'd6',
    rolls: [d.value],
    total: d.value,
    outcome: good ? 'For Milo (4–6)' : 'Against Milo (1–3)',
  });

  // Apply location effect cleanly without contradicting earlier choices
  if (locationId === 'tank_bunder') {
    state = applyEffects(state, { composure: good ? 1 : -1 });
  } else if (locationId === 'philos_bar') {
    state = applyEffects(
      state,
      good ? { composure: 2, trust: { philo: 1 } } : { debt: 1 }
    );
    state = rechargeRelic(state, 'philo_rag', 'Rested at The Lattice Room');
  } else if (locationId === 'records_hall') {
    state = applyEffects(state, good ? { traits: { law: 1 } } : { debt: 1 });
  } else if (locationId === 'rooftop_terrace') {
    state = applyEffects(state, { traits: { self: good ? 1 : -1 } });
  } else if (locationId === 'salt_chawl_drains') {
    state = applyEffects(
      state,
      good ? { witnesses: 1, trust: { asha: 1 } } : { witnesses: -1 }
    );
  }

  let text = good ? loc.goodRollText : loc.badRollText;
  const visitId = `day-${state.day}:${locationId}:slot-${currentSlotIdx}`;
  const generated = resolveLocationSnapshot(state, locationId, visitId);
  state = generated.state;
  text = `${text} ${describeLocationSnapshot(generated.snapshot)}`;
  if (locationId === 'tank_bunder' && state.flags.room_confessed) {
    text = `Door 19 is already fading where you confessed it never existed. ${text}`;
  }

  state = pushCityLog(state, {
    day: state.day,
    timeOfDay: slotTime,
    kind: 'visit',
    title: `${loc.name} (${slotTime}) · d6: ${d.value}`,
    text: `${text} (${good ? loc.goodEffectLabel : loc.badEffectLabel})`,
    roll: d.value,
    favorable: good,
  });

  state = {
    ...state,
    lastReaction: {
      title: `${loc.name} · ${slotTime}`,
      text,
      effectLine: `d6: ${d.value} (${good ? 'for Milo' : 'against Milo'}) · ${good ? loc.goodEffectLabel : loc.badEffectLabel}`,
    },
    visitedLocationsToday: visitedToday,
  };

  if (currentSlotIdx >= 2) {
    // 3rd slot (Night) completed — trigger night faction moves & advance to next Morning!
    return runNightMoves(state, visitedToday);
  }

  const nextSlotIdx = currentSlotIdx + 1;
  const nextTime = DAY_SLOTS[nextSlotIdx];
  return {
    ...state,
    cityDaySlotsUsed: nextSlotIdx,
    timeOfDay: nextTime,
    clockLabel: nextTime === 'Afternoon' ? '2:00 PM' : '9:30 PM',
    lastNightReport: null,
  };
}
