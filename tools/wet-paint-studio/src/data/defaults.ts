import type { StudioWorkspace } from '../types/wetpaint';
import { DEFAULT_SYSTEM } from './defaultSystem';
import { DEFAULT_BESTIARY } from './defaultBestiary';
import { DEFAULT_CHARACTERS } from './defaultCharacters';
import { DEFAULT_WET_PAINT_WIKI_NOTES } from './defaultWetPaintWikiNotes';
import { DEFAULT_WET_PAINT_TIMELINE } from './defaultWetPaintTimeline';
import { DEFAULT_WET_PAINT_RULEBOOKS } from './defaultWetPaintRulebook';
import { DEFAULT_WET_PAINT_ENCOUNTER } from './defaultWetPaintEncounter';
import { DEFAULT_WET_PAINT_SAVED_NAMES } from './defaultWetPaintSavedNames';
import { makePainterlyRegion, makeStarterDungeon } from './defaultMaps';
export { DEFAULT_SYSTEM } from './defaultSystem';
export { DEFAULT_BESTIARY } from './defaultBestiary';
export { DEFAULT_CHARACTERS } from './defaultCharacters';

export function createDefaultWorkspace(): StudioWorkspace {
  const maps = [makeStarterDungeon(), makePainterlyRegion()];
  const mini: StudioWorkspace['mini'] = {
      name: 'Maren Quill',
      archetype: 'painter',
      headgear: 'beret',
      weapon: 'brushblade',
      offhand: 'palette',
      base: 'round',
      pose: 'ready',
      finish: 'satin',
      hasCape: true,
      skinColor: '#d9b59a',
      armorColor: '#3b4a5e',
      cloakColor: '#1d4ed8',
      weaponColor: '#8d99a6',
      accentColor: '#c28218',
      baseColor: '#4b5563',
    };
  const pixel: StudioWorkspace['pixel'] = {
      name: 'Maren Quill',
      subtitle: 'Linewright · Ultramarine',
      bodyStyle: 'human',
      hairStyle: 'beret',
      weaponStyle: 'brush',
      offhandStyle: 'palette',
      frameStyle: 'archival',
      skinColor: '#e2c1a4',
      hairColor: '#2c3038',
      armorColor: '#3d4c5c',
      cloakColor: '#1d4ed8',
      pigmentColor: '#c28218',
      statLine: 'STRK +3 · WASH +1 · GRIT 0 · EYE +2',
    };
  mini.name = DEFAULT_CHARACTERS[0]?.name || 'Milo Okafor';
  mini.accentColor = '#E01616';
  mini.baseColor = '#FFFFFF';
  mini.cloakColor = '#000000';
  pixel.name = DEFAULT_CHARACTERS[0]?.name || 'Milo Okafor';
  pixel.subtitle = 'Painter and sometime sign-writer · Veyra Quay';
  pixel.pigmentColor = '#E01616';
  pixel.cloakColor = '#000000';
  return {
    version: 1, system: DEFAULT_SYSTEM, maps, activeMapId: maps[0].id,
    characters: DEFAULT_CHARACTERS, activeCharacterId: DEFAULT_CHARACTERS[0]?.id || 'milo',
    bestiary: DEFAULT_BESTIARY, encounter: DEFAULT_WET_PAINT_ENCOUNTER,
    rulebooks: DEFAULT_WET_PAINT_RULEBOOKS, activeRulebookId: DEFAULT_WET_PAINT_RULEBOOKS[0].id,
    wikiNotes: DEFAULT_WET_PAINT_WIKI_NOTES, activeWikiNoteId: DEFAULT_WET_PAINT_WIKI_NOTES[0].id,
    timeline: DEFAULT_WET_PAINT_TIMELINE, mini, pixel,
    savedNames: DEFAULT_WET_PAINT_SAVED_NAMES,
    diceScript: ['output 1d20 + 3 named "Mouth check vs Normal 12"', 'output 2d6 named "Stranger mood"', 'output 1d6 named "Scar check"'].join(String.fromCharCode(10)),
    diceHistory: [],
  };
}
