# WET-PAINT Monorepo Integration Status

**Audit date:** 29 December 2026 (Asia/Kolkata)  
**Integration branch:** `integration/studio-monorepo`  
**Integration base:** `main` at `6e6939d96ad472bacea271a410ad1911a017be3b`  
**Scope:** repository inventory and integration foundation only. No gameplay, Studio, or art-pipeline features are implemented by this audit.

## Executive status

The integration branch has been created from the latest observed `WET-PAINT/main` commit. The three repositories/workstreams are not at a common revision:

- The game PR carrying Phases 0–7 is 191 commits ahead and 7 commits behind current `main`; GitHub reports the comparison as diverged.
- The separate VTracer branch is 14 commits ahead of current `main`, with no commits behind. Its draft PR is based on the current main head.
- Studio has 51 commits beyond its own `main`, no pull request, and no Actions runs on its current working-branch head. Its current canon snapshot is pinned to the visual branch, not to current WET-PAINT `main`.

**Blocking integration issue:** current WET-PAINT `main` contains Story Bible Version 3, while the gameplay candidate and Studio pin contain Version 3.3. These versions differ in protagonist identity and place naming, among other canon changes. Do not silently treat either branch snapshot as interchangeable. Reconcile this canon change before enabling Studio's Game Pack exchange against the integrated game.

## 1. Remote repository snapshot

### WET-PAINT

Repository: [spiralviral/WET-PAINT](https://github.com/spiralviral/WET-PAINT)  
Default branch: `main`  
Current main head at audit: `6e6939d96ad472bacea271a410ad1911a017be3b`

Current main's latest commit is a history-preserving revert titled **“revert: remove Phase 1 changes pushed from stale AI Studio baseline”**. The preceding main history also contains a revert of a stale Phase 0 push. Main was not modified by this audit.

The current main Story Bible file is `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md`, blob `3d6cfc5556a6b21aac17e3fb607282760da4089e`, headed **Version 3**. It opens with Milo D’Souza and 19 Tank Bunder.

The current main root `package.json` has the package name `react-example`; includes React, Vite, `@google/genai`, Express and dotenv; and defines dev, build, preview, clean and lint scripts. It has no test script in the inspected manifest. No root `package-lock.json` or other root lockfile appears in the current main tree.

### Wet Paint Studio

Repository: [spiralviral/wet-paint-studio](https://github.com/spiralviral/wet-paint-studio)  
Default branch: `main` at `2166fdcc9a3090b4a03a3198614bea36a81d2558`  
Working branch: `work/gpt-phase1-2-canon-sync` at `a3d594be382fbb0b5f529307b0458faa71c193e4`

The working branch is 51 commits ahead of Studio `main`, 0 behind, and changes 18 paths. There is no Studio pull request. The package manifest is unchanged from Studio `main`; `bun.lock` is present and unchanged. No `package-lock.json` was found in the inspected tree.

Studio describes itself as a local-first authoring and validation application. It uses IndexedDB with localStorage fallback, manual JSON exchange and local files. Its package does not include `@google/genai`, a cloud SDK or a backend framework. It does include React, Vite, Tailwind, Lucide and Three.js.

## 2. Game implementation not in WET-PAINT main

### Draft PR #1 — Chapters 2–5 and Phase 0–7 implementation

[PR #1: WET-PAINT global cast canon + sequential Chapter 2–5 implementation](https://github.com/spiralviral/WET-PAINT/pull/1)  
Head branch: `work/ch2-5-completion` at `34319d82a606efe12b60718a608358e1c6ad0135`  
PR base recorded by GitHub: `main` at `b5e24f3ad04cf7c68781bc9485d15e556f58c5fc`  
Current comparison against main: **diverged; 191 commits ahead, 7 behind**.  
PR state: open, draft, unmerged; 138 changed files.

Work present on the candidate branch but not in current main includes:

- **Phase 0 / canon and documentation:** Story Bible 3.3, `WORLD_CANON.md`, naming rules, asset manifest, integration contract, thematic framework and design records.
- **Phase 1 / deterministic variation:** typed Chapter 2–4 variation data, independent seed-derived streams, registered Oracle questions, curated location tables, stable location snapshots, and a v1-to-v2 save migration.
- **Phase 2 / scene-art work:** dedicated location-art modules and visual-review evidence. Treat these as candidates, not automatic approvals. The Koru vector artwork is explicitly excluded from accepted game assets.
- **Phase 3 / drain rescue:** a separate rising-tide rescue encounter, independently tracked residents, separate rescue actions, deterministic tide cadence, companion support and regression tests.
- **Phase 4 / gallery encounter:** role-based opponents, saved/telegraphed intents, distinct guard conditions and evidence-gated outcomes.
- **Phase 5 / Okoye duel:** bespoke Order / Peace / Necessity / Grief reply deck and proof-backed Truth handling.
- **Phase 6 / companion betrayals:** five companion-specific vignettes, warning-first event queue, save persistence and win-back handling.
- **Phase 7 / release candidate:** release-matrix tests, browser smoke scripts and evidence documents.

The candidate also splits the large Chapter 2–5 data module into chapter-specific modules, and decomposes the gallery, drain-rescue and duel systems into focused modules. This direction is worth preserving, but the branch cannot be merged wholesale because its base has diverged from current main.

**Outstanding and blocking:**

1. Reconcile the Version 3 → Version 3.3 Story Bible/canon change against the current main source. Current main begins with Milo D’Souza / Tank Bunder; the candidate begins with Milo Okafor / Orison Quay. This is a substantive canon change, not a mechanical merge conflict.
2. Port the gameplay changes onto current main in dependency order, preserving existing save slots, IDs, migrations, rules, story node routing and RNG boundaries.
3. Recheck the candidate's complete source/test inventory and the 500-line rule at the actual integrated tree.
4. Run typecheck, all game tests, production build, browser checks and a normal uninterrupted five-chapter playthrough.
5. The Phase 7 document explicitly leaves the uninterrupted manual campaign playthrough outstanding, and Phase 8 final decision/sign-off has not started.

The current PR head SHA has one associated Actions run, #164, with conclusion **cancelled**. The PR body and Phase 7 document describe earlier successful evidence, including an 83-test run, typecheck, build and browser smokes; that historical evidence is useful but is not a successful run on the current PR head. No commit status checks were returned for the current head. PR reviews, comments and review threads were empty at audit time.

## 3. Additional gameplay branch and rejected submission

### `work/aistudio-gameplay`

Head: `00e408375bced8653138a5c277d145626b0f0671`. Compared with `work/ch2-5-completion`, it is one commit ahead and changes only `docs/PHASE1_AISTUDIO_SUBMISSION_REVIEW.md`. No distinct additional game implementation was found in that difference.

That review document records the rejection of a stale AI Studio commit, `1b2625dc942d7c7551aa4c9103c0290e2f758ebb`, which was pushed to main from the wrong baseline and then reverted by current main's `6e6939d...` commit. The review specifically says not to cherry-pick or merge that submission. Some general ideas (for example, engine-level replay restrictions) may be reconsidered through new implementation and tests against the current game tree; the rejected code and stale names/canon must not be copied.

## 4. VTracer art-pipeline inventory

### Draft PR #2 — local VTracer pipeline

[PR #2: Add local VTracer art pipeline](https://github.com/spiralviral/WET-PAINT/pull/2)  
Branch: `tools/local-art-pipeline` at `b8e94111ec27d33e584fe768840ba982d509af6f`  
Base: current main `6e6939d96ad472bacea271a410ad1911a017be3b`  
Comparison: **ahead; 14 commits ahead, 0 behind**.  
PR state: open, draft, unmerged; 10 changed paths.

The branch adds:

- `tools/art-pipeline/` with local vectorization, promotion, validation and shared safety/hash utilities.
- An isolated `tools/art-pipeline/package.json` depending on `@visioncortex/vtracer@1.1.0`.
- `art-workbench/source/` and `art-workbench/generated/` as separate source/candidate areas.
- `public/assets/art/manifest.json` and root command wrappers for vectorize, promote and validate.

The documented workflow keeps original images unchanged, writes conversion candidates and SHA-256 metadata into the generated workbench, and requires a separate explicit promotion command. Promotion checks source and output hashes and registers a provenance record; it does not wire the asset into a scene renderer.

**Outstanding:** no Actions run is associated with the current VTracer head and no commit status checks were returned. The PR explicitly says the local install, `art:validate`, real image conversion, reviewed promotion and subsequent build have not yet been executed. No lockfile exists inside the isolated art-pipeline package. Validate path handling, SVG safety, metadata/provenance and overwrite behaviour before accepting the tool.

The pipeline is a candidate for integration as an isolated authoring dependency. It must not become a game runtime dependency, and its successful SVG export must never be treated as artwork approval.

## 5. Visual branch: duplicates, experiments and exclusions

### `work/gpt-visual-audio`

Head: `2ee01cd31d761134db39d4f8653f1a9519feb72d`. Compared with current main it is diverged, 232 commits ahead and 7 behind. It contains gameplay work also present in the Phase 0–7 candidate, plus art proofs, raw Gemini references, review scripts/workflows and additional visual documentation.

The branch contains the three original Gemini scene PNGs (Saltline Underdrains, Nacre Sluice Archive and Koru Bell Tower) at 1344 × 756. Keep these originals only as immutable references. Their presence in the branch is not approval for runtime use.

The following remain non-runtime review or historical material:

- Dither benchmark outputs and scripts.
- Stipple experiments, explicitly shelved at the user's direction.
- Threshold conversion and procedural engraving/contour treatment outputs.
- Koru vector art, including the Koru scene vector proof/component.
- Other unapproved scene proofs pending scene-by-scene review at actual story-panel sizes.

The visual branch's review workflows have successful historical runs for some experiment commits. Those successes establish that a workflow generated/reviewed an artifact; they do not mean the treatments were accepted as final art. No workflow run is associated with the current visual branch head SHA.

Do not merge this branch wholesale. Extract only separately approved documentation/reference material or future art work that passes the explicit acceptance process.

## 6. Studio migration inventory

### `work/gpt-phase1-2-canon-sync`

The branch changes 18 paths across README, roadmap, pinned canon documents, source hash manifest, playable story reference bundle, UI, validation engine, database layer and tests. It is 51 commits ahead of Studio `main`, 0 behind. There is no PR, no Actions run on its current SHA, and no commit status checks.

The relevant completed implementation candidate includes:

- Local-first Studio shell, Canon Browser and Game Pack exchange.
- Structured export and reference files, including a 28-file SHA-256 source manifest and nine-file read-only playable-story bundle.
- Strict ChangeSet validation with repository/version/commit/hash checks, path and field allowlists, ID validation, and explicit operation selection.
- IndexedDB workspace storage with localStorage fallback, pre-apply snapshots, full backups, stale-pin detection and guarded reset behaviour.
- An opt-in operation review/apply workflow; Studio does not write directly to WET-PAINT.

The README says the playable-story bundle is read-only reference material, not an importable mutation format or scene graph editor. The roadmap says the Phase 2 graph editor is proposed but not started; Map Studio and Encounter Builder remain deferred; other creative tools remain previews.

**Source pin problem:** Studio is pinned to WET-PAINT branch `work/gpt-visual-audio`, commit `2ee01cd31d761134db39d4f8653f1a9519feb72d`, game version 2. Its manifest and source bundle describe Story Bible 3.3 and the visual branch's 28-file snapshot. This is not current WET-PAINT main and includes material from a branch containing rejected experiments. Rebuild the snapshot and hashes only after the target game/canon state has been reconciled.

The Studio verification suite `tests/phase1-verify.ts` is 499 lines. Its tests cover pinned canon counts, manifest/hash consistency, playable source bundle integrity, ChangeSet validation, export and backup behaviour. The test file has not been run in this audit. The Studio README and roadmap both state that Phase 1.2 test, lint/typecheck, build and browser verification remain pending.

## 7. Dependencies and verification gates

| Work item | Depends on | Required evidence before acceptance |
|---|---|---|
| Canon reconciliation | Current WET-PAINT main plus Phase 0–7 canon candidate | Explicitly reconciled Story Bible, WORLD_CANON and code identity mapping; no silent story rewrite |
| Gameplay port | Canon decision and current game tree | Stable save IDs, migration tests, RNG-isolation/determinism tests, full gameplay tests and browser checks |
| Studio migration | Agreed game/canon state and Studio source audit | Isolated install, tests, lint/typecheck, production build, browser/local-storage/backup checks, updated source pin and manifest |
| VTracer integration | Current game baseline | Isolated install/lock, validation, real conversion, human visual review, explicit promotion, provenance checks and game build |
| Runtime art promotion | Approved individual asset and game-side integration | Canon/visual acceptance, manifest checks, actual panel review and regression evidence |
| Monorepo release readiness | All integrated workstreams | Cross-project checks and uninterrupted five-chapter manual playthrough |

## 8. Verification ledger for this audit

**Performed:** live repository metadata, branch inventory, current main refs, recursive repository trees, branch comparisons, PR metadata and changed-file inventory, relevant manifests/lockfiles, integration/visual/Studio documentation, current head Actions queries and available commit-status queries.

**Not performed:** local dependency installation, game tests, Studio tests, typechecks, builds, browser execution, art conversion, visual inspection of generated art, manual campaign playthrough, or a complete local line-count audit across all changed source files. The GitHub connector provided remote repository access but no working checkout/build environment for this audit. These are explicit remaining gates, not implied passes.

## 9. Branch and document history

The only integration work in this audit is the creation of `integration/studio-monorepo` from the exact current main head above and the addition of these three audit documents. No game, Studio or art source files were changed. No source branch was deleted, no shared history was rewritten, no force-push was used, and main was not modified.


## 10. Targeted source-size audit

A targeted line-count check was performed on 14 representative new/refactored candidate files. It found three Studio files that exceed the project's 500-line ceiling and must be split before migration:

| Candidate file | Observed lines | Disposition |
|---|---:|---|
| Studio `src/App.tsx` | 652 | Split shell/routing and deferred workspace view responsibilities into focused modules |
| Studio `src/components/GamePackHub.tsx` | 628 | Split export, import/diff review and operation-approval UI into focused components |
| Studio `src/lib/gamePackEngine.ts` | 1,122 | Split manifest/export, ChangeSet validation/diff and accepted-operation application into cohesive modules, retaining a small compatibility facade if useful |
| Studio `tests/phase1-verify.ts` | 499 | Within limit; do not add more tests to this file without splitting the suite |

Selected game candidate files checked in the same pass were within the limit: `drainRescueEngine.ts` 500 lines, `LegacySceneArt.tsx` 491, `cardDuelEngine.ts` 489, `seedVariationResolver.ts` 333 and `phase7ReleaseCandidate.test.ts` 307. The chapter aggregator is 17 lines and the refactored `extraCombatEngine.ts` is 58 lines.

This was a targeted sample, not a full line-count audit of every added or modified source file across all branches. Complete that audit as part of each port. Treat 500 as the maximum inclusive count: files at 500 lines must not be expanded.


## 11. VTracer integration and execution evidence — 29 December 2026

This section supersedes the pre-execution VTracer status in §4 and the corresponding “not performed” statements in the initial audit ledger for this workstream only. The gameplay and Studio status elsewhere in this document is unchanged.

**Integrated on:** `integration/studio-monorepo`  
**Latest validated integration head at this update:** `1f2465b7ffaee51a81164812f85755fcf75d4b08`  
**Source reviewed:** `tools/local-art-pipeline` at `b8e94111ec27d33e584fe768840ba982d509af6f` (draft PR #2; 14 commits ahead of main, 0 behind).  
**Validation workflow:** [Run #4 — Validate local art pipeline](https://github.com/spiralviral/WET-PAINT/actions/runs/52397958802), completed successfully on the integration head above.  
**Evidence artifact:** [wet-paint-art-pipeline-validation](https://github.com/spiralviral/WET-PAINT/actions/runs/52397958802/artifacts/18093720957).

### Integrated files and boundaries

The selectively ported implementation includes `tools/art-pipeline/{vectorize,promote,validate,asset-utils}.mjs`, the isolated package manifest and committed `package-lock.json`, a five-test safety suite, the source/generated workbench README files, root CLI wrappers, root/tool documentation, a candidate preview helper and a dedicated CI workflow.

The root package gained only the `art:vectorize`, `art:promote` and `art:validate` command wrappers. `@visioncortex/vtracer@1.1.0` exists only in `tools/art-pipeline/`; it is absent from the game runtime dependency list and is not imported by game source. The isolated tool lockfile was generated from an actual install, committed, and subsequently verified by `npm ci --prefix tools/art-pipeline`.

No game scene renderer was changed. `public/assets/art/manifest.json` remains empty. `art-workbench/generated/` is Git-ignored except for its README. No generated SVG, source image or accepted runtime asset was added to the commit.

### Exact workflow verification

The successful Actions run used Node 22 on Ubuntu 26.04 and executed:

| Command / operation | Result |
|---|---|
| `npm install --legacy-peer-deps --no-package-lock --no-audit --no-fund` | Passed — root game dependencies |
| `npm ci --prefix tools/art-pipeline --no-audit --no-fund` | Passed — isolated VTracer install from committed lockfile |
| `npm test --prefix tools/art-pipeline` | Passed — 5 tests, 5 passed, 0 failed |
| `npm run art:validate` | Passed — empty approved manifest validated |
| `npm run art:vectorize` on Saltline Underdrains original, profile `illustration` | Passed |
| Same conversion repeated with identical options | Passed — byte-for-byte identical SVG output |
| Source SHA-256 before/after conversion | Identical — `62b855ba68e4817eb5377451d37b9a047a833650f124898dedcc583e95b095d4` |
| Candidate structural inspection | Passed — 1,589,819 bytes, 7,371 paths, 1,139 groups, `viewBox="0 0 1344 756"` |
| Playwright/Chromium preview render | Passed — 1344 × 756 candidate preview generated |
| Explicit temporary promotion with `--test-only` | Passed — test asset recorded as `validation-test-only` |
| `npm run art:validate -- --allow-test-assets` | Passed — 1 temporary test entry validated |
| Remove test SVG and manifest entry; strict `npm run art:validate` | Passed — 0 approved runtime assets remain |
| `npm run build` | Passed — production bundle built successfully (365 ms in runner log) |

The tested source was the original Saltline Underdrains PNG from immutable reference commit `2ee01cd31d761134db39d4f8653f1a9519feb72d`. Its original bytes were copied into the temporary CI workbench and hash-checked before and after conversion. The source itself was not changed.

### Candidate review disposition

The CI artifact contains the original PNG, the SVG candidate, metadata sidecar, and a browser-rendered PNG preview. Inspection showed that the output retains the broad composition but produces a dense monochrome/grey trace, flattening painterly atmosphere and soft tonal separation. At 1.59 MB and 7,371 paths, this is a technical vectorization proof, not a stronger scene illustration.

**Disposition: reject as runtime artwork; retain only as validation evidence.** The candidate was never normally promoted, never mapped to a scene, and does not appear in the committed asset manifest. This is an explicit production rejection, not a failure of the local conversion tool.

### Defects discovered and repaired

1. VTracer 1.1.0 returned SVG dimensions without a `viewBox`. The vectorizer now derives the viewBox from valid intrinsic numeric width/height; the unit suite covers this and rejects nonnumeric dimensions.
2. Promotion argument parsing originally rejected `--help`; this was corrected.
3. Temporary CI validation promotion now has an explicit `validation-test-only` approval marker, a required `test-` asset ID, and strict validation rejects it by default.
4. Source, candidate, public asset and manifest paths now reject symlink escapes. Promotion writes through temporary files and rolls back a newly copied asset if manifest writing fails.
5. The first Playwright install collided with the current Vite/esbuild peer graph because it omitted the repository's `--legacy-peer-deps` mode; the workflow command was corrected. The final workflow passed.

The VTracer tool integration and technical validation are complete. **Runtime art approval, any renderer mapping, and all game/Studio integration gates remain separate and outstanding.** The rejected Koru vector and rejected stipple, dither, engraving and threshold experiments remain excluded.
