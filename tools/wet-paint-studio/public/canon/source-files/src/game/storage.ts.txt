import { GAME_VERSION } from '../data/rules';
import { OPENING_NODES } from '../data/story';
import type { GameState, SaveSlotRecord, SaveSlotSummary } from '../types/game';
import { migrateGameState } from './saveMigrations';

const STORAGE_KEY = 'wet_paint_saves_v1';
export const SAVE_SLOTS: readonly (1 | 2 | 3)[] = [1, 2, 3];

type SaveStore = Partial<Record<'1' | '2' | '3', SaveSlotRecord>>;

function readStore(): SaveStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SaveStore;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store: SaveStore): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function listSaveSlots(): SaveSlotSummary[] {
  const store = readStore();
  return SAVE_SLOTS.map((slot) => {
    const record = store[String(slot) as '1' | '2' | '3'];
    if (!record || !record.state) {
      return { slot, exists: false };
    }
    const s = record.state;
    return {
      slot,
      exists: true,
      savedAt: record.savedAt,
      seed: s.seed,
      chapter: s.chapter,
      location: s.location,
      timeOfDay: s.timeOfDay,
      screen: s.screen,
      composure: s.composure,
      maxComposure: s.maxComposure,
      witnesses: s.witnesses,
      pocketsUsed: s.pockets.reduce((sum, p) => sum + p.slots, 0),
      maxPockets: s.maxPockets,
      scarsCount: s.scars.length,
      outcome:
        s.lastOutcome ??
        s.combat?.outcome ??
        s.gridCombat?.outcome ??
        s.cardDuel?.outcome ??
        null,
    };
  });
}

export function saveToSlot(slot: 1 | 2 | 3, state: GameState): SaveSlotSummary[] {
  const store = readStore();
  const savedAt = new Date().toISOString();
  const record: SaveSlotRecord = {
    slot,
    savedAt,
    state: {
      ...state,
      version: GAME_VERSION,
      savedAt,
      combat: state.combat ? { ...state.combat, busy: false } : null,
    },
  };
  store[String(slot) as '1' | '2' | '3'] = record;
  writeStore(store);
  return listSaveSlots();
}

export function loadFromSlot(slot: 1 | 2 | 3): GameState | null {
  const store = readStore();
  const record = store[String(slot) as '1' | '2' | '3'];
  if (!record || !record.state) return null;
  const loaded = migrateGameState(record.state);
  return {
    ...loaded,
    partyMode: loaded.partyMode ?? 'two',
    party: Array.isArray(loaded.party) ? loaded.party : ['kale', 'philo'],
    companionStatus: loaded.companionStatus ?? {
      nira: 'active',
      kale: 'active',
      philo: 'active',
      latch: 'active',
      asha: 'active',
      biscuit: 'active',
    },
    companionWarned: loaded.companionWarned ?? {
      nira: false,
      kale: false,
      philo: false,
      latch: false,
      asha: false,
      biscuit: false,
    },
    liesCountToPhilo: loaded.liesCountToPhilo ?? 0,
    pendingWarning: loaded.pendingWarning ?? null,
    pendingWarningQueue: Array.isArray(loaded.pendingWarningQueue) ? loaded.pendingWarningQueue : [],
    recentComments: loaded.recentComments ?? [],
    objectionNote: loaded.objectionNote ?? null,
    majorChoicesMade: loaded.majorChoicesMade ?? 0,
    visitedLocationsToday: Array.isArray(loaded.visitedLocationsToday) ? loaded.visitedLocationsToday : [],
    cityMovesLog: Array.isArray(loaded.cityMovesLog) ? loaded.cityMovesLog : [],
    cityDaySlotsUsed: typeof loaded.cityDaySlotsUsed === 'number' ? loaded.cityDaySlotsUsed : 0,
    lastNightReport: loaded.lastNightReport ?? null,
    relicCharges: loaded.relicCharges ?? {
      solvent_swab: true,
      pillai_coin: true,
      philo_rag: true,
      kabir_pencil: true,
    },
    relicLog: Array.isArray(loaded.relicLog) ? loaded.relicLog : [],
    canvasLog: Array.isArray(loaded.canvasLog) ? loaded.canvasLog : [],
    rumourCounts: loaded.rumourCounts && typeof loaded.rumourCounts === 'object' ? loaded.rumourCounts : {},
    rumourTrueFlags: loaded.rumourTrueFlags && typeof loaded.rumourTrueFlags === 'object' ? loaded.rumourTrueFlags : {},
    rumourConfessed: loaded.rumourConfessed && typeof loaded.rumourConfessed === 'object' ? loaded.rumourConfessed : {},
    rumourLog: Array.isArray(loaded.rumourLog) ? loaded.rumourLog : [],
    thirtiethClues:
      loaded.thirtiethClues && typeof loaded.thirtiethClues === 'object'
        ? loaded.thirtiethClues
        : { school_photo: false, flood_mark: false, childhood_name: false },
    replayMode: loaded.replayMode ?? 'standard',
    secondDraftLie: loaded.secondDraftLie ?? null,
    currentNodeId:
      loaded.currentNodeId && OPENING_NODES[loaded.currentNodeId]
        ? loaded.currentNodeId
        : 'ch1_flat',
    gridCombat: loaded.gridCombat ?? null,
    drainRescue: loaded.drainRescue ?? null,
    cardDuel: loaded.cardDuel ?? null,
    lastOutcome: loaded.lastOutcome ?? null,
    combat: loaded.combat ? { ...loaded.combat, busy: false } : null,
  };
}

export function deleteSlot(slot: 1 | 2 | 3): SaveSlotSummary[] {
  const store = readStore();
  delete store[String(slot) as '1' | '2' | '3'];
  writeStore(store);
  return listSaveSlots();
}

export function formatSavedTime(iso?: string): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
