import type { GameState } from '../types/game';
import type { SeedVariations } from '../types/seedVariations';
import { SEED_POOLS } from '../data/story';
import { createRngState, pickOne } from './rng';
import { createProceduralDirectorState } from './proceduralDirector';
import { deriveChapterVariations } from './seedVariationResolver';

function isOneOf<T extends string>(value: unknown, options: readonly T[]): value is T {
  return typeof value === 'string' && options.includes(value as T);
}

/** Pure v1 -> v2 migration. It never reads, rolls or replaces the saved live RNG state. */
export function migrateGameState(input: GameState): GameState {
  const loaded = input as GameState & { variations?: Partial<SeedVariations>; proceduralDirector?: unknown };
  const seed = typeof loaded.seed === 'string' && loaded.seed.length > 0 ? loaded.seed : 'veyra-quay';
  const derived = deriveChapterVariations(seed);
  const old = loaded.variations as Partial<SeedVariations> | undefined;
  const legacy1 = pickOne(createRngState(seed), SEED_POOLS.zoyaParty);
  const legacy2 = pickOne(legacy1.rng, SEED_POOLS.policeRoute);
  const legacy3 = pickOne(legacy2.rng, SEED_POOLS.receiptDrink);
  const legacy4 = pickOne(legacy3.rng, SEED_POOLS.receiptPartner);
  const chapter2 = old?.chapter2;
  const chapter3 = old?.chapter3;
  const chapter4 = old?.chapter4;

  const variations: SeedVariations = {
    zoyaParty: isOneOf(old?.zoyaParty, ['wedding', 'wake', 'film wrap']) ? old.zoyaParty : legacy1.value,
    policeRoute: isOneOf(old?.policeRoute, ['stairs', 'roof', 'both']) ? old.policeRoute : legacy2.value,
    receiptDrink: typeof old?.receiptDrink === 'string' ? old.receiptDrink : legacy3.value,
    receiptPartner: typeof old?.receiptPartner === 'string' ? old.receiptPartner : legacy4.value,
    chapter2: {
      chaseOrigin: isOneOf(chapter2?.chaseOrigin, ['aster_station', 'orison_market', 'ravelin_turbine_yards']) ? chapter2.chaseOrigin : derived.chapter2.chaseOrigin,
      bastianActivity: isOneOf(chapter2?.bastianActivity, ['selling', 'repairing', 'queueing']) ? chapter2.bastianActivity : derived.chapter2.bastianActivity,
      residentSet: isOneOf(chapter2?.residentSet, ['west_gate', 'pump_house', 'mill_steps']) ? chapter2.residentSet : derived.chapter2.residentSet,
    },
    chapter3: {
      betterMiloAppearance: isOneOf(chapter3?.betterMiloAppearance, ['aoifes_breakfast', 'koru_bellhouse_gallery', 'milos_bed']) ? chapter3.betterMiloAppearance : derived.chapter3.betterMiloAppearance,
      partyVenue: isOneOf(chapter3?.partyVenue, ['orison_quay_roofline', 'aveline_barge', 'serein_cinema']) ? chapter3.partyVenue : derived.chapter3.partyVenue,
      clinicTiming: isOneOf(chapter3?.clinicTiming, ['day', 'night']) ? chapter3.clinicTiming : derived.chapter3.clinicTiming,
    },
    chapter4: {
      entryRoute: isOneOf(chapter4?.entryRoute, ['vents', 'sluice', 'front_door']) ? chapter4.entryRoute : derived.chapter4.entryRoute,
      guardCondition: isOneOf(chapter4?.guardCondition, ['asleep', 'doubled', 'playing_cards']) ? chapter4.guardCondition : derived.chapter4.guardCondition,
      trappedClockMinute: typeof chapter4?.trappedClockMinute === 'number' && Number.isInteger(chapter4.trappedClockMinute) && chapter4.trappedClockMinute >= 1 && chapter4.trappedClockMinute <= 59
        ? chapter4.trappedClockMinute
        : derived.chapter4.trappedClockMinute,
    },
  };

  const candidate = loaded.proceduralDirector as GameState['proceduralDirector'] | undefined;
  const director = candidate?.version === 1
    && candidate.oracleAnswers && typeof candidate.oracleAnswers === 'object'
    && candidate.locationSnapshots && typeof candidate.locationSnapshots === 'object'
    ? candidate
    : createProceduralDirectorState();

  return { ...loaded, version: 2, variations, proceduralDirector: director };
}
