# Wet Paint Studio

Standalone local-first authoring and canon workbench for spiralviral/WET-PAINT. It runs from this folder with its own package and dependencies; no remote model service or API key is required.

## Run locally

    npm ci --legacy-peer-deps
    npm run dev
    npm test
    npm run build

## Canon sync

The monorepo integration workflow checks out the current WET-PAINT integration tree, scans game source files, computes SHA-256 and UTF-8 byte-length entries, updates byte-for-byte read-only source snapshots and structured canon JSON, copies Story Bible / World Canon / the actual art manifest, and generates currentSource.ts plus source-sync-report.json. The report detects additions, removals, content changes, missing/stale snapshots, digest mismatches and invalid ArtId / scene-target references. No write operation targets game source.

## Asset workflow

All asset exports carry stable candidate IDs and source commit/manifest provenance. Candidate exports never edit the root art manifest or become accepted merely because export succeeds. Original Gemini images remain immutable references; rejected Koru vector and dither/stipple/engraving/threshold tests remain non-runtime.

See docs/ROADMAP.md for current tool support and explicit limitations. Miniature Studio currently exports PNG snapshots only, not GLB/GLTF.
