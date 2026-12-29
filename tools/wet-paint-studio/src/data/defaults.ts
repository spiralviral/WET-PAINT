import type { StudioWorkspace } from '../types/wetpaint';
import { DEFAULT_SYSTEM } from './defaultSystem';
import { DEFAULT_BESTIARY } from './defaultBestiary';
import { DEFAULT_CHARACTERS } from './defaultCharacters';
import { makePainterlyRegion, makeStarterDungeon } from './defaultMaps';
export { DEFAULT_SYSTEM } from './defaultSystem';
export { DEFAULT_BESTIARY } from './defaultBestiary';
export { DEFAULT_CHARACTERS } from './defaultCharacters';

export function createDefaultWorkspace(): StudioWorkspace {
  const maps = [makeStarterDungeon(), makePainterlyRegion()];
  return {
    version: 1,
    system: DEFAULT_SYSTEM,
    maps,
    activeMapId: maps[0].id,
    characters: DEFAULT_CHARACTERS,
    activeCharacterId: DEFAULT_CHARACTERS[0].id,
    bestiary: DEFAULT_BESTIARY,
    encounter: {
      partySize: 4,
      partyTier: 2,
      slots: [
        { entryId: 'b_contour_hound', qty: 2 },
        { entryId: 'b_wash_wisp', qty: 1 },
      ],
    },
    rulebooks: [
      {
        id: 'doc_quickstart',
        title: 'Wet Paint Field Primer',
        subtitle: 'Quick rules, pigment affinities & stat block format',
        theme: 'archival',
        twoColumn: true,
        updatedAt: '2026-12-28',
        markdown: `# Wet Paint Field Primer

Everything drawn in the studio stays wet until someone pays the cost to seal it. This primer collects the core check procedure, pigment affinities, and example rulebook blocks for printing as a table zine.

## Core Resolution

Whenever the outcome is risky or contested, roll **2d6 + Stat**. On a **10+** you land the stroke cleanly. On a **7–9** you succeed with a smudge, cost, or complication. On a **6 or lower** the paint runs and the Referee introduces a turn.

:::note
### Spending Wet Ink
Before rolling—or after seeing a 7–9—you may spend **1 Wet Ink** to add +1 to the result or leave a persistent mark in the fiction.
:::

## Pigment Affinities

| Pigment | Domain | Table Cue |
| :--- | :--- | :--- |
| Ultramarine | Depth & Wards | Calm glass, preserved memory |
| Cadmium | Heat & Haste | Ruptured seams, bright urgency |
| Ochre | Weight & Stone | Civic craft, load-bearing walls |
| Viridian | Growth & Ruin | Moss creep, slow reclamation |
| Bone Black | Outline & Shadow | Sharp silhouettes, silence |

:::technique
### Flood Wash
*Ultramarine · Cost: 2 Wet Ink · Range: Near*
You spill a translucent pool across one room or corridor. Enemies crossing it move slowly and take **-1** on contour strikes until the wash dries.
:::

:::statblock
### Ochre Sentinel
*Brute · Threat 4 · Guild of Cold Press*
**HP** 24  |  **Armor** 3  |  **Move** Near
**Palette Ram.** 1d8+2 blunt damage; knocks target back one square on a 6+.
**Fired Glaze.** Resists slicing strokes; brittle against hammer blows.
:::

:::item
### Drafting Compass of Sable
*Artifact · Uncommon · Cold-Press Reliquary*
Once per scene, trace a perfect circle on any flat surface. While you stay inside, attacks aimed at you from outside roll with disadvantage.
:::`,
      },
      {
        id: 'doc_zine_hooks',
        title: 'Studio Adventure Seeds',
        subtitle: 'Six one-shot premises for the Cobalt Atrium',
        theme: 'zine',
        twoColumn: false,
        updatedAt: '2026-12-28',
        markdown: `# Studio Adventure Seeds

Drop any of these hooks into a fresh evening one-shot using [[The Cobalt Atrium]] map and the Encounter Balancer.

1. **The Unfinished Margin** — A city district vanished into wet titanium white overnight. Recover the cartographer's plumb line before noon.
2. **Wet Floor Alarm** — Thieves broke into the [[Guild of Cold Press]], leaving vivid cadmium bootprints across every staircase.
3. **The Drybrush Strike** — The watchmen refuse to light the kiln lanterns until someone pays three vials of aged bone black.
4. **Reflected Choir** — Voices echo from the central well in the atrium, predicting the exact dice totals of whoever peers in.`,
      },
    ],
    activeRulebookId: 'doc_quickstart',
    wikiNotes: [
      {
        id: 'note_atrium',
        title: 'The Cobalt Atrium',
        category: 'Location',
        tags: ['dungeon', 'ultramarine', 'starter'],
        updatedAt: '2026-12-28',
        content: `A sunken gallery beneath [[Sable Crossing]] where the [[Ultramarine Choir]] keeps its oldest wet-pigment wells.

Connected rooms:
- Drafting Entry (west arch)
- Ochre Kiln (south heat chamber)
- Master Vault (east locked wing)

Rumors say the [[Lacquer Sovereign]] sleeps beneath the central cistern, guarded by roving [[Contour Hound]] packs.`,
      },
      {
        id: 'note_crossing',
        title: 'Sable Crossing',
        category: 'Location',
        tags: ['hub', 'town'],
        updatedAt: '2026-12-28',
        content: `The main studio-town of the Cold-Press Archipelago. Narrow stone bridges link the [[Guild of Cold Press]] drying lofts to the markets of the [[Cadmium Freeholders]].

Start most one-shots at the Bridgehead Press, where [[Maren Quill]] keeps spare survey maps.`,
      },
      {
        id: 'note_guild',
        title: 'Guild of Cold Press',
        category: 'Faction',
        tags: ['faction', 'paper', 'craft'],
        updatedAt: '2026-12-28',
        content: `Keepers of heavy cotton paper, archival ledgers, and architectural ink. They employ [[Maren Quill]] to survey unstable rooms beneath [[The Cobalt Atrium]].

Rivals: [[Blank Margin Society]].`,
      },
      {
        id: 'note_choir',
        title: 'Ultramarine Choir',
        category: 'Faction',
        tags: ['faction', 'ultramarine'],
        updatedAt: '2026-12-28',
        content: `A monastic order obsessed with wet preservation. They believe dry paint is death. Their relic leader is the [[Lacquer Sovereign]].`,
      },
      {
        id: 'note_blank',
        title: 'Blank Margin Society',
        category: 'Faction',
        tags: ['faction', 'titanium'],
        updatedAt: '2026-12-28',
        content: `Radical minimalists who trade in solvent bolts and titanium whitewash, seeking to erase overcrowded districts around [[Sable Crossing]].`,
      },
      {
        id: 'note_freeholders',
        title: 'Cadmium Freeholders',
        category: 'Faction',
        tags: ['faction', 'cadmium'],
        updatedAt: '2026-12-28',
        content: `Hot-tempered kiln artisans operating the docks of [[Sable Crossing]]. Their brightest pigments power emergency flares and foundry seals.`,
      },
      {
        id: 'note_maren',
        title: 'Maren Quill',
        category: 'Character',
        tags: ['pc', 'linewright'],
        updatedAt: '2026-12-28',
        content: `Field surveyor for the [[Guild of Cold Press]]. Carries a folding chart of [[The Cobalt Atrium]] that subtly updates whenever ink spills nearby.`,
      },
      {
        id: 'note_sovereign',
        title: 'Lacquer Sovereign',
        category: 'Artifact',
        tags: ['boss', 'ultramarine'],
        updatedAt: '2026-12-28',
        content: `An ancient varnished effigy worshipped by the [[Ultramarine Choir]]. Awakens if the central cistern of [[The Cobalt Atrium]] runs dry.`,
      },
      {
        id: 'note_hound',
        title: 'Contour Hound',
        category: 'Rule',
        tags: ['enemy', 'bone-black'],
        updatedAt: '2026-12-28',
        content: `Two-dimensional silhouette beasts peeled from careless sketches. Patrols [[The Cobalt Atrium]] in pairs.`,
      },
    ],
    activeWikiNoteId: 'note_atrium',
    timeline: [
      {
        id: 'tl_1',
        era: 'First Wash',
        dateLabel: 'Year 0',
        title: 'The Archival Spill',
        summary: 'The six prime pigments flooded the basin, carving the islands of the archipelago.',
        linkedNoteTitle: 'Sable Crossing',
      },
      {
        id: 'tl_2',
        era: 'Guild Age',
        dateLabel: 'Year 114',
        title: 'Atrium Sealed in Cobalt',
        summary: 'The Ultramarine Choir flooded the lower kiln halls to keep the Lacquer Sovereign damp.',
        linkedNoteTitle: 'The Cobalt Atrium',
      },
      {
        id: 'tl_3',
        era: 'Current Campaign',
        dateLabel: 'Session 01',
        title: 'The Folding Map Arrives',
        summary: 'Maren Quill brings a newly dried stairwell diagram to the Bridgehead Press.',
        linkedNoteTitle: 'Maren Quill',
      },
      {
        id: 'tl_4',
        era: 'Current Campaign',
        dateLabel: 'Session 02',
        title: 'Footprints on the East Arch',
        summary: 'Cadmium splashes mark a fresh breach leading toward the Master Vault.',
        linkedNoteTitle: 'Guild of Cold Press',
      },
    ],
    mini: {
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
    },
    pixel: {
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
    },
    savedNames: ['Maren Quill', 'Sable Tallow', 'The Cobalt Atrium', 'Varnish Gate'],
    diceScript: `output 2d6 + 2 named "Wet Paint Check"
output 2d6 + 3 named "With Wet Ink"
output 3d6kh2 + 2 named "Advantage Check"`,
    diceHistory: [
      { id: 'dh_1', expr: '2d6+2', total: 10, detail: '[5, 3] + 2', at: '12:04' },
      { id: 'dh_2', expr: '1d8+2', total: 7, detail: '[5] + 2', at: '12:05' },
    ],
  };
}
