export type DrainResidentId = 'left' | 'middle' | 'right';
export type DrainResidentStatus = 'trapped' | 'following' | 'saved' | 'lost';

export interface DrainResidentState {
  id: DrainResidentId;
  label: string;
  x: number;
  y: number;
  status: DrainResidentStatus;
  witnessPenaltyApplied: boolean;
}

export type DrainPursuerRole = 'lantern_bearer' | 'stair_blocker' | 'resident_cutter';
export type DrainPursuerIntent =
  | 'approach_milo'
  | 'strike_milo'
  | 'take_stairs'
  | 'hold_stairs'
  | 'approach_resident'
  | 'grab_resident';

export interface DrainPursuerState {
  id: string;
  label: string;
  role: DrainPursuerRole;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  defeated: boolean;
  offBalance: boolean;
  intent: DrainPursuerIntent;
  intentText: string;
  targetResidentId?: DrainResidentId;
}

export interface DrainRescueLogEntry {
  id: number;
  actor: 'scene' | 'milo' | 'enemy' | 'resident' | 'tide' | 'system' | 'companion';
  text: string;
}

export interface DrainRescueState {
  encounterId: 'ch2_drain_rescue';
  round: number;
  turn: 'player' | 'rescue';
  miloX: number;
  miloY: number;
  hasMoved: boolean;
  hasActed: boolean;
  tideRow: number;
  roundsUntilSurge: number;
  sluiceOpen: boolean;
  plankBraced: boolean;
  backGrateOpen: boolean;
  shieldActive: boolean;
  residents: DrainResidentState[];
  pursuers: DrainPursuerState[];
  log: DrainRescueLogEntry[];
  nextEntryId: number;
}
