export type NightBleedId = 'none' | 'cocaine' | 'mushrooms' | 'mdma' | 'lsd' | 'dmt';

export interface NightBleedSpec {
  id: NightBleedId;
  label: string;
  chapter: string;
  color: string;
  palette: string[];
  note: string;
  warpStrength: number;
  durationMs: number;
}

/** Exact one-extra-colour bleed palette per night from Wet_Paint_story_bible_3e81b42c.md. */
export const NIGHT_BLEEDS: Record<NightBleedId, NightBleedSpec> = {
  none: {
    id: 'none',
    label: 'Sober (B&W + Red)',
    chapter: 'Default',
    color: '#E01616',
    palette: ['#E01616'],
    note: 'Pure black, pure white, and one accent red reserved for blood, magic, Aoife, and lies.',
    warpStrength: 0,
    durationMs: 0,
  },
  cocaine: {
    id: 'cocaine',
    label: 'Cocaine · Acid yellow',
    chapter: 'Chapter 1',
    color: '#E8FF00',
    palette: ['#E8FF00'],
    note: 'Instant certainty, clenched jaw, then a mean flat dawn.',
    warpStrength: 1.0,
    durationMs: 4200,
  },
  mushrooms: {
    id: 'mushrooms',
    label: 'Mushrooms · Moss green',
    chapter: 'Chapter 2',
    color: '#4DA626',
    palette: ['#4DA626'],
    note: 'Walls breathing, laughter turning into tears about someone’s brother.',
    warpStrength: 1.35,
    durationMs: 4800,
  },
  mdma: {
    id: 'mdma',
    label: 'MDMA · Rose',
    chapter: 'Chapter 3',
    color: '#FF3E88',
    palette: ['#FF3E88'],
    note: 'Warmth, touch, grinding teeth, true things coming out too easily.',
    warpStrength: 0.9,
    durationMs: 4400,
  },
  lsd: {
    id: 'lsd',
    label: 'LSD · Electric blue',
    chapter: 'Chapter 4',
    color: '#1971FF',
    palette: ['#1971FF'],
    note: 'Looping hours, patterns, layers of paint showing through walls.',
    warpStrength: 1.6,
    durationMs: 5200,
  },
  dmt: {
    id: 'dmt',
    label: 'DMT · Every colour',
    chapter: 'Chapter 5',
    color: '#FFDE00',
    palette: ['#E8FF00', '#4DA626', '#FF3E88', '#1971FF', '#FF7A00', '#A828FF'],
    note: 'Moving geometry, the Lodgers, and no good words afterwards.',
    warpStrength: 2.0,
    durationMs: 5400,
  },
};

export const NIGHT_BLEED_ORDER: NightBleedId[] = [
  'cocaine',
  'mushrooms',
  'mdma',
  'lsd',
  'dmt',
];
