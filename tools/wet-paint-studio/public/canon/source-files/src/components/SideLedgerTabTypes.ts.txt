import type { NightBleedId } from '../game/nightBleed';
import type { GameState, PartyMode } from '../types/game';
import type { CompanionId } from '../data/companions';
import type { CanvasId } from '../data/canvases';
import type { RelicId } from '../data/relics';
import type { RumourId } from '../data/rumours';
import type { ThirtiethClueId } from '../data/thirtiethName';

export interface SideLedgerModalProps {
  state: GameState;
  activeBleed: NightBleedId;
  bleedIntensity: number;
  onTriggerBleed: (id: NightBleedId) => void;
  onDropItem: (itemId: string) => void;
  onConfessLie: (lieId: string) => void;
  onTakeNight: (nightId: 'cocaine' | 'mushrooms' | 'mdma' | 'lsd' | 'dmt') => void;
  onRest: () => void;
  onSetPartyMode: (mode: PartyMode) => void;
  onTogglePartyMember: (id: CompanionId) => void;
  onAdvanceRotation: () => void;
  onAttemptWinBack: (id: CompanionId) => void;
  onUseRelic: (id: RelicId) => void;
  onRechargeRelic: (id: RelicId, reason: string) => void;
  onPaintCanvas: (id: CanvasId) => void;
  onUseCanvas: (id: CanvasId) => void;
  onRepeatRumour: (id: RumourId, audience: string) => void;
  onConfessRumour: (id: RumourId) => void;
  onDiscoverThirtiethClue: (id: ThirtiethClueId) => void;
  onRestoreThirtiethName: () => void;
  onClose: () => void;
}

export type TabId =
  | 'attitudes' | 'traits' | 'pockets' | 'canvases' | 'relics'
  | 'rumours' | 'name30' | 'party' | 'rolls' | 'cast' | 'rules';
