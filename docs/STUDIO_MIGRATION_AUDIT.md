# Wet Paint Studio Migration Audit

Status: automated validation gate records the actual result of each run. The migration is not considered complete until this workflow passes.

## Source revisions

- Studio source: spiralviral/wet-paint-studio, exact commit a3d594be382fbb0b5f529307b0458faa71c193e4.
- WET-PAINT game/canon source: commit f753b066f6d502480db6d16ee3e544b8461c1127, dated 28 December 2026.
- Canon source branch: work/okafor-scene-art-studio-v2.
- Active narrative: Story Bible Version 3.3 — Milo Okafor, 19 Orison Quay, Veyra Quay.
- Superseded Milo D’Souza / 19 Tank Bunder / Kajal Bunder story is preserved only under public/canon/historical/ and is excluded from the active story snapshot, prompt, and exports.
- Active World Canon: docs/WORLD_CANON.md at the same commit.
- The scene target picker receives the actual public/assets/art/manifest.json from the same commit, with source path and commit recorded in a sidecar.

## Studio migration and architecture

- Studio remains a separate local application under tools/wet-paint-studio/ with its own package manifest and dependencies.
- No Gemini, OpenAI, Anthropic, model API, API key, OAuth, cloud backend or paid service is required.
- Over-limit components, renderers, data modules and utilities are split into focused modules. The automated source audit fails if any owned source file exceeds 500 lines.
- The game runtime and Studio source are isolated; Studio does not import the game runtime or mutate game source.
- The current WET-PAINT art manifest has sceneTargets but no approved assets. The Scene Art Studio exports editable source and candidate SVG/PNG packages; exporting does not approve or promote an asset.

## Scene Art Studio

The Studio includes a local-first vector document editor with:
- manifest-selected scene target and provenance pin;
- editable canvas dimensions and aspect ratios;
- ordered, lockable and hideable layers;
- editable rect, ellipse, path, polygon, line and text objects;
- drag selection and movement, multi-select, resize, numeric geometry, colour/stroke, grouping, ungrouping, deletion and front/back ordering;
- reusable harbour scene elements and a WET-PAINT-oriented layered starter composition;
- local save/reopen, JSON import/export and preservation of vector/layer/group structure;
- standalone production SVG, 2× PNG and asset-package metadata exports, separate from the editable source document.

## Automated verification

The workflow runs:
- source provenance and Phase 1 contract tests;
- Scene Art document operation, persistence/reopen, export dimensions, SVG structure, file naming and package metadata tests;
- TypeScript and production build;
- 500-line source audit;
- Chromium desktop browser flow: create scene, save, reload, reopen, edit, save, SVG export, PNG dimension verification and metadata export;
- mobile viewport smoke and runtime console/page error capture.

The audit is updated by successful CI only. A failed run leaves the last verified status intact and its raw logs/screenshots attached as a workflow artifact.

## Art acceptance boundaries

- Original Gemini images remain immutable reference material.
- Rejected Koru vector art and rejected dither, stipple, engraving and threshold experiments remain outside accepted game assets.
- No generated/exported artwork is accepted into the game merely because the Studio can export it.
- Human visual review and approval of actual compositions remain separate from build and browser automation.

## Migration commit

- WET-PAINT integration commit: ae6b75bf15643c877bd049db56959be5b300e1af.
