# Final Game Verification — WET-PAINT integration

**Snapshot:** 29 December 2026  
**Branch:** `integration/studio-monorepo`  
**Disposition:** Automated engineering checks pass; release approval remains open.

## Game workflow

[Run #52431267708](https://github.com/spiralviral/WET-PAINT/actions/runs/52431267708) passed on Node 22.

Exact commands:
- `npm install --legacy-peer-deps --no-package-lock --no-audit --no-fund`
- `npm run lint`
- `npm test` — **93/93 passed**
- `npm run build` — passed.

Coverage includes Chapter 1–5 systems, seeded variation, drain rescue, gallery, Okoye duel, betrayal queue, story return routing, endings, save/reload, v1 migration and RNG preservation. A fixed-seed engine-level integration path traverses drain rescue, gallery, betrayals and duel. It is not a complete UI campaign playthrough.

## Studio workflow

[Run #52431267740](https://github.com/spiralviral/WET-PAINT/actions/runs/52431267740) passed:
- Studio tests, TypeScript check and production build.
- Scene Art editing, persistence/reopen, vector operations, SVG structure and export-dimension tests.
- Map dimensions/cells/IDs/provenance, Saltline map parity and manifest hash tests.
- Game Pack/source provenance, stale backup rejection and canon-sync comparison tests.
- Chromium smoke at 1440×1000 and 390×844: 64 map cells at both sizes, no horizontal overflow or browser-console errors.
- Scene Art JSON reopened at target `saltline-underdrains`; zero elements, as expected for this empty scaffold.

## VTracer workflow

[Run #52397958802](https://github.com/spiralviral/WET-PAINT/actions/runs/52397958802) passed:
- `npm ci --prefix tools/art-pipeline`
- `npm test --prefix tools/art-pipeline` — 5/5.
- `npm run art:validate`.
- Two identical `npm run art:vectorize` conversions of the unchanged 1344×756 Saltline source.
- SHA-256 before/after check, SVG structure review, browser candidate preview, temporary test-only promotion, cleanup, strict validation and game build.

Trace: 1,589,819 bytes, 7,371 paths, 1,139 groups. It was reproducible but flattened painterly tone and was rejected. Nothing was promoted or committed as game art.

## Not verified / remaining release gates

- No uninterrupted human five-chapter UI playthrough has been performed.
- No physical-device, narrative, audio-listening or human artwork approval is claimed.
- Scene Art supports editable vector documents and tested SVG serialization. Saltline's document is intentionally empty; no scene illustration, SVG/PNG output or screenshot was created.
- Saltline map data is an authoring parity mirror. Runtime retains the dedicated `DrainRescueState`; Studio extension metadata does not change game mechanics.
- Main and integration ancestry must still be reconciled on the integration branch; green CI does not satisfy that Git-history review.

Do not promote Saltline or claim release sign-off from these automated checks.
