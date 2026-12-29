# Local art pipeline policy

The WET-PAINT art pipeline is a local-only authoring tool isolated under `tools/art-pipeline/`. It must never become a game runtime import or dependency.

## Approved lifecycle

1. Preserve the unmodified source in `art-workbench/source/`.
2. Generate SVG and provenance metadata under `art-workbench/generated/`.
3. Inspect the candidate against the original at native and actual story-panel sizes.
4. Explicitly promote an approved candidate with `npm run art:promote`.
5. Run `npm run art:validate` and `npm run build`.
6. Only then make a separate, reviewed scene-renderer mapping change if the asset is selected for runtime use.

The manifest at `public/assets/art/manifest.json` is an approval/provenance registry, not an automatic scene registry. The game must not enumerate it to replace current scene art implicitly.

## Isolation and safeguards

- `@visioncortex/vtracer` is installed only under `tools/art-pipeline/`.
- Root scripts are thin CLI entry points; game source must not import art-pipeline modules.
- Original files are hash-checked and never modified by conversion or promotion.
- Candidate and public asset paths reject symlink components; overwrite requires explicit `--force`.
- SVG validation rejects active content, embedded/external references, path escapes, duplicate IDs, hash mismatches, missing provenance or missing explicit promotion status.
- `--test-only` promotion is for CI only, requires a `test-` ID, is rejected by strict validation, and is removed before production build.
- `art-workbench/generated/` candidates are ignored by Git and are not copied into production output.
- Koru vector art and rejected stipple, dither, engraving and threshold experiments remain non-runtime. Original Gemini reference PNGs remain immutable references.

## Reproducibility

The validation workflow installs the isolated package, vectorizes the original Saltline Underdrains reference PNG twice with identical profile/options, compares output hashes, checks the source hash before/after, creates a raster preview, tests explicit temporary promotion, validates the manifest, removes the temporary test asset, runs strict validation and builds the game.


## Recorded technical validation and asset disposition

On 29 December 2026, [integration workflow run #4](https://github.com/spiralviral/WET-PAINT/actions/runs/52397958802) passed dependency install, pipeline safety tests, source preservation, repeated real-image vectorization with identical output hashes, browser preview render, temporary promotion and post-promotion validation, strict cleanup validation, and the WET-PAINT production build.

The Saltline Underdrains `illustration` trace produced a 1,589,819-byte SVG (7,371 paths / 1,139 groups). Visual inspection found it too dense and tonally flattened relative to the original painterly raster. It was rejected for runtime use. No production asset was promoted and the committed manifest remains empty.


## Final integration re-verification

After the root and isolated npm lockfiles were committed, the integration art workflow was re-run with `npm ci` for both the game and VTracer subpackage: [run #52432612609](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612609). It passed the five safety tests, strict manifest validation, repeated conversion hash comparison, immutable-source hash comparison, browser preview, temporary `validation-test-only` promotion/cleanup, added-source 500-line audit and production build. The representative Saltline vector remains rejected; the runtime manifest remains empty.

Studio's dependency lock and full tool matrix also passed on [run #52432751721](https://github.com/spiralviral/WET-PAINT/actions/runs/52432751721). The game-only lockfile verification passed on [run #52432612633](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612633).
