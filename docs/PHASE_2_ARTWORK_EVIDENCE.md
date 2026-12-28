# Phase 2 — Location artwork implementation evidence

**Implementation commit:** `005c3c878ac47d86fa59c4c1f869d620f50daf17`  
**Status:** Code and scene mapping committed; visual acceptance remains open.

## Scene mapping

| Canonical location | Art ID | Story node | Distinct visual information |
| --- | --- | --- | --- |
| Mistral Orchard | `mistral_orchard` | `ch2_orchard_mushrooms` | Flooded tree rows, old high-water marks, industrial silhouettes and the drain route. |
| Saltline Underdrains | `saltline_underdrains` | `ch2_grid_chase` | Culvert perspective, sluice grate, rising waterline, rescue stairs and three resident silhouettes. |
| Nacre Civic Health Clinic | `nacre_clinic` | `ch3_clinic` | Examination area, chart, water glass and a separated private consultation corner. |
| Serein Cinema | `serein_cinema` | `ch3_party_mdma` | Dead screen, seat rows, speakers, overheated bulbs and gathering silhouettes. |
| Nacre Sluice Archive | `nacre_sluice_archive` | `ch4_sluice_archive` | Flooded filing aisles, submerged shelving and the signed gate-order focal point. |
| Koru Bell Tower | `koru_bell_tower` | `ch5_final_fights` | Vertical stair/landing composition, bell, rope, tower openings and city view. |

## Static implementation checks

- Six distinct art IDs were added; existing art IDs were retained.
- Six separate SVG component modules were added under `src/components/sceneArt/`.
- Story mappings were changed only for the six corresponding location nodes.
- Existing scene renderer was preserved as `LegacySceneArt.tsx`; `SceneArt.tsx` is now a small dispatcher.
- `src/types/game.ts` remains below the 500-line project limit.
- All six artwork modules and the shared location-art renderer are below 100 lines.
- Artwork is authored SVG; no runtime image generation or procedural rearrangement is introduced.
- The Chapter 1 art IDs and their SVG compositions are unchanged.

## Visual acceptance still required

The GitHub editing connection does not provide the local Vite/browser runtime. Therefore no browser screenshots, build, lint or visual playtest are claimed here.

Before Phase 2 can be marked complete, verify:
1. Desktop and narrow viewport composition for all six scenes.
2. Normal and night-bleed rendering at low, medium and maximum supported intensity.
3. Native-size readability of the rescue stairs, three residents, signed gate order and tower route.
4. No SVG clipping, unwanted crop, missing dither layer or console/type errors.
5. Chapter 1 scenes remain visually identical to the pre-Phase-2 baseline.

Capture a six-panel comparison sheet and attach the desktop/mobile screenshots when these checks are run in the local app.
