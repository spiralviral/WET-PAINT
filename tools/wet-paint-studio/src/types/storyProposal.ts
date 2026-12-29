/** Read-only proposal contracts for the pinned WET-PAINT playable story graph. */
/** Runtime editing is not enabled. Source commit: f753b066f6d502480db6d16ee3e544b8461c1127. */
import type { ArtId, Flags, PocketItem, TimeOfDay, Traits, TrustMap } from '../../public/canon/contracts.d.ts';

export const PLAYABLE_STORY_SOURCE_FILES = [
  { path: 'src/data/story.ts', scope: 'Opening and Chapter 1 entry graph', indexedInPhase1Manifest: true },
  { path: 'src/data/chapter1Extended.ts', scope: 'Extended Chapter 1 scenes', indexedInPhase1Manifest: true },
  { path: 'src/data/chapter2Nodes.ts', scope: 'Chapter 2 narrative nodes', indexedInPhase1Manifest: true },
  { path: 'src/data/chapter3Nodes.ts', scope: 'Chapter 3 narrative nodes', indexedInPhase1Manifest: true },
  { path: 'src/data/chapter4Nodes.ts', scope: 'Chapter 4 narrative nodes', indexedInPhase1Manifest: true },
  { path: 'src/data/chapter5Nodes.ts', scope: 'Chapter 5 narrative nodes', indexedInPhase1Manifest: true },
  { path: 'src/data/chapter5Betrayals.ts', scope: 'Chapter 5 companion betrayal scenes', indexedInPhase1Manifest: true },
  { path: 'src/data/chapterReactions.ts', scope: 'Chapter 2–5 scene reactions', indexedInPhase1Manifest: true },
  { path: 'src/data/endingNodes.ts', scope: 'Playable ending scenes', indexedInPhase1Manifest: true },
] as const;

export interface ProposedChoiceEffect {
  traits?: Partial<Traits>;
  trust?: Partial<TrustMap>;
  debt?: number;
  witnesses?: number;
  composure?: number;
  flags?: Partial<Flags>;
  addItem?: PocketItem;
  removeItemId?: string;
}

export interface ProposedStoryChoice {
  id: string;
  label: string;
  detail: string;
  dangerNote: string;
  effectSummary: string;
  effects?: ProposedChoiceEffect;
  nextNodeId?: string;
  startCombat?: boolean;
  requiresFlag?: keyof Flags;
  requiresFlags?: (keyof Flags)[];
  requiresPartyMember?: string;
  hideIfFlag?: keyof Flags;
  isInspect?: boolean;
  inspectText?: string;
  setFlagOnInspect?: keyof Flags;
  addItemOnInspect?: PocketItem;
}

export interface ProposedStoryLine {
  id: string;
  kind: 'caption' | 'narration' | 'dialogue' | 'message';
  speaker?: string;
  text: string;
}

export interface ProposedStoryNode {
  id: string;
  chapter: number;
  title: string;
  location: string;
  timeOfDay: TimeOfDay;
  clockLabel: string;
  art: ArtId;
  lines: ProposedStoryLine[];
  choices: ProposedStoryChoice[];
  /** Provenance attached when indexed in Phase 2 */
  _meta?: {
    sourceFile: (typeof PLAYABLE_STORY_SOURCE_FILES)[number]['path'];
    sourceCommit: string;
    canonStatus: 'established' | 'provisional';
  };
}
