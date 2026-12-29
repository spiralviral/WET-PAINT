# Wet Paint Studio source provenance

**Status:** pinned and reproducible migration input  
**Upstream repository:** `spiralviral/wet-paint-studio`  
**Pinned revision:** `2166fdcc9a3090b4a03a3198614bea36a81d2558`  
**Upstream branch at pin time:** `main`  
**Upstream commit date:** 28 December 2026, 20:48:57 UTC  
**Integrated Studio workspace version:** `1.3.0`

The migration audit at the integration revision records this exact upstream revision as the source used to produce `tools/wet-paint-studio/`. The single machine-readable pin is `scripts/studio-migration/studio-source-pin.json`.

## Reproducibility contract

1. Migration and source-audit workflows read the repository and full commit SHA from the pin file.
2. The upstream checkout uses that SHA directly. Neither workflow checks out a moving upstream branch or tag.
3. Migration refactor scripts operate on the pinned source snapshot.
4. Migration tooling runs from the WET-PAINT root lockfile; the integrated Studio application installs from `tools/wet-paint-studio/package-lock.json` with `npm ci`.
5. The upstream `bun.lock` is retained as source history, but the monorepo's committed npm lockfile is the install contract for the migrated application.
6. Canon generation reads the triggering WET-PAINT commit. The game tree remains authoritative; generated snapshots are written only under the Studio workspace.
7. The migration workflow may write generated results only to `integration/studio-monorepo`. Read-only verification runs on `main` and pull requests and never receives write permission.

## Updating the source pin

Do not replace the SHA with `main`, a branch name, or a tag. To adopt a newer Studio revision:

1. Inspect the upstream diff from the current pin.
2. Review package/dependency changes and the upstream lockfile.
3. Update the `commit`, source branch and commit date in `scripts/studio-migration/studio-source-pin.json`.
4. Run the migration workflow on `integration/studio-monorepo`.
5. Require Studio tests, TypeScript, build, browser smoke, line-limit checks and game regression/build to pass.
6. Review the generated workspace diff and update its committed npm lockfile deliberately.
7. Record the new source SHA and test evidence in this document and the migration report.

A failed migration or missing lockfile must fail closed. CI must not silently generate a new lockfile or follow upstream `main`.
