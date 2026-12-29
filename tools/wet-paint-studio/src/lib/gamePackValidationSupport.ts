import type {
  CanonCollectionKey, CanonManifest, CanonRecord, FieldDiffEntry, GamePackCanon,
  SourceFileHash, ValidationIssue,
} from '../types/studioCanon';
import { GAME_PACK_SCHEMA_VERSION, PINNED_COMMIT_SHA, PINNED_GAME_VERSION, PINNED_REPO_NAME } from '../types/studioCanon';

export const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
export const FORBIDDEN_EXEC_FIELDS = new Set([
  'script',
  'eval',
  'code',
  'fn',
  'function',
  'handler',
  'html',
  'innerHTML',
  'dangerouslySetInnerHTML',
]);

export const SHA256_HEX_RE = /^[a-f0-9]{64}$/;
export const COMMIT_SHA_RE = /^[a-f0-9]{40}$/;
export const RECORD_ID_RE = /^[a-zA-Z0-9_-]{1,80}$/;

export const VALID_COLLECTIONS = new Set<CanonCollectionKey>([
  'rules',
  'traits',
  'skills',
  'scars',
  'itemsAndLies',
  'relics',
  'canvases',
  'rumours',
  'thirtiethClues',
  'companions',
  'characters',
  'cityLocations',
  'chapters',
  'encounters',
  'endings',
  'replayModes',
]);

export const COLLECTION_TO_DEFAULT_FILE: Record<CanonCollectionKey, string> = {
  rules: 'src/data/rules.ts',
  traits: 'src/data/rules.ts',
  skills: 'src/data/rules.ts',
  scars: 'src/data/itemsAndScars.ts',
  itemsAndLies: 'src/data/itemsAndScars.ts',
  relics: 'src/data/relics.ts',
  canvases: 'src/data/canvases.ts',
  rumours: 'src/data/rumours.ts',
  thirtiethClues: 'src/data/thirtiethName.ts',
  companions: 'src/data/companions.ts',
  characters: 'src/data/characters.ts',
  cityLocations: 'src/data/cityTime.ts',
  chapters: 'src/data/alignmentAndJournal.ts',
  encounters: 'src/data/encountersData.ts',
  endings: 'src/data/endings.ts',
  replayModes: 'src/data/replayModes.ts',
};

/**
 * Strict destination allowlist per collection.
 * Prevents arbitrary targetSourceFile paths or path traversal in imported ChangeSets.
 */
export const COLLECTION_ALLOWED_SOURCE_FILES: Record<CanonCollectionKey, readonly string[]> = {
  rules: ['src/data/rules.ts'],
  traits: ['src/data/rules.ts'],
  skills: ['src/data/rules.ts'],
  scars: ['src/data/itemsAndScars.ts'],
  itemsAndLies: ['src/data/itemsAndScars.ts'],
  relics: ['src/data/relics.ts'],
  canvases: ['src/data/canvases.ts'],
  rumours: ['src/data/rumours.ts'],
  thirtiethClues: ['src/data/thirtiethName.ts'],
  companions: ['src/data/companions.ts'],
  characters: ['src/data/characters.ts', 'public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md'],
  cityLocations: ['src/data/cityTime.ts'],
  chapters: ['src/data/alignmentAndJournal.ts'],
  encounters: ['src/data/encountersData.ts'],
  endings: ['src/data/endings.ts'],
  replayModes: ['src/data/replayModes.ts'],
};

/**
 * Strict field allowlist per canon collection.
 * Prevents unknown properties or _meta overrides from entering structured canon records.
 */
export const COLLECTION_ALLOWED_FIELDS: Record<CanonCollectionKey, readonly string[]> = {
  rules: [
    'gameTitle',
    'setting',
    'repo',
    'commitSha',
    'commitDate',
    'gameVersion',
    'refrain',
    'difficulty',
    'startingComposure',
    'maxPockets',
    'debtPerBurden',
    'startingTrust',
    'trustRange',
    'traitRange',
    'startingWitnesses',
    'gridSize',
    'gridMoveRange',
    'coverDefenseBonus',
    'cityRules',
    'writingRules',
    'factions',
    'cityTime',
    'moodRoll',
  ],
  traits: ['id', 'label', 'lowLabel', 'highLabel', 'min', 'max', 'start'],
  skills: ['id', 'label', 'startingBonus', 'note'],
  scars: [
    'id',
    'roll',
    'name',
    'costNow',
    'leaves',
    'handsDeltaNow',
    'handsDeltaPermanent',
    'legsDeltaChapter',
    'eyeDeltaPermanent',
    'composureMaxDelta',
    'selfDeltaPermanent',
    'waryStrangers',
    'philoDrinkersTrust',
    'missedClueNote',
    'hiddenLayerSeen',
    'activePenaltyLabel',
  ],
  itemsAndLies: ['id', 'name', 'kind', 'slots', 'droppable', 'source', 'description'],
  relics: ['id', 'name', 'does', 'rechargesWhen', 'useLabel', 'useText'],
  canvases: ['id', 'name', 'itemId', 'burdenPrefix', 'burdenName', 'slots', 'subject', 'does', 'seenRequirement', 'useLabel', 'paintLabel', 'useText', 'burdenText'],
  rumours: [
    'id',
    'title',
    'source',
    'startsTrue',
    'threshold',
    'gossip',
    'crookedTruth',
    'effectOnManifest',
    'burdenId',
    'burdenName',
    'confessLabel',
    'witnessDelta',
  ],
  thirtiethClues: ['id', 'title', 'whereFound', 'text'],
  companions: ['id', 'name', 'role', 'startingTrust', 'values', 'dislikes', 'sharedMoveName', 'personality', 'autonomousStyle'],
  characters: ['id', 'name', 'role', 'note', 'age', 'city'],
  cityLocations: ['id', 'name', 'shortRole', 'goodEffect', 'badEffect', 'dangerNote', 'timeFlavor', 'goodRollText', 'badRollText', 'goodEffectLabel', 'badEffectLabel'],
  chapters: ['id', 'number', 'title', 'lie', 'effect', 'night', 'mainFight'],
  encounters: [
    'id',
    'mode',
    'title',
    'subtitle',
    'location',
    'clockLabel',
    'summary',
    'sceneryTip',
    'gridSize',
    'moveRange',
    'coverBonus',
  ],
  endings: ['id', 'order', 'title', 'needs', 'lastImage', 'note'],
  replayModes: ['id', 'label', 'shortRule', 'detail'],
};

export const REQUIRED_FIELDS_ON_ADD: Partial<Record<CanonCollectionKey, readonly string[]>> = {
  traits: ['label', 'min', 'max', 'start'],
  skills: ['label', 'startingBonus'],
  scars: ['roll', 'name', 'costNow', 'leaves'],
  itemsAndLies: ['name', 'kind'],
  relics: ['name', 'does'],
  canvases: ['name', 'slots', 'subject', 'does'],
  rumours: ['title', 'gossip'],
  thirtiethClues: ['title', 'text'],
  companions: ['name', 'role', 'startingTrust'],
  characters: ['name', 'role'],
  cityLocations: ['name', 'shortRole'],
  chapters: ['number', 'title', 'lie'],
  encounters: ['mode', 'title', 'summary'],
  endings: ['order', 'title', 'needs'],
  replayModes: ['label', 'shortRule'],
};

export const RULES_STRING_ARRAY_FIELDS = new Set(['cityRules', 'writingRules', 'factions']);
export const RULES_OBJECT_FIELDS = new Set(['difficulty', 'trustRange', 'traitRange', 'cityTime']);


export function containsForbiddenKey(obj: unknown, depth = 0): string | null {
  if (depth > 16 || obj === null || typeof obj !== 'object') return null;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const hit = containsForbiddenKey(item, depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  for (const key of Object.keys(obj as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) return key;
    const hit = containsForbiddenKey((obj as Record<string, unknown>)[key], depth + 1);
    if (hit) return hit;
  }
  return null;
}

export function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function isSafeSourcePath(p: string): boolean {
  if (!p || p.startsWith('/') || p.includes('\\') || p.includes('..') || p.includes('\0')) {
    return false;
  }
  return true;
}

export function isValidJsonPrimitiveOrNested(v: unknown, depth = 0): boolean {
  if (depth > 4) return false;
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return true;
  if (typeof v === 'number') return Number.isFinite(v);
  if (Array.isArray(v)) return v.every((item) => isValidJsonPrimitiveOrNested(item, depth + 1));
  if (isPlainObject(v)) {
    return Object.entries(v).every(
      ([k, val]) => !FORBIDDEN_KEYS.has(k) && isValidJsonPrimitiveOrNested(val, depth + 1)
    );
  }
  return false;
}

export function stableEquals(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, i) => stableEquals(v, b[i]));
  }
  const ak = Object.keys(a as Record<string, unknown>).sort();
  const bk = Object.keys(b as Record<string, unknown>).sort();
  if (ak.length !== bk.length) return false;
  return ak.every(
    (k, i) =>
      k === bk[i] &&
      stableEquals(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k]
      )
  );
}

export function computeFieldDiffs(
  before: Record<string, unknown> | null,
  after: Record<string, unknown> | null
): FieldDiffEntry[] {
  const b = before || {};
  const a = after || {};
  const keys = Array.from(new Set([...Object.keys(b), ...Object.keys(a)]))
    .filter((k) => k !== '_meta')
    .sort();
  const diffs: FieldDiffEntry[] = [];
  for (const field of keys) {
    const hasB = Object.prototype.hasOwnProperty.call(b, field);
    const hasA = Object.prototype.hasOwnProperty.call(a, field);
    if (!hasB && hasA) {
      diffs.push({ field, changeType: 'added', before: undefined, after: a[field] });
    } else if (hasB && !hasA) {
      diffs.push({ field, changeType: 'removed', before: b[field], after: undefined });
    } else if (!stableEquals(b[field], a[field])) {
      diffs.push({ field, changeType: 'changed', before: b[field], after: a[field] });
    }
  }
  return diffs;
}

export function getCurrentRecord(
  canon: GamePackCanon,
  collection: CanonCollectionKey,
  recordId: string
): Record<string, unknown> | null {
  if (collection === 'rules') return canon.rules;
  const arr = canon[collection];
  const hit = arr.find((r) => r.id === recordId);
  return hit ? (structuredClone(hit) as Record<string, unknown>) : null;
}

export function parseSemverMajor(v: string): number | null {
  const m = String(v).trim().match(/^(\d+)\.(\d+)\.(\d+)$/);
  return m ? parseInt(m[1], 10) : null;
}

