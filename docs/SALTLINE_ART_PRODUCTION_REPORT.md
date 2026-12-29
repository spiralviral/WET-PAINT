# Saltline Underdrains — Art Production Report

**Status: NOT ACCEPTED — technical authoring groundwork only.** No scene illustration, SVG, PNG or screenshot was generated because image creation was explicitly excluded from this task.

## Production target and source of truth

- Target scene: `saltline-underdrains` · Story ArtId: `saltline_underdrains` · Chapter 2.
- Encounter: `ch2_drain_rescue` · story node: `ch2_grid_chase` · location time: 11:40 PM.
- Source repository: `spiralviral/WET-PAINT`.
- Source branch: `integration/studio-monorepo` · source commit: `2940a7a3e70684eb5df1ef3ba51d41b935949e1c`.
- Source manifest: `public/canon/source-hashes.json` · SHA-256: `817d627b2778420187e9fa018f671ec672446c20e9ab634372912292904d3c62`.

The game source remains authoritative. The written environmental reference is based on the active Story Bible 3.3, `docs/WORLD_CANON.md`, the Chapter 2 StoryNode, the rescue engine and its tactics module. The canonical target in `public/assets/art/manifest.json` remains `unproduced`; its `assets` array remains empty.

## Source documents and final package files

- Game story node: `src/data/chapter2Nodes.ts#ch2_grid_chase`.
- Rescue state and rules: `src/game/drainRescueEngine.ts` and `src/game/drainRescueTactics.ts`.
- Shared authoritative coordinates: `src/game/drainRescueLayout.ts`.
- Existing game board renderer: `src/components/DrainRescueView.tsx`.
- Canonical target manifest: `public/assets/art/manifest.json#saltline-underdrains`.
- Narrative and setting sources: `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md` and `docs/WORLD_CANON.md`.
- Candidate package: `public/assets/art/candidates/saltline-underdrains/`.

The candidate package contains an editable `ch2_drain_rescue.wetmap.json`, a separate authoring mirror export `ch2_drain_rescue.game-map.json`, candidate metadata sidecars, `ENVIRONMENT_REFERENCE.md`, `VISUAL_QUALITY_RUBRIC.md`, a README and `production-manifest.json`. The Scene Art source `Saltline_Underdrains.sceneart.json` is a valid 1600×900, four-layer, zero-element scaffold that can be reopened; it is not a finished scene illustration.

The production manifest records target IDs, dimensions, formats, palettes, source references, file byte lengths and SHA-256 hashes. Its own detached checksum is `production-manifest.sha256`; the manifest excludes its own hash entry to avoid a circular digest.

## Actual 8×8 rescue layout

Coordinates in JSON are zero-based (x, y).

| Entity / feature | Source ID | Coordinate |
| --- | --- | ---: |
| Milo | `milo` | (3, 7) |
| Trapped resident slots | `left`, `middle`, `right` | (2, 3), (3, 3), (4, 3) |
| Lantern bearer | `lantern` | (0, 1) · 4 HP |
| Stair blocker | `blocker` | (6, 2) · 4 HP |
| Sluice cutter | `cutter` | (7, 3) · 3 HP |
| Rusted sluice release bar | runtime constant | (3, 4) |
| Dry mill plank | runtime constant | (3, 5) |
| Main north exits | runtime constants | (6, 0), (7, 0) |
| Latch west back exits | runtime constants | (0, 0), (0, 1) |

Milo can move up to three Manhattan tiles. One move and one action are available each round. The tide advances one row every two turns. Each lost resident costs two Witnesses. Bracing the plank delays the next surge by one turn; Latch opens the west back grate only when active in the party. These values are sourced from the live game layout and rescue engine, not invented or authored in the Studio.

## Integration boundary

- The game now reads opening coordinates and board geometry from `src/game/drainRescueLayout.ts`; `drainRescueTactics.ts` re-exports its geometry constants and `drainRescueEngine.ts` consumes the shared opening/rule constants.
- The Studio map is generated from the same `DRAIN_RESCUE_LAYOUT` reference. Its map contract labels the package as a parity-checked authoring mirror and deliberately does not cast dedicated pursuers into generic `GridUnitDef` enemies.
- The existing `DrainRescueView` remains the live runtime board renderer. No image has been wired into `SceneArt`, no ArtId mapping has been changed, and the root art manifest has not been promoted.
- No story choices, encounter turn order, RNG stream, save IDs, save shape or migration logic is intentionally changed by this layout extraction.

## Provenance and rejected material

- Original Gemini illustrations were not opened, copied, altered or bundled. The tracked game-source tree contains no original Gemini WET-PAINT illustration file; the only tracked image files found are generic Studio interface textures, not game-art references.
- The Koru vector experiment and rejected dither, stipple, engraving and threshold treatments are explicitly excluded.
- Editable source, generated candidates and accepted runtime outputs are separate classes in the manifest. Accepted runtime output is an empty list.

## Visual quality rubric

Composition, readability, palette consistency, environmental coherence and in-game fit are all marked **NOT SCORED** because no illustration was created. The written rubric requires at least 4/5 in every category, exact target/ArtId verification, crisp rendering at actual display sizes, no distortion and desktop/mobile review before promotion.

## Verification and remaining limitations

- Package generation validates all 64 cell records, uniqueness, actor/objective bounds, canonical IDs and current source provenance before writing the candidate files.
- Studio candidate-map, package-manifest/hash, provenance and Scene Art parser tests passed in [Studio integration run #52432751721](https://github.com/spiralviral/WET-PAINT/actions/runs/52432751721). The Studio 71-source check, TypeScript check and production build passed.
- Chromium desktop/mobile smoke in that run found all 64 map cells at 1440×1000 and 390×844, no horizontal overflow, no console errors and successfully reopened the empty Scene Art source at target `saltline-underdrains`. The smoke created zero images and zero screenshots.
- The game regression suite passed 93/93 tests and the game TypeScript/build passed in [game run #52432612633](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612633).
- The separate VTracer workflow [#52432612609](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612609) confirmed deterministic conversion and source-image immutability. Its generated trace was rejected for visual quality; no conversion output was promoted.
- No Saltline SVG, PNG or screenshot exists in the candidate package because image creation was explicitly excluded. Consequently image readability, crisp export quality, actual image display fit, scene-renderer mapping and human visual approval have not been performed.
- The map document is an authoring parity mirror; the game renderer continues to use the engine-owned rescue state. Terrain, objectives and interactables in Studio extension data do not become new game mechanics.
- This vertical slice has **not passed the end-to-end production-art gate**. Do not mark the scene produced or expand into further scene assets until its illustration exists, passes the visual rubric and is explicitly approved.

## Automated verification results

| Check | Result |
| --- | --- |
| Saltline map tests | 6/6 passed |
| Candidate package/hash tests | 6/6 passed |
| Backup provenance tests | 2/2 passed |
| Canon sync tests | 3/3 passed |
| Game regression tests | 93/93 passed |
| Studio TypeScript / build | passed |
| Game TypeScript / build | passed |
| Desktop/mobile browser smoke and Scene Art source import | passed |
| VTracer representative conversion | technically reproducible; visually rejected |
