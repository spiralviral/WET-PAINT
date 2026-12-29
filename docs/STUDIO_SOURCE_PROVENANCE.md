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

## Last validated migration snapshot

The following evidence was recorded on 29 December 2026:

- Upstream source pin: `spiralviral/wet-paint-studio@2166fdcc9a3090b4a03a3198614bea36a81d2558`.
- Integration source commit used by the successful pinned migration: `c26f0e3959e78d6ed5dd5629d4f362569f475387`.
- Generated Studio snapshot commit: `942023857a60395730ed55f480c667da4da95e1e`.
- Pinned migration and generated-workspace verification: [run #52436885547](https://github.com/spiralviral/WET-PAINT/actions/runs/52436885547) — passed.
- Pinned source inventory: [run #52436885531](https://github.com/spiralviral/WET-PAINT/actions/runs/52436885531) — passed.
- PR game verification: [run #52436906546](https://github.com/spiralviral/WET-PAINT/actions/runs/52436906546) — passed.
- PR committed-Studio verification: [run #52436906515](https://github.com/spiralviral/WET-PAINT/actions/runs/52436906515) — passed.
- PR VTracer validation: [run #52436906565](https://github.com/spiralviral/WET-PAINT/actions/runs/52436906565) — passed.
- PR pinned-source audit: [run #52436906525](https://github.com/spiralviral/WET-PAINT/actions/runs/52436906525) — passed.

The generator commit changes source-synchronised canon snapshots, Studio-generated data/defaults, Saltline candidate metadata and the associated reports. It does not change game mechanics, save schemas, RNG, accepted runtime artwork or the root art manifest. The migration job ran the Studio/game tests, type checks, production builds and desktop/mobile browser smoke against the generated workspace before committing those generated outputs.

The provenance document is included in the path filters for the read-only workflows. Changes to this source pin/evidence record therefore trigger the same game, Studio, VTracer and source-inventory checks on the triggering commit.

## Latest post-pin CI verification

**WET-PAINT commit used for this verification:** `f2e69af1c954617f1ddc28d25e53c0a3ad04c981`  
**Generated Studio snapshot commit:** `2d1d449705b5c9f194eb34b91a1c301219c329dd`  
**Upstream Studio pin:** `2166fdcc9a3090b4a03a3198614bea36a81d2558`

The following runs completed successfully on the provenance-update commit:

| Validation | Push run | Pull-request run |
| --- | --- | --- |
| Game tests, TypeScript and build | [#52437232762](https://github.com/spiralviral/WET-PAINT/actions/runs/52437232762) | [#52437239386](https://github.com/spiralviral/WET-PAINT/actions/runs/52437239386) |
| Studio tests, TypeScript, build and desktop/mobile browser smoke | [#52437232760](https://github.com/spiralviral/WET-PAINT/actions/runs/52437232760) | [#52437239392](https://github.com/spiralviral/WET-PAINT/actions/runs/52437239392) |
| VTracer/art pipeline validation | [#52437232766](https://github.com/spiralviral/WET-PAINT/actions/runs/52437232766) | [#52437239337](https://github.com/spiralviral/WET-PAINT/actions/runs/52437239337) |
| Pinned Studio source inventory | [#52437232679](https://github.com/spiralviral/WET-PAINT/actions/runs/52437232679) | [#52437239332](https://github.com/spiralviral/WET-PAINT/actions/runs/52437239332) |

The pinned migration and generated-workspace verification passed in [run #52437232855](https://github.com/spiralviral/WET-PAINT/actions/runs/52437232855), including source refactoring, canon sync, both committed-lockfile installs, Studio and game tests/type checks/builds, and desktop/mobile browser smoke. It committed the generated workspace as `2d1d449`.

The `f2e69af` to `2d1d449` comparison contains only regenerated canon snapshots, Studio-generated defaults, Saltline candidate metadata and reports. No game source, save schema, encounter logic, RNG, accepted runtime art or root art manifest changed. The migration workflow tests the generated workspace before its generated-output commit; the read-only push/PR workflows then validate the user-authored integration commit.

This record is evidence of the pinned source and exact checks above. It does not represent the Saltline scene as illustrated or accepted.


## Repository engineering audit and finalizer hardening

The repository engineering audit was carried out on 29 December 2026. Its implementation commit was `3e258ca5775d2537859da7cad2f68d73cc0bf590`. The pinned migration regenerated the Studio snapshot as `053c70cd262c2bf3c6041ba193a1588868d045f1`.

The migration initially exposed that a pinned-source restage can overwrite edits made directly inside `tools/wet-paint-studio/`. The durable correction is therefore in `scripts/finalize-studio-migration.mjs`, not only in the generated workspace. The finalizer now:

- moves `@types/three` from runtime dependencies to development dependencies;
- retains `*.tmp` and `*.pid` in the Studio ignore file;
- writes Studio setup instructions using the committed npm lockfile and `npm ci --legacy-peer-deps`;
- runs the repository-wide source-size regression tests as part of Studio's test command.

The corrected finalizer was committed as `cc8bbf9d21b68551ddaf2c338b982f1bf1be03e1`. Its full pinned migration, generated snapshot, lockfile install, Studio and game tests, TypeScript checks, production builds, and desktop/mobile browser smoke passed in [migration run #52441798692](https://github.com/spiralviral/WET-PAINT/actions/runs/52441798692). The generated snapshot commit is `9d663a4f15edc110f7fe069b745784546d62d80c`.

The manifest/lockfile relationship was rechecked after migration: `@types/three` appears only under Studio `devDependencies`, with the same version in the committed lockfile. The generated Studio README and ignore rules also retain the finalizer policy.
