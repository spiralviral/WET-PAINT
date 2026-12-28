# Phase 2 — Visual Direction & Scene Proofs

**Owner:** GPT — visual production  
**Base:** Phase 0 frozen baseline `eef4a90e51e0dd2ba20d3a19b4bd5c8741eedc10`  
**Working branch:** `work/gpt-visual-audio`  
**Canonical narrative:** Story Bible 3.3 and `docs/WORLD_CANON.md`

## Purpose

Phase 2 establishes the visual language with three scene-specific proofs before scaling to the remaining scene artwork. These assets use authored SVG rather than generated raster illustrations. They are vector artwork: editable, resolution-independent, local/offline, and deterministic.

## Cost and production decision

A separate generated image for every scene has low repeated coding effort, but it consumes image-generation capacity and provides limited editability. Hand-coding every scene independently repeats code and tends to produce diagrammatic results.

The selected approach is a shared vector-production method:
- Common scene dimensions, palette, line language, texture patterns and framing.
- Individually art-directed scene compositions and perspective.
- SVG patterns for engraving, stipple, crosshatch, paper and surface wear.
- Local files only; no remote images, fonts, textures or APIs.
- The base palette is grayscale. Red is withheld unless the narrative specifically justifies it.

The first three assets establish the composition standard. Later work can extract repeated surface techniques into focused reusable SVG symbols or React modules. Do not create one generic layout and merely change the scene objects.

## Shared visual direction

- **Format:** 16:9 vector illustration, designed to remain legible in the game's existing scene panel.
- **Value structure:** near-black structural shadows, hard white highlights, controlled gray mid-tones.
- **Ink:** cut lines, etched hatching, stipple and irregular surface marks; texture follows material and perspective.
- **Depth:** distinct foreground, middle ground and background, with a deliberate vanishing point.
- **Lighting:** motivated architectural light, not general neon or decorative glow.
- **Composition:** environmental storytelling first. The location should be recognizable before the viewer inspects the smaller details.
- **Narrative restraint:** no invented characters, faction insignia, signage, events or evidence.

## Proof assets

| Asset | Story node | Composition requirement |
|---|---|---|
| `saltline-underdrains.svg` | `ch2_grid_chase` | Flooded industrial culvert, sluice gate, pipes, visible high rescue stair and three residents moving toward it. No invented guards or combatants. |
| `nacre-sluice-archive.svg` | `ch4_sluice_archive` | Flooded municipal records hall, converging shelves, knee-high water and one recovered gate order as the focal evidence object. |
| `koru-bell-tower.svg` | `ch5_final_fights` | Tall bell chamber, dominant bell, rope, ascending stairs, landings, railings and city visible through the openings. |

## Integration

The existing `SceneArt` prop contract is unchanged. These three existing `ArtId` values are mapped to local SVG files through `LocationSceneArt`. Story-node IDs, game state, save data, night-bleed IDs and gameplay RNG are unchanged. The old SVG component files remain in the repository as historical source until the visual review decides whether to remove them.

## Acceptance checklist

- [x] Three separate 16:9 SVG proofs created.
- [x] All assets are local and deterministic.
- [x] Scene-specific focal hierarchy and architecture.
- [x] Existing `ArtId` and `SceneArt` contracts preserved.
- [ ] Browser preview at the actual story-panel aspect ratio reviewed.
- [ ] Visual review accepts composition, surface quality and canon fidelity.
- [ ] No scene-wide expansion until the proofs are accepted.

**Status:** implementation draft complete; Phase 2 visual acceptance remains open pending rendered review.
