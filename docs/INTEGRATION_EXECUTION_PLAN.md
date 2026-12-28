# WET-PAINT Monorepo Integration Execution Plan

**Working branch:** `integration/studio-monorepo`  
**Base:** current WET-PAINT main `6e6939d96ad472bacea271a410ad1911a017be3b`  
**Plan date:** 29 December 2026

This plan is intentionally staged. The current task establishes the audit and integration foundation; it does not start broad feature development.

## Stage 0 — Baseline and audit foundation

**Status: complete**

- Re-read both live repository metadata, default branches, branch heads, recursive trees, PRs and relevant diffs.
- Created `integration/studio-monorepo` from the latest observed WET-PAINT main head.
- Added the integration status, decisions and execution plan documents.
- Retained all source branches and PRs unchanged.

**Exit evidence:** branch points to the recorded main baseline; audit documents exist and are verified on the integration branch.

## Stage 1 — Resolve source authority before porting

**Status: pending · blocking dependency**

1. Reconcile current WET-PAINT Story Bible Version 3 with the Version 3.3 candidate on `work/ch2-5-completion` / `work/gpt-visual-audio`.
2. Compare the story bible, WORLD_CANON, playable story data, names, aliases, location references and current game code. Identify every source-of-truth difference.
3. Keep the current main canon as the technical baseline until the candidate changes are deliberately reconciled. Do not silently overwrite current names or story events.
4. Record the adopted canon revision and its source hashes on the integration branch.
5. Update the Studio source pin only after this target revision is stable.

**Exit criteria:** one coherent WET-PAINT canon/source revision and a documented reconciliation record.

## Stage 2 — Port game work selectively

**Status: pending · depends on Stage 1**

Work from `work/ch2-5-completion` as the primary Phase 0–7 implementation source. Use `work/aistudio-gameplay` only for its additional rejection-review document; it contains no separate game-code difference from the Phase 0–7 branch.

Port feature groups in dependency order:

1. Canon/schema and stable identifiers.
2. Seeded variation, independent Director substreams, location snapshots and save migration.
3. Scene data and approved non-Koru visual modules.
4. Drain rescue encounter and regression tests.
5. Gallery encounter, tactical telegraphs and regression tests.
6. Okoye duel and proof-backed dialogue outcomes.
7. Companion betrayal queue and win-back handling.
8. Release-candidate matrix, browser smoke harnesses and integration documentation.

Rules during the port:

- Apply changes as new integration commits; do not rebase or rewrite the source branches.
- Avoid wholesale merging of the diverged PR branch.
- Preserve stable node IDs, choice IDs, encounter IDs, save keys, RNG boundaries and existing game mechanics.
- Reconcile every code path affected by the Version 3/3.3 canon decision.
- Count every new or refactored source file. Split anything that exceeds 500 lines.
- Keep rejected art and experiment workflows out of runtime dispatch and accepted asset manifests.

**Exit criteria:** each ported phase has a reviewable diff, focused tests, migration/determinism evidence and recorded limitations.

## Stage 3 — Integrate Wet Paint Studio as an isolated local tool

**Status: pending · source pin depends on Stage 1**

1. Migrate `spiralviral/wet-paint-studio` into `tools/wet-paint-studio/` without bringing over its separate Git history as the game repository's history.
2. Preserve Studio source, local images, documentation, tests and the Bun lockfile. Keep its package manifest and dependency graph local to the folder.
3. Reconcile stale Phase 0 branch policies in copied Studio documents with the new monorepo branch policy. Keep historical records clearly labelled.
4. Rebuild `public/canon/source-hashes.json`, contracts, canonical snapshot and playable-story reference bundle for the selected WET-PAINT integration revision. Do not point Studio at the rejected visual branch.
5. Verify that Studio remains local-first, uses no API/cloud dependency and does not write to game source.
6. Run Studio tests, lint/typecheck, production build and browser checks for IndexedDB/localStorage fallback, backup/restore, stale pin handling and explicit ChangeSet approval.

**Exit criteria:** Studio opens and works from its monorepo folder, all source references/hashes match the documented game pin, and its dependency graph is isolated.

## Stage 4 — Validate and integrate the local VTracer pipeline

**Status: complete for isolated tool integration and technical validation; runtime art promotion remains deferred**

1. Port PR #2's `tools/art-pipeline/`, `art-workbench/` and root command wrappers as a separate, reviewable tool integration.
2. Keep `@visioncortex/vtracer` inside the art-pipeline subpackage. Add and commit a reproducible subpackage lockfile after confirming the intended npm install path.
3. Test path containment, symlink/traversal cases, overwrite protections, malformed SVG rejection, manifest identity, source/output hashes and provenance.
4. Run isolated install and `art:validate` on the integration branch.
5. Convert at least one representative source image to a generated candidate. Do not modify the original source.
6. Review the candidate at native size and actual desktop/mobile story-panel size. Compare geometry, joins, text, focal evidence, path complexity and lost painterly detail.
7. Promote only after an explicit human review decision. Promotion and renderer integration are separate steps.
8. Run `art:validate` and the game production build after any approved asset is promoted.

**Technical exit achieved:** isolated install from committed lockfile; 5/5 tool safety tests; initial and post-promotion validation; deterministic real-image conversion; browser preview render; test-only promotion and cleanup; strict validation; production game build. The sample Saltline trace was inspected and rejected as runtime art. Per-asset human approval and renderer mapping remain separate pending decisions. No generated image is runtime art by default.

## Stage 5 — Cross-project regression and integration verification

**Status: pending · depends on Stages 2–4**

Run against the actual integration branch head:

### Game
- `npm run lint`
- `npm test`
- `npm run build`
- Existing chapter/encounter browser smoke scripts on desktop and mobile.
- Save migration and save/reload tests.
- Fixed-seed determinism and auxiliary RNG isolation.
- Scene/node/choice/ending link integrity.
- Manual uninterrupted five-chapter playthrough.

### Studio
- Install from within `tools/wet-paint-studio/` using the documented Bun/npm workflow.
- `bun run test` (or the verified npm test equivalent).
- `bun run lint`
- `bun run build`
- Browser verification of local persistence, backup safety, stale pin detection, package/hash validation and explicit approval UI.

### Art pipeline
- Install from within `tools/art-pipeline/`.
- `npm run art:validate`
- Representative `npm run art:vectorize -- --input art-workbench/source/<image> --profile illustration`.
- Human review before `art:promote`.
- Re-run validation and game build after any accepted promotion.

Record command, environment, commit SHA, exit status, test counts, browser viewport and remaining limitation in the relevant docs. If a check cannot run, record the blocker and use an independent alternative where possible.

## Stage 6 — Release candidate and later sign-off

**Status: not started**

- Recheck the remote main and integration branch heads before any later operations.
- Confirm no source changes, runtime assets or dependencies crossed their intended boundaries.
- Re-run the full verification matrix on the final integration head.
- Record unresolved canon, balance, visual and manual-playthrough decisions.
- Keep the integration branch separate from main. No main merge is part of this plan.

**Release gate:** no release-ready claim until all technical evidence and required creative/manual acceptance are documented.

## Dependency map

```text
Stage 0 — current-main baseline + audit docs
             |
             v
Stage 1 — canon/source reconciliation
             |
        +----+----------------------+
        |                           |
        v                           v
Stage 2 — game feature ports   Stage 3 — Studio migration
        |                           |
        +------------+--------------+
                     |
                     v
             Stage 5 — cross-project verification

Stage 4 — VTracer pipeline validation
   (can proceed independently after Stage 0;
    runtime asset promotion still needs human art approval)
                     |
                     +-------------> Stage 5

Stage 6 — release candidate / sign-off
   (requires Stages 2–5)
```

## Current execution status

Stages 0 and 4 are complete: the audit foundation is in place, and the isolated VTracer authoring tool is integrated and has passed its CI install, safety tests, real-image conversion/reproducibility, browser preview, temporary promotion/cleanup, strict validation and WET-PAINT production build. The Saltline SVG output was rejected as runtime art and remains only in the temporary CI evidence artifact. Stages 1–3 remain pending: reconcile the Story Bible Version 3 versus Version 3.3 source mismatch before porting the game implementation, and migrate Studio only after source authority and the known 500-line extractions are addressed. Stage 5 and Stage 6 remain open.


## Mandatory source-size gate for Stage 3

Before copying Studio into the monorepo, split the three known over-limit files on the Studio source branch. Their measured sizes are:

- `src/App.tsx`: 652 lines.
- `src/components/GamePackHub.tsx`: 628 lines.
- `src/lib/gamePackEngine.ts`: 1,122 lines.

Use cohesive boundaries rather than arbitrary line chopping: shell/navigation versus deferred workspace view composition in App; export versus import/diff/approval presentation in GamePackHub; and manifest/export versus ChangeSet parsing/validation/diff versus accepted-operation application in the Game Pack engine. Preserve behaviour and existing test/UI call contracts while extracting. Ensure each resulting source module is at most 500 lines and add/adjust tests for the moved responsibilities.

The Studio verification file is 499 lines and must be split before any further test growth. The targeted game-source sample measured 500 lines for `drainRescueEngine.ts`, 491 for `LegacySceneArt.tsx`, 489 for `cardDuelEngine.ts`, 333 for `seedVariationResolver.ts` and 307 for `phase7ReleaseCandidate.test.ts`; those files are already at or near the cap and should not be expanded casually.

This gate was added after a targeted 14-file line-count pass. A full line-count audit of all candidate changes remains required before each source port is accepted.
