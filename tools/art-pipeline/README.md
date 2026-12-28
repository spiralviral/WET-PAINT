# WET-PAINT local art pipeline

This is an authoring tool, not a game runtime dependency. It runs locally, makes no network/API calls during conversion, and does not modify the original image.

## Install once

From the repository root:

```bash
npm install --prefix tools/art-pipeline
```

The isolated package installs the official `@visioncortex/vtracer` 1.1.0 Node/WebAssembly build. No Rust compiler, .NET runtime, server, API key or external service is needed.

## 1. Add the original image

Copy the unmodified Gemini PNG/JPG into `art-workbench/source/`. Keep the original filename and do not overwrite it with a processed version.

## 2. Generate a candidate

```bash
npm run art:vectorize -- --input art-workbench/source/saltline-underdrains.png --profile illustration
```

Profiles:

- `illustration`: colour illustration, posterisation and seam-free region grouping.
- `noir`: limited black/white/WET-PAINT red palette.
- `lineart`: monochrome centreline tracing for strokes and drawn marks.

Candidates are written to `art-workbench/generated/` alongside a `.meta.json` sidecar. The sidecar records source/output SHA-256 hashes, tool version, profile and conversion options. Existing outputs are not overwritten unless `--force` is supplied.

## 3. Review and promote

Open the candidate SVG in a browser or vector editor and compare it against the original at both normal and close zoom. Tracing is not semantic segmentation: inspect joins, gaps, text, object boundaries and path count.

After human review:

```bash
npm run art:promote -- --input art-workbench/generated/saltline-underdrains.illustration.svg --id saltline-underdrains --description "Saltline Underdrains scene environment"
```

Promotion copies the approved SVG to `public/assets/art/` and registers it in `public/assets/art/manifest.json`. The source image must still exist and its hash must match. Promotion does not automatically replace or modify a scene renderer.

## 4. Validate

```bash
npm run art:validate
npm run build
```

Validation checks manifest IDs, asset paths, SVG safety, file hashes and registration. The current scene renderer remains unchanged until the approved asset is deliberately integrated.

## Asset policy

- `art-workbench/source/`: original source images; never edit in place.
- `art-workbench/generated/`: unapproved conversion candidates and metadata; not shipped by Vite.
- `public/assets/art/`: approved runtime assets only.
- Existing hand-authored SVG illustrations remain authoritative until a replacement is reviewed and integrated.
- Painterly atmosphere, gradients, fine texture and grain may remain raster. Use SVG for separable shapes and objects, not as a conversion target by default.
- Give scene parts independent IDs only when the game needs to move, animate, recolour or interact with them.
