# Final Integration Audit — WET-PAINT

**Audit date:** 29 December 2026  
**Repository:** `spiralviral/WET-PAINT`  
**Branch:** `integration/studio-monorepo`  
**History merge:** `689a79a55d9da0254eb2b0cf384c6325798d6c69`  
**Main parent:** `52cdf6f908c46e0337f9f89e0b891565c5d44e65`  
**Draft PR:** [#3 — WET-PAINT monorepo integration](https://github.com/spiralviral/WET-PAINT/pull/3)

## Executive result

The complete integration tree is committed and pushed to `integration/studio-monorepo`. A two-parent, history-preserving merge commit records current main as an ancestor; the branch compares 103 commits ahead and zero behind at merge time. Main itself was not updated. Draft PR #3 is open, mergeable, unmerged and intentionally remains draft.

Automated game, Studio and VTracer workflows passed. The integration is not yet a release-approved product: full UI campaign playthrough and human acceptance gates remain open.

## Final verification matrix

| Area | Workflow | Verified result |
|---|---|---|
| Game implementation | [#52432612633](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612633) | Root `npm ci`, TypeScript, 93/93 tests, new-source 500-line audit and production build passed |
| Studio and Saltline | [#52432751721](https://github.com/spiralviral/WET-PAINT/actions/runs/52432751721) | Studio/root `npm ci`, Studio tests, TypeScript, builds, game regressions and Chromium desktop/mobile/Scene Art import smoke passed |
| VTracer | [#52432612609](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612609) | Root + isolated VTracer `npm ci`, 5/5 pipeline tests, deterministic conversion, source hash protection, preview, temporary promotion/cleanup, strict validation and game build passed |

### Game details

Exact commands:
- `npm ci --legacy-peer-deps --no-audit --no-fund`
- `npm run lint`
- `npm test` — 93 passed, 0 failed.
- `npm run build`
- `node scripts/studio-migration/audit-added-source-line-limits.mjs` — `newlyAddedOver500: []`.

Coverage exercises five-chapter logic, seeded variation, drain rescue, gallery, Okoye duel, betrayal queue, story-node routing, endings, save/reload and migration/RNG invariants. A fixed-seed engine-level integration route runs through drain rescue, gallery, betrayals and duel. This does not replace a normal uninterrupted five-chapter UI playthrough.

### Studio details

Exact isolated package commands include:
- From `tools/wet-paint-studio/`: `npm ci --legacy-peer-deps --no-audit --no-fund`, `npm test`, `npm run lint`, `npm run build`.
- Root runtime after Studio checks: `npm ci --legacy-peer-deps --no-audit --no-fund`, `npm test`, `npm run lint`, `npm run build`.

Studio's 71 source files passed the 500-line source check. Test groups cover Scene Art vector edits/persistence/reopen/SVG structure and dimensions, Map Studio 8×8 geometry and IDs, Saltline source-layout parity, package/file hashes, backup provenance and stale rejection, canon sync and Game Pack schemas. Chromium confirmed 64 cells on 1440×1000 and 390×844 viewports, no horizontal overflow, no console errors, and reopened the empty Scene Art source at the Saltline target.

### VTracer details

The successful VTracer run installed the root package and isolated `tools/art-pipeline/` package from their committed npm lockfiles, passed 5/5 safety helper tests, strict asset validation, repeat vectorization with matching outputs, immutable source hash check, SVG structure, browser preview, explicit temporary test-only promotion, cleanup and game build.

The representative Saltline trace was 1,589,819 bytes, 7,371 paths and 1,139 groups (viewBox `0 0 1344 756`). It was deterministic but visually too dense and tonally flattened; rejected. The raster preview and generated vector candidate were CI-only temporary evidence, not committed/approved game art.

## Source size and legacy exceptions

The Studio source limit checks 71 Studio source files and reports zero violations. A repository-wide audit rejects newly added source files over 500 lines. The clue-inset was split into `src/components/ClueInsetPanel.tsx`; `SceneArt.tsx` is 468 lines and `StoryView.tsx` is 492.

Existing root legacy modules remain over 500 lines and are not newly added by this integration pass:
- `src/components/SideLedgerModal.tsx`: 1,544.
- `src/game/engine.ts`: 1,477.
- `src/game/sound.ts`: 1,302.
- `src/App.tsx`: 1,266.
- `src/components/Portraits.tsx`: 872.
- `src/components/CombatView.tsx`: 736.

They are recorded as legacy debt and must not be expanded without a focused split. The audit does not claim every historical root module is under 500 lines.

## Dependency, secret and generated-file audit

- Removed unused root `@google/genai`, Express, dotenv, `@types/express` and `autoprefixer`; root app renamed from `react-example` to `wet-paint`.
- Added committed root `package-lock.json` and isolated Studio `tools/wet-paint-studio/package-lock.json`; VTracer retains its independent lockfile.
- VTracer remains isolated; no art-pipeline package is imported by game runtime. Studio dependencies remain inside its subpackage.
- Root `.env.example` now states that no API keys, OAuth or cloud service is required. GitHub code-search queries for `GoogleGenAI`, `@google/genai`, `AIza` and API/private-key/credential patterns returned no indexed matches. The tracked tree has example env files, no live `.env` or private-key file. This is repository screening, not a guarantee about all historical Git objects.
- Root `.gitignore` excludes `node_modules`, build/dist, coverage, local env files and `art-workbench/generated/` outputs. Generated temporary VTracer outputs were not committed.
- Root README now contains independent Node 22/npm game, Studio and VTracer install/test/build instructions.

## Assets, canon and runtime boundary

- Root art manifest has an empty `assets` array; every scene target remains `unproduced`.
- Saltline package contains the real 8×8 map source, separate contract mirror, empty 1600×900 Scene Art JSON scaffold, environmental reference, rubric, manifest and SHA-256 checksums.
- Saltline IDs: `saltline-underdrains`, `saltline_underdrains`, `ch2_drain_rescue`.
- Original Gemini images remain immutable references and were not copied into the runtime package or altered.
- Koru vector and rejected dither/stipple/engraving/threshold treatments remain excluded.
- Map terrain/objectives/interactables are Studio extension metadata. Game logic and save state remain in `DrainRescueState`; Studio exports do not mutate game runtime or RNG.
- Integration canon is Story Bible 3.3 / Milo Okafor / Veyra Quay; main's prior Story Bible 3 / Milo D’Souza / Tank Bunder delta remains visible in PR #3 for review.

## Deliberately outstanding release gates

1. No uninterrupted human five-chapter UI playthrough has been performed.
2. Narrative/canon, audio and physical-device reviews remain required.
3. Saltline has no illustration, accepted SVG/PNG, screenshots or visual rubric scores. The scene remains `unproduced`.
4. Scene Art SVG serialization and editable documents are tested; a Saltline scene image has not been exported or wired into runtime.
5. The Studio map is an authoring parity mirror; runtime does not yet consume terrain, obstacles, objectives or interactables.

**Final status:** commits pushed to integration; current main ancestry reconciled; PR #3 open as draft and unmerged; CI matrix green. Runtime art and release acceptance remain deliberately incomplete.
