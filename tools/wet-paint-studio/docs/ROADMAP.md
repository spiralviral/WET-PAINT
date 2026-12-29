# Wet Paint Studio — Roadmap and Verification

## Current milestone

| Milestone | Status | Scope |
| --- | --- | --- |
| Phase 1 | Complete | Local-first shell, Canon Browser and manual Game Pack exchange. |
| Phase 1.1 | Complete | Strict validation, source provenance, operation approval, backup safety and revision history. |
| Phase 1.2 | Repaired; verification gate runs in CI | Re-pinned to the Milo Okafor / Veyra Quay canon commit; canon generated from game modules; 56-file SHA-256 manifest; nine-file playable story bundle; stale Phase 0 docs archived; import/export and backup contracts checked. |
| Phase 2 | Proposed, not started | Parse aggregate StoryNode graph into a scene and choice editor with flag and ending reachability checks. |
| Phase 3 | Deferred | Rebuild Map Studio and Encounter Builder around current WET-PAINT encounter data. |

## Exact source pin

- Repository: spiralviral/WET-PAINT
- Branch: work/okafor-scene-art-studio-v2
- Commit: f753b066f6d502480db6d16ee3e544b8461c1127
- Commit date: 2026-12-28T23:48:17Z
- Game version: 2
- Current narrative: Story Bible Version 3.3 — Milo Okafor, 19 Orison Quay, Veyra Quay.
- Manifest: public/canon/source-hashes.json (56 entries).
- Playable bundle: public/canon/playable-story-source.json (nine playable story and ending source modules).

The pinned source is deliberately immutable in the Studio workspace. Any later game revision requires a new source audit, regenerated manifest and separate review of canon differences. The D’Souza / Kajal Bunder story and Phase 0 docs remain under public/canon/historical/; Milo Okafor / Veyra Quay is the active story.

## Verification gate

The WET-PAINT integration workflow runs dependency installation, Phase 1.2 contract tests, byte-for-byte SHA-256 and byte-length provenance checks, TypeScript, production build, and Chromium desktop/mobile smoke tests. Results and limitations are recorded in docs/STUDIO_MIGRATION_AUDIT.md in the parent WET-PAINT repository.
