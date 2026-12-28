# WET-PAINT local art pipeline

This is an authoring tool, not a game runtime dependency. The only production dependency of the tool is the pinned `@visioncortex/vtracer@1.1.0` Node/WebAssembly package. Conversion runs locally; it makes no Gemini, network or API calls. The game does not import this package.

## Install and run the tool tests

From the repository root:

```bash
npm ci --prefix tools/art-pipeline
npm test --prefix tools/art-pipeline
npm run art:validate
```

The committed `tools/art-pipeline/package-lock.json` pins the isolated dependency graph. Use `npm ci --prefix tools/art-pipeline` for reproducible installs. When deliberately updating VTracer, change the manifest and regenerate/commit the lockfile together. No Rust compiler, .NET runtime, server, API key or external conversion service is needed.

## 1. Preserve the original

Copy the unmodified PNG/JPG/GIF/BMP/WebP into `art-workbench/source/`. Keep its filename and do not overwrite it. The CLI checks that source files remain inside the source workbench and refuses symlink path components.

## 2. Generate a candidate

```bash
npm run art:vectorize -- --input art-workbench/source/saltline-underdrains.png --profile illustration
```

Profiles:

- `illustration`: colour illustration, poster preset, up to 20 colours, cutout grouping and spline curves.
- `noir`: polygon tracing with the WET-PAINT black/white/red palette.
- `lineart`: monochrome centreline tracing with adaptive thresholding.

Candidates are written to `art-workbench/generated/` alongside a `.svg.meta.json` sidecar. The sidecar records source/output SHA-256, exact vectorizer version, profile and options. Existing outputs are never overwritten unless `--force` is explicit. Candidate files are ignored by Git by default so a test conversion cannot silently enter the repository.

## 3. Inspect before approval

Open the SVG in a browser or vector editor and compare it with the original at native size and close zoom. Review joins, gaps, small text, object boundaries, lost tonal information, path count, file size and whether the image still reads at actual story-panel sizes. VTracer performs raster-to-vector tracing; it does not understand story semantics or separate objects into game-ready layers.

The CI pipeline creates a desktop PNG preview and reports SVG dimensions, byte size, path count and hashes. This is technical inspection evidence only; it is not artwork approval.

## 4. Explicit promotion

After a candidate has actually been reviewed and approved:

```bash
npm run art:promote -- --input art-workbench/generated/saltline-underdrains.illustration.svg --id saltline-underdrains --description "Saltline Underdrains scene environment"
```

Promotion verifies the candidate hash and source hash, writes the SVG and its provenance entry to `public/assets/art/manifest.json`, and records `approval: explicit-promotion`. It does not automatically replace or modify a scene renderer. Runtime mapping is a separate change requiring its own review and regression tests.

The `--test-only` option is reserved for CI validation. It requires an ID beginning with `test-`, marks the asset `validation-test-only`, and is rejected by normal `art:validate`. It must be removed after the temporary post-promotion validation.

## 5. Validate and build

```bash
npm run art:validate
npm run build
```

The validator checks IDs, registration, asset paths, symlink boundaries, SVG safety, hashes, descriptions, provenance and approval status. Unregistered public SVGs fail validation. Temporary test assets may be accepted only with `npm run art:validate -- --allow-test-assets`, and must then be removed before the strict validation and production build.

## Asset policy

- `art-workbench/source/`: immutable original source images.
- `art-workbench/generated/`: unapproved conversion candidates and metadata; not shipped by Vite and ignored by Git.
- `public/assets/art/`: explicitly promoted assets with provenance only.
- Existing hand-authored SVG illustrations remain authoritative until a replacement is individually reviewed and deliberately wired into a scene renderer.
- Do not promote Koru vector art or rejected stipple, dither, engraving or threshold experiments.
- Painterly atmosphere, gradients, fine texture and grain may remain raster. Use SVG for separable shapes and objects, not as an automatic replacement for a full illustration.


## Verified execution record

The integration workflow `Validate local art pipeline` passed on 29 December 2026: [run #4](https://github.com/spiralviral/WET-PAINT/actions/runs/52397958802). It completed the isolated `npm ci`, 5/5 safety tests, strict validation, two identical `illustration` conversions of the original 1344 × 756 Saltline Underdrains PNG, source-hash comparison, candidate preview render, temporary test-only promotion, validation after promotion, test cleanup, final strict validation and WET-PAINT production build.

The deterministic candidate output was 1,589,819 bytes with 7,371 paths and 1,139 groups. Inspection found that this trace loses the source's soft painterly atmosphere; **it is not approved runtime art**. The SVG and preview are retained in the downloadable CI evidence artifact only. The source SHA-256 remained unchanged and the committed runtime asset manifest remains empty.
