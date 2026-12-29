# Repository engineering audit

**Audit baseline:** `integration/studio-monorepo` at `0d84b1b465935f3de77124b74fc9c300ecd86609`  
**Main baseline:** `0f32919b7d281fdb6f7820f7806ac264a8dd15e0`  
**Date:** 29 December 2026

## Scope and result

The audit covered imports and path resolution, the root / Studio / VTracer dependency boundaries, secret and environment-file patterns, tracked generated files, source-file size enforcement, and game / scene-art identifiers.

The repository tree contained 376 tracked files. The source inventory contained 196 JS / TS / TSX / Python files, excluding the 105 generated canon snapshot `.txt` files. Runtime source import paths in the game, Studio application and art pipeline resolve within the committed tree or to their declared packages. The migration scripts intentionally contain import statements inside source-generation templates; those are output fragments, not executable imports in the migration scripts. The browser smoke script dynamically imports Playwright after CI installs that package without changing the committed lockfile.

## Findings and corrections

### Source-size enforcement

The six oversized legacy files identified in the initial audit have now been split into focused modules while preserving their existing public import entry points and exports:

| Compatibility entry point | Refactor |
| --- | --- |
| `src/App.tsx` | State orchestration moved into focused hooks; render tree moved to `src/components/AppView.tsx`. |
| `src/components/CombatView.tsx` | Enemy panel, command panel and combat presentation primitives extracted. |
| `src/components/Portraits.tsx` | Primary, secondary and supporting SVG portrait groups extracted. |
| `src/components/SideLedgerModal.tsx` | Journal tab content separated into primary, inventory, truth and support tab modules. |
| `src/game/engine.ts` | Core state transitions, encounters, combat support, player actions and turn resolution split into modules; `engine.ts` remains a barrel. |
| `src/game/sound.ts` | Shared audio state/types, music data, audio core, music scheduler and effects split into modules; `sound.ts` remains the singleton/export facade. |

Every changed source file is now 500 lines or fewer. Existing public entry points were retained so the rest of the game does not need to change its import paths. The journal's portrait preview selections remain owned by the parent modal so switching tabs does not reset them.

The source-size guard continues to reject every newly added or modified source file over 500 lines, including staged, unstaged and untracked generated code. Five regression tests cover unchanged legacy files, modified legacy files, untracked additions, staged additions and the 500-line boundary.

The original six-file size inventory is retained below as the audit baseline and refactor rationale, not as current violations:



| Original file | Lines before split |
| --- | ---: |
| `src/App.tsx` | 1,266 |
| `src/components/CombatView.tsx` | 736 |
| `src/components/Portraits.tsx` | 872 |
| `src/components/SideLedgerModal.tsx` | 1,544 |
| `src/game/engine.ts` | 1,477 |
| `src/game/sound.ts` | 1,302 |

These are inherited files and were not changed by the integration diff under review. They are recorded as legacy debt, not silently treated as compliant. The enforcement script now blocks every added or modified source file over 500 lines, while reporting unchanged legacy exceptions. It also inspects staged, unstaged and untracked source files so generated code cannot slip through before a CI commit. Five regression tests cover unchanged legacy files, modified legacy files, untracked additions, staged additions and the 500-line boundary.

### Dependencies and isolation

The game, Wet Paint Studio and VTracer each use separate package manifests and npm lockfiles. Studio's upstream `bun.lock` remains source history; the committed Studio npm lockfile is its installation contract. `@types/three` was moved from Studio runtime dependencies to development dependencies because it supplies TypeScript declarations only. The `three` runtime package remains in Studio. No Studio-only package was added to the game runtime. The correction is enforced by `scripts/finalize-studio-migration.mjs`, so a future pinned-source restage cannot silently restore the type package as a production dependency. The finalizer also preserves Studio's `*.tmp` / `*.pid` ignore rules, `npm ci` setup instructions, and source-size audit tests.

### Asset identifiers

The game declares 19 `ArtId` values. The root manifest contains six scene targets; all six `storyArtId` values map to declared game `ArtId` values, and scene / Story ArtIds are unique. The art validator now enforces those cross-file mappings and validates chapter bounds in addition to its existing asset-slug, file, hash, approval and provenance checks. The accepted runtime asset list remains empty. All six scene targets remain explicitly `unproduced`; this audit does not approve or create artwork.

### Secrets and environment files

No token, private-key or credential-assignment patterns were detected in the 196 scanned source files. Both committed `.env.example` files contain explanatory comments only; no environment variables or secrets are required. Root and Studio ignore rules exclude `.env*` except the checked-in examples, plus temporary files and process-ID files.

### Generated and temporary files

No tracked `node_modules`, `dist`, `build`, `coverage`, cache, log, bytecode, backup or temporary-output paths were found. The 105 generated canon `.txt` snapshots and their hash / sync manifests are intentionally committed Studio source mirrors and remain part of the reproducibility contract. Three JPEGs under Studio's `src/assets/images` are application background / texture assets, not build output.

## Automated verification

The changes add regression tests for source-size enforcement and scene-art ID validation. CI runs the source-size audit in game, Studio migration and art-pipeline workflows. The committed package locks are used with `npm ci`; no lockfile is regenerated implicitly during CI.

## CI evidence

The audit implementation commit `3e258ca5775d2537859da7cad2f68d73cc0bf590` passed the following push and pull-request checks:

| Validation | Push | Pull request |
| --- | --- | --- |
| Game tests, TypeScript, build and source-size guard | [#52441509968](https://github.com/spiralviral/WET-PAINT/actions/runs/52441509968) | [#52441516872](https://github.com/spiralviral/WET-PAINT/actions/runs/52441516872) |
| Studio tests, TypeScript, build and browser smoke | [#52441509918](https://github.com/spiralviral/WET-PAINT/actions/runs/52441509918) | [#52441516901](https://github.com/spiralviral/WET-PAINT/actions/runs/52441516901) |
| VTracer pipeline tests and asset validation | [#52441509925](https://github.com/spiralviral/WET-PAINT/actions/runs/52441509925) | [#52441516865](https://github.com/spiralviral/WET-PAINT/actions/runs/52441516865) |
| Pinned Studio source inventory | — | [#52441516898](https://github.com/spiralviral/WET-PAINT/actions/runs/52441516898) |

The corrected migration finalizer was then exercised end-to-end in [run #52441798692](https://github.com/spiralviral/WET-PAINT/actions/runs/52441798692). It passed both committed-lockfile installs, the extended Studio tests (including repository-wide 500-line regression tests), Studio and game TypeScript checks, production builds, and desktop/mobile browser smoke. It pushed the generated snapshot `9d663a4f15edc110f7fe069b745784546d62d80c`.

This report does not claim local Windows execution or a local working-tree inspection; the audit was performed against committed GitHub blobs and CI jobs.
