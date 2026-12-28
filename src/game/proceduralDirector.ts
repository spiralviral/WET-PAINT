import { LOCATION_DETAIL_TABLES } from '../data/directorLocationTables';
import { ORACLE_QUESTIONS } from '../data/directorQuestions';
import type { CityLocationId } from '../data/cityTime';
import type {
  LocationDetailChannel, LocationSnapshot, OracleAnswerRecord,
  OracleResultClass, ProceduralDirectorState,
} from '../types/proceduralDirector';
import type { GameState } from '../types/game';
import { createRngState, rollDie } from './rng';

export const DIRECTOR_VERSION = 1;
export const LOCATION_CHANNELS: readonly LocationDetailChannel[] = [
  'pressure', 'trace', 'environment', 'person', 'object', 'incident',
];

export function createProceduralDirectorState(): ProceduralDirectorState {
  return { version: DIRECTOR_VERSION, oracleAnswers: {}, locationSnapshots: {} };
}

function isolatedRng(seed: string, namespace: string, key: string) {
  return createRngState(`${seed}|wet-paint|director|${DIRECTOR_VERSION}|${namespace}|${key}`);
}
function oracleKey(questionId: string, contextId: string): string {
  return `${questionId}::${contextId}`;
}
export function classifyOracleRoll(roll: number): OracleResultClass {
  if (roll <= 5) return 'no';
  if (roll <= 10) return 'no_but';
  if (roll <= 15) return 'yes_but';
  return 'yes';
}

/** Registered, deterministic uncertainty only. Phase 8 owns probability tuning. */
export function resolveOracleQuestion(
  input: GameState, questionId: string, contextId: string, modifiers = 0,
): { state: GameState; answer: OracleAnswerRecord } {
  const question = ORACLE_QUESTIONS[questionId];
  if (!question || !contextId.trim()) throw new Error('Unknown Oracle question or empty context key.');
  const key = oracleKey(questionId, contextId);
  const director = input.proceduralDirector ?? createProceduralDirectorState();
  const existing = director.oracleAnswers[key];
  if (existing) return { state: input, answer: existing };

  const modifier = Math.max(-3, Math.min(3, Math.trunc(modifiers)));
  const natural = rollDie(isolatedRng(input.seed, 'oracle', key), 20).value;
  const modified = Math.max(1, Math.min(20, natural + modifier));
  const resultClass = classifyOracleRoll(modified);
  const copy = question.outcomes[resultClass];
  const answer: OracleAnswerRecord = {
    key, questionId, contextId, modifiers: modifier,
    naturalRoll: natural, modifiedRoll: modified, resultClass,
    title: copy.title, text: copy.text,
  };
  return {
    state: {
      ...input,
      proceduralDirector: { ...director, oracleAnswers: { ...director.oracleAnswers, [key]: answer } },
    },
    answer,
  };
}

/** Six independent d12 substreams; the stable visit key makes reloads idempotent. */
export function resolveLocationSnapshot(
  input: GameState, locationId: CityLocationId, visitId: string,
): { state: GameState; snapshot: LocationSnapshot } {
  if (!visitId.trim()) throw new Error('A stable visit ID is required.');
  const director = input.proceduralDirector ?? createProceduralDirectorState();
  const existing = director.locationSnapshots[visitId];
  if (existing) return { state: input, snapshot: existing };

  const channels = {} as LocationSnapshot['channels'];
  for (const channel of LOCATION_CHANNELS) {
    const roll = rollDie(isolatedRng(input.seed, 'location', `${visitId}:${channel}`), 12);
    const entry = LOCATION_DETAIL_TABLES[channel][roll.value - 1] ?? LOCATION_DETAIL_TABLES[channel][0];
    channels[channel] = { ...entry, roll: roll.value };
  }
  const snapshot: LocationSnapshot = { visitId, locationId, day: input.day, channels };
  return {
    state: {
      ...input,
      proceduralDirector: { ...director, locationSnapshots: { ...director.locationSnapshots, [visitId]: snapshot } },
    },
    snapshot,
  };
}

export function describeLocationSnapshot(snapshot: LocationSnapshot): string {
  return LOCATION_CHANNELS.map((channel) => snapshot.channels[channel].text).join(' ');
}
