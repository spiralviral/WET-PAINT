# Phase 2 — Visual Direction & Scene Proofs

**Owner:** GPT — visual production  
**Base:** Phase 0 frozen baseline `eef4a90e51e0dd2ba20d3a19b4bd5c8741eedc10`  
**Working branch:** `work/gpt-visual-audio`  
**Canonical narrative:** Story Bible 3.3 and `docs/WORLD_CANON.md`

## Purpose

Phase 2 establishes the visual language with three scene-specific proofs before scaling to the remaining scene artwork. The current three files are **authored vector composition proofs**, not final visual acceptance. They establish spatial staging and canonical scene elements while a better offline illustration pipeline is evaluated. They remain editable, resolution-independent, local/offline and deterministic.

## Cost and production decision

A separate generated image for every scene has low repeated coding effort, but it consumes image-generation capacity and provides limited editability. Hand-coding every scene independently repeats code and tends to produce diagrammatic results.

The selected approach is a shared vector-production method:
- Common scene dimensions, palette, line language, texture patterns and framing.
- Individually art-directed scene compositions and perspective.
- SVG patterns for engraving, stipple, crosshatch, paper and surface wear.
- Local files only; no remote images, fonts, textures or APIs.
- The base palette is grayscale. Red is withheld unless the narrative specifically justifies it.

The first three assets establish the composition standard. Later work can extract repeated surface techniques into focused reusable SVG symbols or React modules. Do not create one generic layout and merely change the scene objects.

## Production pipeline decision — hybrid source art plus offline dithering

The long-term production default is **not** 23 individually hand-coded SVGs and not 23 unrelated generated images. Use a hybrid pipeline:

1. **Scene source:** construct location geometry from reusable modular assets in Blender (culvert sections, pipes, gates, shelves, record tables, stone courses, stair flights, railings, bell assemblies and windows). Use authored vector compositions where 3D adds no value. Source geometry must be scene-specific; do not reuse a generic room and swap labels.
2. **Material and lighting pass:** use a deliberately limited grayscale material set, strong silhouettes, motivated light, and separate material roughness/texture. Keep narrative red as a separate authored accent layer, not a general light source.
3. **High-resolution render:** render a lossless PNG at 2× delivery resolution (3840 × 2160 for a 1920 × 1080 panel). Use deterministic camera, lighting and scene settings. Blender supports headless rendering from a saved `.blend` file, so the same scene can be rebuilt without a GUI.
4. **Pre-dither sizing:** resize/downscale to the exact final pixel dimensions **before** dithering. Never resize a dithered final down, because that softens the pattern and can cause moiré.
5. **Batch dither:** produce a comparison set using Atkinson, Floyd–Steinberg and ordered Bayer. Choose per image/material; do not impose one algorithm if it damages water, paper, masonry or faces. A restrained gray intermediate may remain only where the visual direction approves it; the base identity stays black/white with narrative red handled separately.
6. **Final export:** lossless PNG, checked at 100% and at actual in-game size. Preserve alpha where the asset needs transparency. Generate contact sheets and record source scene, render settings, dither method, strength, palette and output dimensions in a manifest.

### Tool evaluation

- **Blender:** preferred candidate for reusable architectural source scenes and reproducible camera/render setup. Its official manual documents background rendering with `blender -b file.blend -f <frame>`; it does not need to run in the shipped game.
- **didder:** preferred first CLI candidate for batch experiments. It supports Bayer and clustered-dot ordered dithering, Atkinson and several error-diffusion methods, custom palettes, grayscale conversion, pre-dither downscaling, lossless PNG output and alpha preservation. It is GPL-3.0, so use it as a separate local authoring tool for now; do not bundle its executable into the shipped game or add it as an application/runtime dependency without a licensing review.
- **makew0rld/dither library:** MPL-2.0 and suitable for a future native pipeline only if we have a clear reason to integrate it directly. It is not required for Phase 2.
- **sprite_ditherer:** useful as a reference for the render → dither → pack workflow, but it is a narrow hand-pose/Playdate pipeline, not a reusable WET-PAINT scene renderer.
- **hitherdither:** a viable Pillow experiment, but it adds a Python environment requirement; do not add it to the app stack merely to avoid a CLI.

Example local experiment (not a project dependency):

```bash
didder -i source-3840x2160.png -o test-atkinson.png \
  --palette "black white" --grayscale --width 1920 --height 1080 \
  edm --serpentine Atkinson

didder -i source-3840x2160.png -o test-bayer.png \
  --palette "black white" --grayscale --width 1920 --height 1080 \
  bayer 4x4

didder -i source-3840x2160.png -o test-fs.png \
  --palette "black white" --grayscale --width 1920 --height 1080 \
  edm --serpentine FloydSteinberg
```

The source render is 3840 × 2160; `--width 1920 --height 1080` resizes it to the exact final dimensions before dithering. Do not resize the dithered output afterwards. Do not downscale the dithered output afterwards. Test dither strength and brightness/contrast per source rather than applying the same aggressive settings to all three scenes.

### Token and production economics

Coding three scene-specific compositions is still substantial authoring work; a long SVG also consumes text tokens. It is not inherently cheaper in tokens than asking an image model for a single image. The advantage is amortisation: one reusable geometry/material/render/dither pipeline can serve many scenes and revisions, while each final image stays local, reproducible and editable. AI image generation spends image-generation capacity per output; the pipeline instead spends effort on reusable tools and scene source assets. We should compare actual result quality and revision time after one rendered 3D proof before committing all 23 panels to this method.

## Shared visual direction

- **Format:** landscape 16:9 scene artwork, designed for the existing story panel and checked at real desktop/mobile viewport sizes.
- **Value structure:** near-black structural shadows, hard white highlights and controlled gray mid-tones; retain readable focal areas at normal display size.
- **Ink:** cut lines, etched hatching, stipple, halftone and irregular surface marks; texture follows material and perspective.
- **Depth:** distinct foreground, middle ground and background, deliberate vanishing points, atmospheric perspective and camera hierarchy.
- **Lighting:** motivated architectural light, not general neon or decorative glow.
- **Composition:** environmental storytelling first. The location should be recognizable before the viewer inspects smaller details.
- **Character drawing:** consistent anatomy, silhouette, scale, pose, expression and recognisable portrait identity; no generic interchangeable faces.
- **Typography:** establish a consistent hierarchy for titles, narration, dialogue, captions and evidence labels. Lettering must remain legible and must not be baked into the scene artwork unless explicitly required.
- **Panel layouts:** define full-bleed scene, character/portrait, paired clue-inset, map/combat and dialogue-panel relationships.
- **Colour states:** check normal black/white/red and the appropriate special colour-bleed states. Additional night colours remain restricted to their established narrative meaning.
- **Narrative restraint:** no invented characters, faction insignia, signage, events or evidence.


## Optional tools and references

These are aids to composition, research and manual review. They are not WET-PAINT runtime dependencies.

| Tool | Intended use in Phase 2 | Boundary |
|---|---|---|
| [Inkarnate](https://inkarnate.com/) | Optional city, interior and location blockouts to test spatial logic before final illustration. | Online-only. Free tier is personal-use; commercial map use requires its Studio licence. Do not extract its individual art assets. |
| [Dungeon Mapper](https://www.dungeonmapper.io/) | Study encounter-grid layout, fog-of-war reveals, tiled map composition and monochrome exports. | Use as layout reference, not as cinematic scene art or an imported map dependency. |
| [Auto Roll Tables](https://autorolltables.github.io/) | Study nested tables and map generators for brainstorming environmental details and variation prompts. | Do not copy community table text. Game content stays authored, canon-safe and seeded by the game-owned RNG. |
| [DocGoblin](https://www.docgoblin.com/) | Search a local PDF/EPUB reference library offline for art direction, game design and sound-design research. | Research only; no automatic book-content import. |
| [Hero's Diary](https://heros-diary.com/) | Reference compact status-sheet and dated-journal information hierarchy. | D&D 5e product; do not replace WET-PAINT's ledger/state model or copy UI assets. |
| [Instant Armory](https://trapstreetstudios.com/InstantArmory/) | Reference small equipment-card layout and object presentation. | Recreate with original WET-PAINT art and components; do not reuse its art/templates. |

**Commercial and offline constraints:** Inkarnate is online-only. Its official terms state that commercial use of maps made with its assets is included in the Studio plan, and that commercial rights cover the original map rather than extracting individual Inkarnate assets. Treat any Inkarnate export as a temporary reference unless the correct licence is active and recorded. Dungeon Mapper and other map tools are optional external aids; the shipped game must remain self-contained and offline.

## Proof assets

| Asset | Story node | Composition requirement |
|---|---|---|
| `saltline-underdrains.svg` | `ch2_grid_chase` | Flooded industrial culvert, sluice gate, pipes, visible high rescue stair and three residents moving toward it. No invented guards or combatants. |
| `nacre-sluice-archive.svg` | `ch4_sluice_archive` | Flooded municipal records hall, converging shelves, knee-high water and one recovered gate order as the focal evidence object. |
| `koru-bell-tower.svg` | `ch5_final_fights` | Tall bell chamber, dominant bell, rope, ascending stairs, landings, railings and city visible through the openings. |

## Integration

The existing `SceneArt` prop contract is unchanged. These three existing `ArtId` values are mapped to local SVG files through `LocationSceneArt`. Story-node IDs, game state, save data, night-bleed IDs and gameplay RNG are unchanged. The old SVG component files remain in the repository as historical source until the visual review decides whether to remove them.

## Acceptance checklist

- [x] Three separate 16:9 vector composition proofs created.
- [x] All current proof assets are local and deterministic.
- [x] Existing `ArtId` and `SceneArt` contracts preserved.
- [x] Offline 3D-to-dither pipeline researched; no runtime dependency added.
- [ ] Browser preview at actual story-panel aspect ratio reviewed on desktop and mobile.
- [ ] Each proof checked in normal black/white/red and relevant special colour-bleed states.
- [ ] One reusable 3D scene kit and one full render → dither proof benchmarked against the vector proofs.
- [ ] Dither algorithm and strength selected using a three-method contact sheet.
- [ ] Typography, character/portrait treatment, clue-panel relationship and panel layouts documented in the visual style bible.
- [ ] Visual review accepts composition, surface quality, readability and canon fidelity.
- [ ] No scene-wide expansion until the proofs are accepted.

**Status:** vector composition draft implemented; hybrid render/dither pipeline selected for a benchmark; Phase 2 visual acceptance remains open.
