import type { MusicMood } from './sound';

export type WeatherKind =
  | 'drizzle'
  | 'downpour'
  | 'tin_roof'
  | 'archive_drip'
  | 'gale'
  | 'sunrise_calm';

export type ChapterSoundProfile =
  | 'room_tram'
  | 'rail_sluice'
  | 'clinic_cinema'
  | 'archive_gallery'
  | 'belfry_seawall';

export type ClueInsetKind =
  | 'nails'
  | 'receipt'
  | 'mud'
  | 'stamp'
  | 'ticket'
  | 'camera'
  | 'coffee'
  | 'collar'
  | 'gate_key'
  | 'mural_tear'
  | 'bell_clapper'
  | 'line30'
  | 'dry_boot'
  | 'bay_water';

export type MotionCue =
  | 'fan'
  | 'rain_slant'
  | 'tide'
  | 'flicker'
  | 'train'
  | 'bell'
  | 'calm';

export type SceneFoleyCue =
  | 'train_horn'
  | 'coins'
  | 'frogs'
  | 'clinic_hum'
  | 'shutter'
  | 'brush_tear'
  | 'teacup'
  | 'stamp'
  | 'bolt'
  | 'bell_toll'
  | 'water_slosh';

export interface SceneAtmosphereProfile {
  chapter: number;
  mood: MusicMood;
  weather: WeatherKind;
  rainIntensity: number; // 0.1 to 1.0
  soundProfile: ChapterSoundProfile;
  insetPair: [
    { kind: ClueInsetKind; label: string },
    { kind: ClueInsetKind; label: string },
  ];
  motionCue: MotionCue;
  entryFoley?: SceneFoleyCue;
}

const CHAPTER_DEFAULTS: Record<number, SceneAtmosphereProfile> = {
  1: {
    chapter: 1,
    mood: 'jazz',
    weather: 'drizzle',
    rainIntensity: 0.38,
    soundProfile: 'room_tram',
    insetPair: [
      { kind: 'mud', label: 'Pale foundry mud on shoes' },
      { kind: 'stamp', label: 'Deputy Brant’s early red stamp' },
    ],
    motionCue: 'rain_slant',
  },
  2: {
    chapter: 2,
    mood: 'investigation',
    weather: 'downpour',
    rainIntensity: 0.62,
    soundProfile: 'rail_sluice',
    insetPair: [
      { kind: 'ticket', label: '8:10 local ticket punch' },
      { kind: 'camera', label: 'Sable’s brass shutter lens' },
    ],
    motionCue: 'tide',
    entryFoley: 'water_slosh',
  },
  3: {
    chapter: 3,
    mood: 'jazz',
    weather: 'tin_roof',
    rainIntensity: 0.52,
    soundProfile: 'clinic_cinema',
    insetPair: [
      { kind: 'coffee', label: 'Two cold cups at breakfast' },
      { kind: 'collar', label: 'Bone-dry collar in ninety percent humidity' },
    ],
    motionCue: 'flicker',
  },
  4: {
    chapter: 4,
    mood: 'investigation',
    weather: 'archive_drip',
    rainIntensity: 0.78,
    soundProfile: 'archive_gallery',
    insetPair: [
      { kind: 'gate_key', label: 'Stamped twelve-year floodgate key' },
      { kind: 'mural_tear', label: 'Peeling red overpainting edge' },
    ],
    motionCue: 'tide',
    entryFoley: 'bolt',
  },
  5: {
    chapter: 5,
    mood: 'dread',
    weather: 'gale',
    rainIntensity: 0.96,
    soundProfile: 'belfry_seawall',
    insetPair: [
      { kind: 'bell_clapper', label: 'Heavy bronze belfry clapper' },
      { kind: 'line30', label: 'Scraped blank Line 30 on the register' },
    ],
    motionCue: 'bell',
    entryFoley: 'bell_toll',
  },
};

const NODE_OVERRIDES: Record<string, Partial<SceneAtmosphereProfile>> = {
  ch1_flat: {
    mood: 'jazz',
    weather: 'drizzle',
    rainIntensity: 0.3,
    motionCue: 'fan',
    insetPair: [
      { kind: 'receipt', label: 'Philo’s bar receipt detail' },
      { kind: 'nails', label: 'Red paint under Milo’s nails' },
    ],
  },
  ch1_room19: {
    mood: 'investigation',
    weather: 'drizzle',
    rainIntensity: 0.44,
    entryFoley: 'shutter',
  },
  ch1_philos_bar: {
    mood: 'jazz',
    weather: 'drizzle',
    rainIntensity: 0.35,
    motionCue: 'fan',
  },
  ch1_zoya_rooftop: {
    mood: 'jazz',
    weather: 'downpour',
    rainIntensity: 0.56,
  },
  ch1_confession: {
    mood: 'dread',
    weather: 'downpour',
    rainIntensity: 0.58,
  },
  ch1_interlude_nira: {
    mood: 'dread',
    weather: 'drizzle',
    rainIntensity: 0.28,
    entryFoley: 'stamp',
  },
  ch2_station: {
    mood: 'investigation',
    weather: 'downpour',
    rainIntensity: 0.58,
    motionCue: 'train',
    entryFoley: 'train_horn',
  },
  ch2_pillai: {
    mood: 'jazz',
    weather: 'drizzle',
    rainIntensity: 0.42,
    entryFoley: 'coins',
  },
  ch2_orchard_mushrooms: {
    mood: 'investigation',
    weather: 'downpour',
    rainIntensity: 0.72,
    entryFoley: 'frogs',
  },
  ch2_grid_chase: {
    mood: 'dread',
    weather: 'gale',
    rainIntensity: 0.85,
    entryFoley: 'water_slosh',
  },
  ch2_refuge: {
    mood: 'jazz',
    weather: 'archive_drip',
    rainIntensity: 0.48,
  },
  ch3_clinic: {
    mood: 'investigation',
    weather: 'drizzle',
    rainIntensity: 0.25,
    motionCue: 'flicker',
    entryFoley: 'clinic_hum',
  },
  ch3_party_mdma: {
    mood: 'jazz',
    weather: 'tin_roof',
    rainIntensity: 0.65,
    motionCue: 'flicker',
  },
  ch3_duel_choice: {
    mood: 'dread',
    weather: 'tin_roof',
    rainIntensity: 0.62,
  },
  ch4_sluice_archive: {
    mood: 'investigation',
    weather: 'archive_drip',
    rainIntensity: 0.8,
    entryFoley: 'water_slosh',
  },
  ch4_records_lsd: {
    mood: 'investigation',
    weather: 'archive_drip',
    rainIntensity: 0.76,
    entryFoley: 'brush_tear',
  },
  ch4_mural_confession: {
    mood: 'dread',
    weather: 'archive_drip',
    rainIntensity: 0.74,
    entryFoley: 'brush_tear',
  },
  ch4_brant_gallery: {
    mood: 'dread',
    weather: 'downpour',
    rainIntensity: 0.78,
    entryFoley: 'bolt',
  },
  ch4_sable_offer: {
    mood: 'jazz',
    weather: 'drizzle',
    rainIntensity: 0.34,
    entryFoley: 'teacup',
  },
  ch5_betrayals: {
    mood: 'dread',
    weather: 'gale',
    rainIntensity: 0.96,
    entryFoley: 'bell_toll',
  },
  ch5_dmt_pillai: {
    mood: 'dread',
    weather: 'gale',
    rainIntensity: 1.0,
    entryFoley: 'coins',
  },
  ch5_final_fights: {
    mood: 'dread',
    weather: 'gale',
    rainIntensity: 0.98,
    entryFoley: 'bell_toll',
  },
  ch5_last_confession: {
    mood: 'dread',
    weather: 'gale',
    rainIntensity: 0.88,
    entryFoley: 'bell_toll',
  },
  end_names_read: {
    mood: 'jazz',
    weather: 'sunrise_calm',
    rainIntensity: 0.24,
    motionCue: 'calm',
    insetPair: [
      { kind: 'dry_boot', label: 'Dry boot beside calm morning water' },
      { kind: 'bay_water', label: 'First light across Kajal Bunder bay' },
    ],
  },
  end_official_truth: {
    mood: 'investigation',
    weather: 'sunrise_calm',
    rainIntensity: 0.2,
    motionCue: 'calm',
    entryFoley: 'stamp',
    insetPair: [
      { kind: 'stamp', label: 'Sessions court ink stamp' },
      { kind: 'bay_water', label: 'Pale rain thinning over the bay' },
    ],
  },
  end_broken_bell: {
    mood: 'investigation',
    weather: 'sunrise_calm',
    rainIntensity: 0.22,
    motionCue: 'calm',
    insetPair: [
      { kind: 'bell_clapper', label: 'Cracked bell rope at dawn' },
      { kind: 'bay_water', label: 'Unowned morning over the water' },
    ],
  },
  end_new_registrar: {
    mood: 'jazz',
    weather: 'drizzle',
    rainIntensity: 0.3,
    motionCue: 'calm',
    entryFoley: 'teacup',
    insetPair: [
      { kind: 'coffee', label: 'Two calm cups on the desk' },
      { kind: 'stamp', label: 'Registrar’s dry seal' },
    ],
  },
  end_better_man: {
    mood: 'dread',
    weather: 'drizzle',
    rainIntensity: 0.42,
    motionCue: 'calm',
    insetPair: [
      { kind: 'collar', label: 'Dry collar at Nira’s doorway' },
      { kind: 'line30', label: 'Line 30 kept blank behind glass' },
    ],
  },
  end_lodger_question: {
    mood: 'jazz',
    weather: 'sunrise_calm',
    rainIntensity: 0.14,
    motionCue: 'calm',
    entryFoley: 'coins',
    insetPair: [
      { kind: 'dry_boot', label: 'Exact change on concrete seawall' },
      { kind: 'bay_water', label: 'Sunrise across Kajal Bunder bay' },
    ],
  },
};

/**
 * Deterministic lookup of a scene's visual, weather, and audio atmosphere profile.
 * Never consumes gameplay RNG.
 */
export function getSceneAtmosphereProfile(nodeId: string, chapter: number): SceneAtmosphereProfile {
  const base = CHAPTER_DEFAULTS[chapter] ?? CHAPTER_DEFAULTS[1];
  const ov = NODE_OVERRIDES[nodeId];
  if (!ov) return base;
  return {
    ...base,
    ...ov,
    insetPair: ov.insetPair ?? base.insetPair,
  };
}
