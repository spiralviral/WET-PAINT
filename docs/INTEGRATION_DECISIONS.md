# WET-PAINT Monorepo Integration Decisions

**Decision record:** 29 December 2026  
**Applies to:** `spiralviral/WET-PAINT` integration branch `integration/studio-monorepo`

This record establishes the technical integration boundaries. It does not approve new story canon or artwork.

## 1. Repository authority and layout

1. `spiralviral/WET-PAINT` remains authoritative for game code, story canon, rules, save data, gameplay behaviour and accepted runtime assets.
2. Wet Paint Studio migrates into `tools/wet-paint-studio/` as a local authoring application. It owns Studio-only workspace data and previews, not game truth.
3. The local VTracer pipeline belongs in `tools/art-pipeline/`, subject to its own installation and validation gate.
4. Studio creates, inspects and validates proposals/packages. It does not directly alter game mechanics, story, runtime code, save data or accepted assets.
5. Game-side changes and runtime asset promotion happen only on the WET-PAINT integration branch through explicit, reviewable commits.

## 2. Branch and history policy

- All integration work uses the single branch `integration/studio-monorepo`, created from current `WET-PAINT/main`.
- Never commit directly to `main`.
- Do not force-push, rebase, reset shared history, rewrite history, delete source branches or merge into `main`.
- The source repositories and working branches are retained as audit evidence until their work has been independently reconciled and ported.
- The Phase 0–7 game branch is diverged from current main. Its changes must be selectively ported and re-verified against the current base; do not merge the entire branch or assume its old PR base is current.

## 3. Canon and gameplay decisions

**No canon promotion is made by this audit.** Current WET-PAINT main contains Story Bible Version 3; the Phase 0–7 candidate and Studio source snapshot contain Version 3.3. The changes include protagonist identity and location-name differences (Milo D’Souza / Tank Bunder versus Milo Okafor / Orison Quay). This mismatch is a blocking reconciliation task. A pinned Studio manifest cannot make an unmerged story revision authoritative.

When gameplay work is ported:

- Preserve stable save IDs, scene/node IDs, flags, item IDs, save slots, migrations, replay behaviour, endings and all existing functionality.
- Do not advance the main RNG from auxiliary/Director streams; preserve deterministic boundaries.
- Preserve the existing engine and data contracts. Integrate the focused modules and tests instead of restoring monolithic files.
- Treat the rejected AI Studio submission commit `1b2625d...` as rejected source. It was made from a stale baseline and reverted. General concepts may be reimplemented only where the current game architecture supports them and new regression tests prove the behaviour.
- Phase 7 is not fully closed until a normal uninterrupted five-chapter playthrough is completed and recorded. Historical CI runs do not substitute for that manual acceptance.

## 4. Studio isolation and migration

- Migrate Studio's application, tests, local assets, documentation and its existing `bun.lock` under `tools/wet-paint-studio/`.
- Keep its package manifest and dependency graph isolated from the game runtime. Do not hoist Studio-only packages into the game dependencies.
- Do not introduce a Gemini dependency, another AI API, API keys, OAuth, a backend server, cloud persistence or a network service requirement.
- Preserve IndexedDB/localStorage workspace behaviour, backups, revisions, stale-pin protection, hash validation, destination/field allowlists and explicit per-operation selection.
- Studio remains read-only with respect to the game repository. Its export/import workflow produces packages and reviewed proposals; applying a proposal to game source remains a separate WET-PAINT integration action.
- Rebuild Studio's pinned source manifest, contracts and playable-story snapshot only after WET-PAINT's integrated canon and source revision are settled. Do not keep the current visual-branch pin as the monorepo's authority.
- Preserve the existing Bun lockfile and validate Bun/npm installation before changing lockfile strategy. Keep the Studio dependency lock inside the Studio directory.

## 5. Art-pipeline boundaries

- Keep VTracer and all conversion dependencies inside `tools/art-pipeline/`; no VTracer dependency may enter the game runtime package.
- Preserve original Gemini images as immutable source references only. Store generated outputs and metadata in clearly labelled non-runtime workbench areas.
- Candidate export is not approval. Human review at native resolution and actual desktop/mobile story-panel size is required before promotion.
- Promotion must be deliberate, provenance-checked and individually recorded. Runtime integration is a second explicit step after asset promotion.
- Exclude Koru vector art and the rejected dither, stipple, engraving, threshold and related photographic-conversion treatments from accepted runtime art. Preserve relevant review notes and experiment source as non-runtime historical material.
- Existing, previously accepted game art is not replaced as a side effect of installing the pipeline.

## 6. Source-size and dependency rules

- Every newly written or refactored source file must be no more than 500 lines. Split large components/modules into focused units; do not add to already oversized modules without first extracting a suitable boundary.
- Count actual lines in the integrated tree; byte sizes and diff additions are not a substitute for line counts.
- Keep Studio and art-pipeline dependencies in their own package boundary. Do not add a workspace/root dependency arrangement that causes their packages to be installed into the game runtime.
- Avoid lockfile churn. The initial baselines differed: WET-PAINT main had no root lockfile; Studio uses `bun.lock`; the VTracer tool initially had no lockfile. The integrated VTracer package now has its own committed `tools/art-pipeline/package-lock.json`; do not hoist or merge it into the game dependency graph.

## 7. Verification and documentation

- Tests, lint/typecheck, production builds and browser checks must be run against the actual integration head. Report only checks actually executed.
- If a specific environment cannot run a check, seek another valid route, record the limitation and continue with independent checks.
- Maintain the integration status, decision record, execution plan and relevant workstream evidence in repository documentation.
- Do not call the monorepo release-ready until the required cross-project tests, visual acceptance and manual playthrough are complete.

## 8. Current decisions versus open decisions

**Decided now:** repository roles, paths, package isolation, one integration branch, preservation rules, art exclusions, and verification standards.

**Still open:** whether the Version 3.3 narrative/canon update is adopted over the current main Version 3 source; final acceptance of individual scene artwork; and the release/sign-off decisions described in Phase 8. These require substantive canon or visual judgement and are not inferred from a successful build or a branch document.


## 9. Known source-size blockers discovered during the audit

The Studio candidate has three over-limit source files and they are not eligible for direct migration in their current form:

- `src/App.tsx`: 652 lines. Extract the shell/navigation composition and deferred workspace CRUD/view sections into focused modules.
- `src/components/GamePackHub.tsx`: 628 lines. Separate export/package download, import/validation, operation review/approval and revision UI into focused components.
- `src/lib/gamePackEngine.ts`: 1,122 lines. Separate manifest/hash/export utilities, ChangeSet parsing and validation/diff logic, and accepted-operation application/reporting. Keep any public import facade small and backwards-compatible with the existing test/UI imports.

These are architectural extraction requirements, not permission to reduce functionality. Preserve existing APIs or update all consumers and tests atomically. The 499-line Studio test file is currently within the limit; extend it only by splitting it first. The checked game candidates are at or below 500 lines, but their exact counts must remain in the integration audit.


## 10. VTracer integration decision update — 29 December 2026

The local art pipeline has been selectively integrated and technically validated on `integration/studio-monorepo` (validation head `1f2465b7ffaee51a81164812f85755fcf75d4b08`; [Actions run #4](https://github.com/spiralviral/WET-PAINT/actions/runs/52397958802)).

- Keep `@visioncortex/vtracer@1.1.0` isolated under `tools/art-pipeline/`, with its own committed npm lockfile. Root scripts expose only CLI entry points.
- Require immutable source files and SHA-256 provenance, vectorization metadata, safe SVG output, path/symlink containment and explicit overwrite flags.
- Treat `art-workbench/generated/` as unapproved staging; it is ignored by Git and excluded from the shipped game.
- Treat `public/assets/art/manifest.json` as a provenance/approval registry only. It does not drive automatic renderer replacement.
- Permit `--test-only` promotion solely for a `test-` asset ID and require `art:validate -- --allow-test-assets` to accept it. Strict validation rejects test-only entries.
- Runtime asset mapping remains a second explicit change after real artwork approval.

The Saltline Underdrains source conversion passed determinism and validation checks but its 1.59 MB / 7,371-path / 1,139-group output visually flattened the original painterly atmosphere. It is rejected as runtime art and was not promoted into the committed manifest. The production manifest remains empty. Koru vector artwork and rejected stipple, dither, engraving and threshold experiments remain excluded.

The earlier audit's statement that the VTracer package had no lockfile and had not been run is superseded by this validation update. The tool itself is now integrated and verified; this does not close the separate game or Studio workstreams or approve any generated artwork.
