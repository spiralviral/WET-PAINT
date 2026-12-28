# Canon rebase: Milo Okafor / Veyra Quay

**Active canon changed:** December 29, 2026  
**Source snapshot:** `work/gpt-visual-audio` at `b2f477eb6f701b0c07a93ecc7a30ee55c3e33ef3`  
**Destination base:** `main` at `83ce30c3fea9b4a005bf93db98c66c4bb53df861`

## Authority

The active protagonist is **Milo Okafor**. The setting is **Veyra Quay** under the Meridian Compact and Global Civic Registry. The opening address is **19 Orison Quay**. The active character/canon bible is Story Bible Version 3.3 at `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md`, supported by `docs/WORLD_CANON.md`.

The former Milo D’Souza / Kajal Bunder / 19 Tank Bunder version is no longer active canon. It is retained only at `public/assets/aistudio/historical/Wet_Paint_story_bible_v3-milo-dsouza-kajal-bunder.md` for provenance. It must not be treated as current source by game content, Scene Art Studio, exports, or future proposals.

## Implementation

The narrative and gameplay source modules were selectively transferred from the recorded source commit. The whole divergent branch was not merged. Its unrelated artwork, rejected vector treatments, dither/stipple/engraving experiments, generated image proofs, and art promotion changes were not imported by this canon commit.

The runtime art manifest keeps `assets: []`: no scene illustration is approved or automatically promoted. It now separately records six `sceneTargets` for Scene Art Studio. A scene target is a production brief, not an approved runtime asset.

## Save and RNG compatibility

Game version remains 2. Save IDs are not deliberately renamed. The transferred runtime modules include deterministic seeded variation helpers and the source branch’s save migration logic; no old save is deleted by this commit. Existing local saves require verification against the migrated runtime before release.
