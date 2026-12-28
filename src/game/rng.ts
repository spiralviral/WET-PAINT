import type { RngState } from '../types/game';

/** FNV-1a 32-bit hash turns any user-entered seed string into a stable uint32. */
export function hashSeedString(seed: string): number {
  const clean = seed.trim() || 'kajal-bunder';
  let h = 2166136261 >>> 0;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h === 0 ? 0x9e3779b9 : h;
}

export function createRngState(seedString: string): RngState {
  const normalized = seedString.trim() || 'kajal-bunder';
  const seedHash = hashSeedString(normalized);
  return {
    seedString: normalized,
    seedHash,
    state: seedHash,
    rollCount: 0,
  };
}

/**
 * Deterministic mulberry32 step. Returns a new immutable RngState and a float in [0, 1).
 * All game randomness flows through this single generator.
 */
export function nextFloat(rng: RngState): { value: number; rng: RngState } {
  let t = (rng.state + 0x6d2b79f5) >>> 0;
  const nextState = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return {
    value,
    rng: {
      ...rng,
      state: nextState,
      rollCount: rng.rollCount + 1,
    },
  };
}

export function rollInt(rng: RngState, min: number, max: number): { value: number; rng: RngState } {
  const step = nextFloat(rng);
  const span = max - min + 1;
  return {
    value: min + Math.floor(step.value * span),
    rng: step.rng,
  };
}

export function rollDie(rng: RngState, sides: number): { value: number; rng: RngState } {
  return rollInt(rng, 1, sides);
}

export function roll2d6(rng: RngState): { rolls: [number, number]; total: number; rng: RngState } {
  const a = rollDie(rng, 6);
  const b = rollDie(a.rng, 6);
  return {
    rolls: [a.value, b.value],
    total: a.value + b.value,
    rng: b.rng,
  };
}

export function pickOne<T>(rng: RngState, list: readonly T[]): { value: T; rng: RngState } {
  const step = rollInt(rng, 0, list.length - 1);
  return {
    value: list[step.value],
    rng: step.rng,
  };
}

export function getTodaysRainSeed(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `RAIN-${y}-${m}-${d}`;
}

export function generateRandomSeed(): string {
  const words = ['MONSOON', 'TANK', 'CHAWL', 'SLUICE', 'CHIMNEY', 'LEDGER', 'MURAL', 'BRANT', 'TRAM', 'ASHES'];
  const idx = Math.floor(Math.random() * words.length);
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${words[idx]}-${num}`;
}
