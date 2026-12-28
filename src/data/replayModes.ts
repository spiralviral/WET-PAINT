import type { ReplayModeId } from '../types/game';

export interface ReplayModeDef {
  id: ReplayModeId;
  label: string;
  shortRule: string;
  detail: string;
}

/**
 * Exact Part 3 "Ways to play again" from story.md:
 * - Second Draft: one lie from your last ending is already true when you start.
 * - Plain Speech: you never choose a lie, and the city finds other ways to tempt you.
 * - Dry Month: turn down every night and follow the sober route through.
 * - Today’s Rain: one shared seed per day, to compare results with a friend.
 */
export const REPLAY_MODES: ReplayModeDef[] = [
  {
    id: 'standard',
    label: 'Standard',
    shortRule: 'Full choice & custom seed',
    detail: 'All dialogue choices, nights, and custom run seeds available.',
  },
  {
    id: 'second_draft',
    label: 'Second Draft',
    shortRule: '1 past lie starts true',
    detail: 'One lie from your last ending is already true when you wake up at 7:00 AM.',
  },
  {
    id: 'plain_speech',
    label: 'Plain Speech',
    shortRule: 'No lies, bluffs, or false gossip',
    detail: 'You never choose a lie, bluff, or false rumour. The city offers shortcuts instead.',
  },
  {
    id: 'dry_month',
    label: 'Dry Month',
    shortRule: 'Sober route only',
    detail: 'Turn down every night and follow the sober route through. All clues remain reachable.',
  },
  {
    id: 'todays_rain',
    label: 'Today’s Rain',
    shortRule: 'Shared daily seed',
    detail: 'Locks today’s shared seed so two players can compare routes, scars, and endings.',
  },
];

export const LAST_RUN_META_KEY = 'wet_paint_last_run_v1';

export interface LastRunMeta {
  lieId: 'room19' | 'brother' | 'sober' | 'mural' | 'disappear';
  endingLabel: string;
  seed: string;
  savedAt: string;
}

export function saveLastRunMeta(meta: LastRunMeta): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_RUN_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLastRunMeta(): LastRunMeta | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LAST_RUN_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LastRunMeta;
    return parsed && typeof parsed.lieId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

export const PLAIN_SPEECH_BLOCKED_CHOICES = new Set<string>([
  'philo_dodge',
  'zoya_dodge_nira',
  'confess_room19_no',
  'ch2_refuge_overpromise',
  'confess_brother_no',
  'ch3_clinic_half',
  'confess_drink_no',
  'ch4_asha_quiet',
  'confess_mural_no',
  'ch4_sable_accept',
  'ch5_dmt_erase_self',
  'confess_disappear_no',
]);

export const DRY_MONTH_BLOCKED_CHOICES = new Set<string>([
  'zoya_take_drug',
  'ch2_take_mushrooms',
  'ch3_take_mdma',
  'ch4_take_lsd',
  'ch5_dmt_ink',
]);

export const SECOND_DRAFT_LIE_COPY: Record<LastRunMeta['lieId'], { title: string; effect: string }> = {
  room19: {
    title: 'Room 19 really was yours',
    effect: 'Debt +1 · Witnesses +1 · Door 19 starts painted solid in your name.',
  },
  brother: {
    title: 'Your brother really left Kajal Bunder',
    effect: 'Debt +1 · Self −1 · His dry shoes still sit by the landing.',
  },
  sober: {
    title: 'You really were sober last night',
    effect: 'Self +1 · Receipt still shows a stranger’s signature.',
  },
  mural: {
    title: 'The gallery mural really cracked on its own',
    effect: 'Witnesses +1 · Law −1 · Nobody blames the brush yet.',
  },
  disappear: {
    title: 'You really are not the kind who disappears',
    effect: 'Nira +1 · Debt +1 · The Lodgers remember your promise word for word.',
  },
};
