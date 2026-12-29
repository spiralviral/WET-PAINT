# Final Game Verification — WET-PAINT integration

**Snapshot:** 29 December 2026  
**Branch:** `integration/studio-monorepo`  
**Disposition:** Automated engineering checks pass; product-release sign-off remains open.

## Game workflow

[Run #52432612633](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612633) passed on Node 22 using the committed root npm lockfile.

Exact commands:
- `npm ci --legacy-peer-deps --no-audit --no-fund`
- `npm run lint`
- `npm test` — **93/93 passed**
- `npm run build)
- `node scripts/studio-migration/audit-added-source-line-limits.mjs` — no newly added source file over 500 lines.

Tests cover Chapter 1–5 systems, seeded variation, drain rescue, gallery, Okoye duel, betrayal queue, story routing, endings, JSON save/reload and v1 migration/RNG preservation. A fixed-seed engine-level path traverses drain rescue, gallery, betrayals and duel. It is not an uninterrupted UI campaign.

## Studio workflow

[Run #52432751721](https://github.com/spiralviral/WET-PAINT/actions/runs/52432751721) passed:
- Isolated Studio install: `npm ci --legacy-peer-deps --no-audit --no-fund` in `tools/wet-paint-studio/`.
- Root install: `npm ci --legacy-peer-deps --no-audit --no-fund`.
- `npm test`, `npm run lint`, `npm run build` in Studio.
- Game `npm test`, `npm run lint`, `npm run build`.
- Studio line check over 71 source files; no violations.
- Repository added-source line audit; no newly added module above 500 lines.
- Chromium browser smoke at 1440×1000 and 390×844: 64 map cells at both sizes, no horizontal overflow and no console errors. Scene Art source import reopened target `saltline-underdrains` with zero elements.

Studio automated checks cover Scene Art persistence/reopen/vector operations/SVG serialization, map dimensions/cells/IDs/provenance, Saltline layout parity, candidate file hashes, Game Pack/source compatibility, backup staleness and canon-sync comparisons.

## VTracer workflow

[Run #52432612609](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612609) passed:
- `npm ci --legacy-peer-deps --no-audit --no-fund`
- `npm ci --prefix tools/art-pipeline --no-audit --no-fund`
- `npm test --prefix tools/art-pipeline` — 5/5.
- `npm run art:validate`.
- Two matching `npm run art:vectorize` conversions of the immutable 1344×756 Saltline source.
- Source SHA-256 before/after; SVG structure; candidate preview; test-only promotion, validation and cleanup; game build.

Trace: 1,589,819 bytes, 7,371 paths and 1,139 groups. It was reproducible but flattened painterly tone, so it was rejected. It is not a runtime asset. The CI preview was temporary evidence; no game-scene image was committed.

## Remaining release gates

- No uninterrupted human five-chapter UI playthrough has been performed.
- No physical-device acceptance, narrative review, audio-listening review or artwork approval is claimed.
- Scene Art document editing and SVG serialization are tested; Saltline's source is an empty scaffold. No scene PNG/SVG or screenshots were committed.
- Saltline's map is an authoring mirror. Runtime retains dedicated `DrainRescueState`; Studio terrain/objectives/interactables do not alter gameplay.
- The integration branch has main in its ancestry via merge commit `689a79a55d9da0254eb2b0cf384c6325798d6c69`; [draft PR #3](https://github.com/spiralviral/WET-PAINT/pull/3) remains unmerged.
