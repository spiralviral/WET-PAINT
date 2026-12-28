import type { MoodLabel, TraitKey, SkillKey } from '../types/game';

export const GAME_VERSION = 1;

export const DIFFICULTY = {
  easy: 8,
  normal: 12,
  hard: 16,
} as const;

export const TRAIT_META: Record<TraitKey, { label: string; lowLabel: string; highLabel: string }> = {
  law: { label: 'Law', lowLabel: 'Chaos', highLabel: 'Law' },
  good: { label: 'Good', lowLabel: 'Evil', highLabel: 'Good' },
  honesty: { label: 'Honesty', lowLabel: 'Lies', highLabel: 'Honesty' },
  mercy: { label: 'Mercy', lowLabel: 'Hard', highLabel: 'Mercy' },
  greed: { label: 'Greed', lowLabel: 'Sparse', highLabel: 'Greed' },
  self: { label: 'Self', lowLabel: 'Slipping', highLabel: 'Steady' },
};

export const SKILL_META: Record<SkillKey, { label: string; note: string }> = {
  eye: { label: 'Eye', note: 'Notices paint layers, gaps, and weaknesses.' },
  mouth: { label: 'Mouth', note: 'Talks past uniforms, crowds, and doubts.' },
  hands: { label: 'Hands', note: 'Strikes, latches, and holds.' },
  legs: { label: 'Legs', note: 'Stairs, sills, and getting clear.' },
};

export const CITY_RULES = [
  'A lie that someone believes starts to come true.',
  'The more it is believed, the more solid it gets.',
  'The Meridian Compact’s Global Register is the single worldwide civic record; Sable turns one forged Veyra entry into an official lie that the whole system repeats.',
  'A lie ends when its teller confesses to those who believed it.',
  'Confession undoes the magic, not the hurt.',
] as const;

export const PART3_NOTES = [
  'Ten pockets hold objects and burdens together: each unconfessed lie, a hangover, and every 5 Debt. If all ten fill, Composure drops to 0.',
  'No levels or XP. At 0 Composure, roll d6 for a Scar. Hit again at 0 and you go down — Nira steps in to pull you out.',
  'Strangers roll 2d6 for mood. Enemies check nerve at first fall and half strength, and may flee or bargain.',
  'A clever use of the scene works without a roll. Danger is shown before every choice.',
] as const;

export const REFRAIN = 'Don’t say it if you can’t pay for it.';

export function moodFromTotal(total: number): { mood: MoodLabel; summary: string } {
  if (total <= 4) {
    return {
      mood: 'Hostile',
      summary: 'They came up the stairs wanting a collar before breakfast.',
    };
  }
  if (total <= 6) {
    return {
      mood: 'Wary',
      summary: 'Hands near belts. Neither one wants paperwork in this rain.',
    };
  }
  if (total <= 8) {
    return {
      mood: 'Curious',
      summary: 'More is squinting at the door lettering. Something feels off to him.',
    };
  }
  if (total <= 10) {
    return {
      mood: 'Kind',
      summary: 'They look tired enough to hear a plain sentence before shouting.',
    };
  }
  return {
    mood: 'Helpful',
    summary: 'They already hate Deputy Registrar Elias Brant-Sato’s rush jobs. They want this finished clean.',
  };
}

export const STARTING_WITNESSES = 29;
export const MAX_POCKETS = 10;
export const STARTING_TRUST = 4;
export const DEBT_PER_BURDEN = 5;
export const TRAIT_MIN = -10;
export const TRAIT_MAX = 10;
export const TRUST_MIN = 0;
export const TRUST_MAX = 10;
