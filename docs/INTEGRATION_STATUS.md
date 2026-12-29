# WET-PAINT Integration Status

**Audit date:** 29 December 2026  
**Repository:** `spiralviral/WET-PAINT`  
**Branch:** `integration/studio-monorepo`  
**History merge:** `689a79a55d9da0254eb2b0cf384c6325798d6c69`  
**Main parent:** `52cdf6f908c46e0337f9f89e0b891565c5d44e65`

## Current state

The integration branch includes current main in its ancestry, with a clean ahead/behind comparison at merge time. The full integration is pushed and exposed in [draft PR #3](https://github.com/spiralviral/WET-PAINT/pull/3). PR #3 is open, draft, mergeable and unmerged. Main was not changed.

## Integrated and verified

- Five-chapter game systems and fixed-seed variation; drain rescue, gallery, Okoye duel, betrayals, endings, save/reload and migrations.
- Local Studio under `tools/wet-paint-studio/`: dynamic canon sync, 8×8 map editor, Scene Art, Character/Canon, Pixel Card, Miniature PNG snapshot, Game Pack and stale backup protection.
- Isolated VTracer tool and validation/promotion workflow under `tools/art-pipeline/`.
- Saltline technical candidate package with actual 8×8 map, parity export, empty editable Scene Art scaffold, environmental reference, rubric and SHA-256 manifest.
- Root and isolated Studio npm lockfiles, local setup instructions and updated audit reports.

## Verification evidence

- Game [#52432612633](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612633): `npm ci`, TypeScript, 93/93 game tests, added-source limit audit and production build passed.
- Studio [#52432751721](https://github.com/spiralviral/WET-PAINT/actions/runs/52432751721): isolated lockfile installs, Studio tests, TypeScript/build, 71-file line check, desktop/mobile map/browser smoke, Scene Art import, game tests/typecheck/build passed.
- VTracer [#52432612609](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612609): root and isolated installs, 5/5 utility tests, deterministic conversion, immutable source hashes, test-only promotion/cleanup, strict validation and game build passed.

## Deliberately partial

- Integration canon is Story Bible 3.3 / Milo Okafor / Veyra Quay. Earlier main used Story Bible 3 / Milo D’Souza / Tank Bunder; PR #3 exposes this change for review.
- Saltline has no illustration, accepted SVG/PNG, screenshots or visual score. Target remains `unproduced`.
- VTracer's Saltline candidate was technically reproducible but visually rejected.
- Studio map extension terrain/objectives/interactables remain authoring metadata; game runtime retains `DrainRescueState`.
- An uninterrupted five-chapter UI playthrough and human narrative/audio/device reviews remain open.
- Several pre-existing root modules over 500 lines remain legacy debt; newly added source files are checked against the 500-line ceiling.

Main remains unchanged pending PR review. Do not merge PR #3 until the canon and remaining acceptance gates have been reviewed.
