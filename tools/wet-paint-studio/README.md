# Wet Paint Studio

Wet Paint Studio is a standalone, local-first canon inspection, validation and manual Game Pack exchange workbench for spiralviral/WET-PAINT, with separate local authoring previews.

## Source and canon pin

- Source repository: spiralviral/WET-PAINT (read-only)
- Source branch: work/okafor-scene-art-studio-v2
- Source commit: f753b066f6d502480db6d16ee3e544b8461c1127
- Game version: 2
- Current narrative source: Story Bible Version 3.3 — Milo Okafor, 19 Orison Quay, Veyra Quay.
- Manifest: public/canon/source-hashes.json — 56 current source files with SHA-256 and UTF-8 byte lengths.
- Playable story bundle: public/canon/playable-story-source.json — nine chapter and ending source modules at the same commit.

This is an exact point-in-time snapshot. Studio never follows a moving branch and never writes to or pushes to the game repository. A source change requires an explicit, reviewed re-pin.

## Local setup

    npm install
    npm run dev

Studio does not require Gemini, another AI provider, an API key, OAuth, a backend, a remote model, or a cloud service. There are no AI-provider SDK dependencies. Game runtime dependencies remain outside this standalone application.

## Capabilities

- Canon Browser over the pinned structured snapshot.
- Game Pack export and strict JSON ChangeSet import validation.
- Per-operation approval, revision history, and safety-snapshot backup restore.
- Read-only Story Bible Version 3.3, current World Canon, nine-module playable story source and source-file provenance exports.
- Scene Art Studio: manifest-selected, editable layered vector documents with local source persistence and SVG/PNG candidate export (see docs/SCENE_ART_WORKFLOW.md).
- Isolated local map, encounter, character, miniature, wiki and rulebook previews.

Generated or preview artwork is not automatically approved game art. Rejected Koru vector, dither, stipple, engraving and threshold experiments are not promoted into accepted game assets. Original Gemini images remain immutable references only.

## Provenance and safety

The app verifies all 56 local read-only source snapshots against the pinned SHA-256 digests and byte lengths. The superseded D’Souza / Kajal Bunder story and Phase 0 docs are retained under public/canon/historical/ and excluded from current exports. The Game Pack validator restricts destination files, fields, schemas, prototype keys, executable content and stale source pins.

Legacy creative previews remain Studio-only; they do not import game runtime code or change game saves, mechanics, RNG, or migrations.
