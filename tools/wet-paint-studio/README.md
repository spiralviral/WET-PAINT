# WET-PAINT — Scene Art Studio

A local-first scene illustration editor for producing layered, editable WET-PAINT environments. It runs as an independent Vite application inside this repository. It does not call Gemini, Google AI Studio, an image API or any paid/cloud service.

## Run locally

From the repository root:

```sh
cd tools/wet-paint-studio
npm install
npm run dev
```

Open the local address printed by Vite. Production verification:

```sh
npm test
npm run build
npm run preview
```

## Scene workflow

1. Choose a scene target loaded from `public/manifest/wet-paint-art-manifest.json`. It is copied from WET-PAINT's real `public/assets/art/manifest.json`; the adjacent metadata records its source commit, path and Git blob.
2. Set 16:9, 4:3, 1:1 or 9:16 dimensions, or enter a custom canvas size.
3. Compose with editable layers, rectangles, ellipses, paths, polygons and text. Add layers; select, hide or lock them; move objects between layers in the inspector.
4. Add reusable grouped archways, warehouses, lamps, trees and cranes. Their constituent vector shapes remain separately editable.
5. Select and drag objects, resize, group/ungroup, reorder or delete. Edit names, path data, polygon points, position, dimensions, rotation, fill, stroke, stroke width and palette colours.
6. Save to browser local storage. Download the complete editable `.sceneart.json` document, or reopen one using **Open .sceneart.json**.
7. Export SVG or 2× PNG for runtime use. Export a separate asset-package metadata JSON with target scene/story-art IDs, dimensions, output filenames and provenance.

## Source vs runtime assets

- **Editable source:** JSON keeps canvas dimensions, background, palette, ordered layers, typed vector geometry, IDs, groups, visibility/lock state and provenance.
- **Runtime exports:** SVG and PNG are generated from the editable source. Export never overwrites the source and never promotes an asset to the game manifest. Runtime promotion remains a separate review and art-pipeline step.
- **Local-first:** the app reads its local static manifest copy. Editing, persistence and export execute in the browser; no remote model or API is used.

## Verification

`npm test` covers composed-scene creation, geometry edits, ordering, grouping, deletion, save/reopen, JSON import/export, SVG dimensions and structure, safe filenames, package metadata/provenance, exact manifest sync and the 500-line file limit. `npm run build` type-checks and builds the standalone app.
