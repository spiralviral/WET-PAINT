// Generated from spiralviral/WET-PAINT src/types/game.ts at c26f0e3959e78d6ed5dd5629d4f362569f475387.

// Read-only subset required by Studio story proposal contracts.

export type TimeOfDay = 'Morning' | 'Afternoon' | 'Night';

export interface Traits {
  law: number;
  good: number;
  honesty: number;
  mercy: number;
  greed: number;
  self: number;
}

export interface TrustMap {
  nira: number;
  kale: number;
  philo: number;
  latch: number;
  asha: number;
  biscuit: number;
}

export interface Flags {
  anu_called: boolean;
  room_photos: boolean;
  ledger_page: boolean;
  proof_order: boolean;
  register: 'missing' | 'whole' | 'damaged';
  room_confessed: boolean;
  brother_confessed: boolean;
  drink_confessed: boolean;
  mural_confessed: boolean;
  disappear_confessed: boolean;
  flat_receipt_found: boolean;
  flat_nails_checked: boolean;
  flat_message_seen: boolean;
  room_mud_seen: boolean;
  room_ledger_seen: boolean;
  room_stamp_seen: boolean;
  shirt_used_on_body: boolean;
  zoya_night_taken: boolean;
  [key: string]: boolean | string;
}

export type ArtId =
  | 'title'
  | 'flat_fan'
  | 'room19_door'
  | 'room19_inside'
  | 'police_stairs'
  | 'police_roof'
  | 'police_both'
  | 'aftermath'
  | 'philos_bar'
  | 'zoya_rooftop'
  | 'zoya_silhouette'
  | 'nira_interlude'
  | 'lodger_seawall'
  | 'mistral_orchard'
  | 'saltline_underdrains'
  | 'nacre_clinic'
  | 'serein_cinema'
  | 'nacre_sluice_archive'
  | 'koru_bell_tower';

export type PocketKind = 'lie' | 'burden' | 'object' | 'clue';

export interface PocketItem {
  id: string;
  name: string;
  kind: PocketKind;
  description: string;
  droppable: boolean;
  slots: number;
  source?: string;
}
