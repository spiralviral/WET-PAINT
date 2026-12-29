# Wet Paint Studio — Roadmap and Verification

## Source authority

- Repository: spiralviral/WET-PAINT
- Checked-out source branch: integration/studio-monorepo
- Source commit: 7267e899d707afa61df59e350e54ae0bffab864d
- Source commit date: 2026-12-29T07:32:33+05:30
- Game version: 2
- Source manifest SHA-256: a3ee21aa22064b1dd9554edd78b5209fdf99d2df4ffc4baaa4ca22c001c2d46f
- Canon and read-only Story Bible / World Canon are generated from the checked-out WET-PAINT tree.
- Studio edits generated snapshots only. The source game tree is never changed by Studio or the sync generator.

The commit SHA is generated from Git at sync time; there is no manually maintained remote commit pin. Local source manifests and bundles are snapshots for one app build. A later game-source change reruns sync and creates a new snapshot plus a detailed diff report.

## Tool status

| Tool | Current WET-PAINT adaptation | Verified output / remaining limit |
| --- | --- | --- |
| Canon Browser and Character tools | Generated from current protagonist, cast, rules and canon source; character JSON remains Studio authoring data. | Local structured data and provenance. Character drafts are not silently written to game source. |
| Map Studio | WET-PAINT 8×8 encounter editor is the default; generic map editor is retained separately. | Exports current coverTiles, exitTiles and enemy GridUnitDef data plus explicit studioExtensions for cells, terrain, obstacles, objectives and interactables. Current game runtime only consumes the first contract fields. |
| Scene Art Studio | Manifest-selected layered vector source documents and candidate SVG/PNG package export. | Editable source stays separate from exports; human art approval and explicit promotion remain required. |
| Pixel Card Studio | Portrait/card PNG with candidate asset metadata. | PNG output only; never auto-approved runtime art. |
| Miniature Studio | Three.js local preview with PNG snapshot metadata. | PNG snapshot only. No GLB or GLTF export is implemented or claimed. |
| Game Pack Hub | Structured Game Pack and reviewed ChangeSet exchange, source manifest/report export and stale-source guard. | Applying operations changes the Studio workspace only; manual source-control review is still required for game changes. |
| Revision History & Backups | IndexedDB/localStorage, export/import, pre-restore safety snapshot and source-manifest provenance. | Backups from stale source manifests are retained for reference but rejected for restore. |

## Production boundaries

- No Gemini, Google AI Studio, paid model API, API key, OAuth or cloud backend is required.
- Studio dependencies remain isolated under this package and do not enter the game runtime.
- Exported graphics/maps/character JSON are candidates or authoring artefacts, not automatically accepted game assets.
- Original Gemini illustrations remain immutable references. Rejected Koru vector art and rejected dither, stipple, engraving and threshold experiments remain outside runtime assets.
- Terrain, objectives and interactables are preserved in map extension data. Enabling them in the game requires a separately reviewed runtime implementation; Studio will not claim they already work in-game.

## Remaining work

- Game runtime support for richer encounter map cells, terrain, objectives and interactables (the editor export preserves them; current game contract does not consume them).
- Human visual review and explicit approval of Scene Art and any other generated artwork before production manifest promotion.
- GLB/GLTF miniature mesh export is not implemented; current miniature output is a PNG snapshot.
- Interactive browser acceptance remains a separate gate from automated test/build results.
