# Repository engineering audit

**Audit baseline:** `integration/studio-monorepo` at `0d84b1b465935f3de77124b74fc9c300ecd86609`  
**Main baseline:** `0f32919b7d281fdb6f7820f7806ac264a8dd15e0`  
**Date:** 29 December 2026

## Scope and result

The audit covered imports and path resolution, the root / Studio / VTracer dependency boundaries, secret and environment-file patterns, tracked generated files, source-file size enforcement, and game / scene-art identifiers.

The initial audit tree contained 376 tracked files and 196 JS / TS / TSX / Python source files, excluding 105 generated canon snapshots. After the six-file refactor and pinned Studio regeneration, the tree contains 436 tracked files, 226 executable source files, and 134 generated canon snapshots. Runtime source import paths in the game, Studio application and art pipeline resolve within the committed tree or to their declared packages. The migration scripts intentionally contain import statements inside source-generation templates; those are output fragments, not executable imports in the migration scripts. The browser smoke script dynamically imports Playwright after CI installs that package without changing the committed lockfile.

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

| Original file | Lines before split | Current compatibility entry point | Current lines |
| --- | ---: | --- | ---: |
| `src/App.tsx` | 1,266 | `src/App.tsx` | 132 |
| `src/components/CombatView.tsx` | 736 | `src/components/CombatView.tsx` | 121 |
| `src/components/Portraits.tsx` | 872 | `src/components/Portraits.tsx` | 162 |
| `src/components/SideLedgerModal.tsx` | 1,544 | `src/components/SideLedgerModal.tsx` | 199 |
| `src/game/engine.ts` | 1,477 | `src/game/engine.ts` | 6 |
| `src/game/sound.ts` | 1,302 | `src/game/sound.ts` | 6 |

The largest extracted modules are `AppView.tsx` (479 lines), `engineCore.ts` (477), `soundMusic.ts` (456), `SideLedgerPrimaryTabs.tsx` (440), and `CombatCommandPanel.tsx` (410). All six previous violations are resolved; no legacy exceptions remain in the audited source inventory. The guard also checks staged, unstaged and untracked source files. Its five regression tests cover unchanged legacy files, modified legacy files, untracked additions, staged additions and the 500-line boundary.

### Dependencies and isolation

The game, Wet Paint Studio and VTracer each use separate package manifests and npm lockfiles. Studio's upstream `bun.lock` remains source history; the committed Studio npm lockfile is its installation contract. `@types/three` was moved from Studio runtime dependencies to development dependencies because it supplies TypeScript declarations only. The `three` runtime package remains in Studio. No Studio-only package was added to the game runtime. The correction is enforced by `scripts/finalize-studio-migration.mjs`, so a future pinned-source restage cannot silently restore the type package as a production dependency. The finalizer also preserves Studio's `*.tmp` / `*.pid` ignore rules, `npm ci` setup instructions, and source-size audit tests.

### Asset identifiers

The game declares 19 `ArtId` values. The root manifest contains six scene targets; all six `storyArtId` values map to declared game `ArtId` values, and scene / Story ArtIds are unique. The art validator now enforces those cross-file mappings and validates chapter bounds in addition to its existing asset-slug, file, hash, approval and provenance checks. The accepted runtime asset list remains empty. All six scene targets remain explicitly `unproduced`; this audit does not approve or create artwork.

### Secrets and environment files

No token, private-key or credential-assignment patterns were detected in the 196 scanned source files. Both committed `.env.example` files contain explanatory comments only; no environment variables or secrets are required. Root and Studio ignore rules exclude `.env*` except the checked-in examples, plus temporary files and process-ID files.

### Generated and temporary files

No tracked `node_modules`, `dist`, `build`, `coverage`, cache, log, bytecode, backup or temporary-output paths were found. The 105 generated canon `.txt` snapshots and their hash / sync manifests are intentionally committed Studio source mirrors and remain part of the reproducibility contract. Three JPEGs under Studio's `src/assets/images` are application background / texture assets, not build output.

## Automated verification

The source-size regression tests and scene-art ID tests are part of the repository checks. The committed package locks are installed with `npm ci`; no lockfile is regenerated implicitly during CI. The six-file refactor was verified against the complete game and Studio test suites, production builds and the pinned-source migration.

## Refactor verification evidence

- Refactor implementation commit: `4a14363b56ac1b22977686e216cc63505e92f1e9`.
- TypeScript/integration corrections: `47b5fdc68c9593d176e64e9803db61cb126c82a6` and `4e48bbb630955a562a272ee6c6b362f2e6a4822f`.
- Final generated Studio snapshot: `be4091938694a4d5f7afbf61b113e1b07092acec`.
- Pinned migration, source snapshot regeneration, Studio/game tests, TypeScript, builds and browser smoke: [run #52487449453](https://github.com/spiralviral/WET-PAINT/actions/runs/52487449453) — passed.
- Game push verification: [run #52487449623](https://github.com/spiralviral/WET-PAINT/actions/runs/52487449623) — passed.
- Studio push verification: [run #52487449469](https://github.com/spiralviral/WET-PAINT/actions/runs/52487449469) — passed.
- Game pull-request verification: [run #52487458560](https://github.com/spiralviral/WET-PAINT/actions/runs/52487458560) — passed.
- Studio pull-request verification: [run #52487458492](https://github.com/spiralviral/WET-PAINT/actions/runs/52487458492) — passed.
- VTracer / art-pipeline pull-request verification: [run #52487458524](https://github.com/spiralviral/WET-PAINT/actions/runs/52487458524) — passed.
- Pinned-source pull-request verification: [run #52487458525](https://github.com/spiralviral/WET-PAINT/actions/runs/52487458525) — passed.

The final source inventory contains 226 executable source files and 134 Studio canon snapshots. The migration report records zero hash mismatches, zero stale snapshots and zero invalid references. Every former oversized file has been reduced below 500 lines, preserving the original entry points.

This report does not claim local Windows execution or a local working-tree inspection; the audit and refactor were performed against committed GitHub blobs and CI jobs.
