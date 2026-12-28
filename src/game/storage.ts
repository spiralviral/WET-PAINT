import { GAME_VERSION } from '../data/rules';
import { OPENING_NODES } from '../data/story';
import type { GameState, SaveSlotRecord, SaveSlotSummary } from '../types/game';

const STORAGE_KEY_V2 = 'wet_paint_saves_v2';
const STORAGE_KEY_V1 = 'wet_paint_saves_v1';
export const SAVE_SLOTS: readonly (1 | 2 | 3)[] = [1, 2, 3];

type SaveStore = Partial<Record<'1' | '2' | '3', SaveSlotRecord>>;

function safeParseStore(raw: string | null): SaveStore {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as SaveStore;
  } catch {
    return {};
  }
}

/** Reads v2 saves, transparently migrating any legacy v1 slots without losing them. */
function readStore(): SaveStore {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const v2 = safeParseStore(window.localStorage.getItem(STORAGE_KEY_V2));
    if (Object.keys(v2).length > 0) return v2;
    const v1 = safeParseStore(window.localStorage.getItem(STORAGE_KEY_V1));
    if (Object.keys(v1).length > 0) {
      writeStore(v1);
      return v1;
    }
    return {};
  } catch {
    return {};
  }
}

function writeStore(store: SaveStore): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(store));
  } catch {
    // Storage quota or private mode fallback — never crash the game loop.
  }
}

/** Pure migration/sanitizer helper (also directly unit-testable outside the browser). */
export function migrateSaveState(raw: unknown): GameState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const loaded = raw as Partial<GameState>;
  if (typeof loaded.seed !== 'string' || !loaded.rng || typeof loaded.rng !== 'object') {
    return null;
  }

  const nodeId =
    typeof loaded.currentNodeId === 'string' && OPENING_NODES[loaded.currentNodeId]
      ? loaded.currentNodeId
      : 'ch1_flat';
  const node = OPENING_NODES[nodeId];

  const maxLines = node?.lines.length ?? 1;
  const rawSeen = typeof loaded.seenLineCount === 'number' && Number.isFinite(loaded.seenLineCount)
    ? Math.floor(loaded.seenLineCount)
    : 1;
  const seenLineCount = Math.max(1, Math.min(maxLines, rawSeen));

  const validScreen =
    loaded.screen === 'STORY' ||
    loaded.screen === 'COMBAT' ||
    loaded.screen === 'GRID_COMBAT' ||
    loaded.screen === 'CARD_DUEL' ||
    loaded.screen === 'SUMMARY'
      ? loaded.screen
      : 'STORY';

  // Ensure combat screen matches present combat state
  const safeScreen =
    validScreen === 'COMBAT' && !loaded.combat
      ? 'STORY'
      : validScreen === 'GRID_COMBAT' && !loaded.gridCombat
        ? 'STORY'
        : validScreen === 'CARD_DUEL' && !loaded.cardDuel
          ? 'STORY'
          : validScreen;

  return {
    ...(loaded as GameState),
    version: GAME_VERSION,
    screen: safeScreen,
    currentNodeId: nodeId,
    seenLineCount,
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
    liesCountToPhilo: typeof loaded.liesCountToPhilo === 'number' ? loaded.liesCountToPhilo : 0,
    pendingWarning: loaded.pendingWarning ?? null,
    recentComments: Array.isArray(loaded.recentComments) ? loaded.recentComments : [],
    objectionNote: loaded.objectionNote ?? null,
    majorChoicesMade: typeof loaded.majorChoicesMade === 'number' ? loaded.majorChoicesMade : 0,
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
    rumourCounts:
      loaded.rumourCounts && typeof loaded.rumourCounts === 'object' ? loaded.rumourCounts : {},
    rumourTrueFlags:
      loaded.rumourTrueFlags && typeof loaded.rumourTrueFlags === 'object' ? loaded.rumourTrueFlags : {},
    rumourConfessed:
      loaded.rumourConfessed && typeof loaded.rumourConfessed === 'object' ? loaded.rumourConfessed : {},
    rumourLog: Array.isArray(loaded.rumourLog) ? loaded.rumourLog : [],
    thirtiethClues:
      loaded.thirtiethClues && typeof loaded.thirtiethClues === 'object'
        ? loaded.thirtiethClues
        : { school_photo: false, flood_mark: false, childhood_name: false },
    replayMode: loaded.replayMode ?? 'standard',
    secondDraftLie: loaded.secondDraftLie ?? null,
    pockets: Array.isArray(loaded.pockets) ? loaded.pockets : [],
    scars: Array.isArray(loaded.scars) ? loaded.scars : [],
    inspectedChoiceIds: Array.isArray(loaded.inspectedChoiceIds) ? loaded.inspectedChoiceIds : [],
    rollLog: Array.isArray(loaded.rollLog) ? loaded.rollLog : [],
    nightsTaken: Array.isArray(loaded.nightsTaken) ? loaded.nightsTaken : [],
    flags:
      loaded.flags && typeof loaded.flags === 'object'
        ? loaded.flags
        : {
            anu_called: false,
            room_photos: false,
            ledger_page: false,
            proof_order: false,
            register: 'missing',
            room_confessed: false,
            brother_confessed: false,
            drink_confessed: false,
            mural_confessed: false,
            disappear_confessed: false,
            flat_receipt_found: false,
            flat_nails_checked: false,
            flat_message_seen: false,
            room_mud_seen: false,
            room_ledger_seen: false,
            room_stamp_seen: false,
            shirt_used_on_body: false,
            zoya_night_taken: false,
          },
    gridCombat: loaded.gridCombat ?? null,
    cardDuel: loaded.cardDuel ?? null,
    lastOutcome: loaded.lastOutcome ?? null,
    combat: loaded.combat ? { ...loaded.combat, busy: false } : null,
  };
}

export function listSaveSlots(): SaveSlotSummary[] {
  const store = readStore();
  return SAVE_SLOTS.map((slot) => {
    const record = store[String(slot) as '1' | '2' | '3'];
    const s = record?.state ? migrateSaveState(record.state) : null;
    if (!record || !s) {
      return { slot, exists: false };
    }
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
  return migrateSaveState(record.state);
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
