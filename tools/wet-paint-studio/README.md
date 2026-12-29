# Wet Paint Studio

Standalone local-first authoring and canon workbench for spiralviral/WET-PAINT. Run from this directory with the isolated package and lockfile. No remote model service, API key or cloud backend is required.

## Install and run

```bash
npm ci --legacy-peer-deps
npm run dev
```

Run verification/build:

```bash
npm test
npm run lint
npm run build
```

## Canon sync

The monorepo integration workflow reads the current WET-PAINT integration tree, computes SHA-256 hashes and UTF-8 byte lengths, updates byte-for-byte read-only source snapshots and structured canon JSON, and generates `currentSource.ts` plus `source-sync-report.json`. The report detects additions, removals, changed content, missing/stale snapshots, digest mismatches and invalid ArtId/scene-target references. The generator writes only inside Studio; it never modifies game source.

## Asset workflow

Exports carry stable candidate IDs and source commit/manifest provenance. Candidate exports never edit the root art manifest or become accepted merely because export succeeds. Original Gemini images remain immutable references; rejected Koru vector and dither/stipple/engraving/threshold treatments remain outside runtime assets.

See `docs/ROADMAP.md` for current tool support and limitations. Miniature Studio currently exports PNG snapshots only, not GLB/GLTF.
