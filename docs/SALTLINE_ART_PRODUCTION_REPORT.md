# Saltline Underdrains — Art Production Report

**Status: NOT ACCEPTED — technical authoring groundwork only.** No scene illustration, SVG, PNG or screenshot was generated because image creation was explicitly excluded from this task.

## Production target and source of truth

- Target scene: `saltline-underdrains` · Story ArtId: `saltline_underdrains` · Chapter 2.
- Encounter: `ch2_drain_rescue` · story node: `ch2_grid_chase` · location time: 11:40 PM.
- Source repository: `spiralviral/WET-PAINT`.
- Source branch: `integration/studio-monorepo` · source commit: `04b0d8533180ffcd4af4b242f7ff3473050b5e21`.
- Source manifest: `public/canon/source-hashes.json` · SHA-256: `f8366c6b84bae8208bc3f7997b13e390553353138376620765073e7d62727eac`.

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

- Package generation validated all 64 cell records, uniqueness, actor and objective bounds, canonical IDs and source provenance before writing the package.
- Studio unit tests, TypeScript check, production build, browser smoke and game engine tests/build must be recorded by CI after package creation; see the CI verification section appended to this report.
- No SVG, PNG or screenshot exists in the package. Therefore illustration readability, actual image display sizing, crisp raster exports, scene renderer mapping, running-game visual fit and visual approval have not been performed.
- The map document is an authoring mirror; the game renderer still reads the engine-owned state. Terrain, objectives and interactables in Studio metadata do not become new runtime mechanics.
- This vertical slice has **not passed the end-to-end production-art gate**. Do not create dozens of further scene assets or mark the target produced until the illustration exists, passes the rubric and is explicitly reviewed.

Package manifest SHA-256: `82eb618ad64f2c3b9a5313659a12432b12a3d47dc0bce619e3b7f5e09a4f97ff`.

\n## Automated verification results\n\n| Check | Result |\n| --- | --- |\n| Studio tests | success |\n| Studio TypeScript | success |\n| Studio production build | success |\n| Studio desktop/mobile browser smoke (no screenshots) | success |\n| Game engine regression tests | success |\n| Game TypeScript | success |\n| Game production build | success |\n\nThese automated checks do not substitute for the absent scene illustration or visual-quality review. The target remains unproduced and not accepted.\n