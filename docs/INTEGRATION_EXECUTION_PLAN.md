# WET-PAINT Integration Execution Plan

**Branch:** `integration/studio-monorepo`  
**Date:** 29 December 2026

## Stage 0 — Baseline and branch policy

**Complete.** Integration branch is the sole integration target; source branches remain retained; no main changes have been made.

## Stage 1 — Source/canon reconciliation

**Integrated on this branch; review pending.** Studio reads the current integration source and generates the canonical snapshots dynamically. This branch uses Story Bible 3.3 (Milo Okafor / Veyra Quay); main's earlier Story Bible 3.0 identity change is explicit in draft PR #3.

## Stage 2 — Game implementation

**Implemented; automated checks pass.** Five-chapter systems, seeded variation, isolated Director streams, drain rescue, gallery, Okoye duel, betrayal queue, ending and return routing, save compatibility and RNG boundaries are integrated.

[Game run #52432612633](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612633): npm ci, TypeScript, 93 tests and production build passed. The engine suite includes a fixed-seed path across drain, gallery, betrayals and duel; an uninterrupted full UI campaign is still unverified.

## Stage 3 — Studio migration

**Integrated; automated checks pass.** Studio lives in `tools/wet-paint-studio/`, uses its own npm lockfile and local workspace, and includes source-derived canon sync, 8×8 map editing, Scene Art, Character/Canon, Pixel Card, Miniature snapshot, Game Pack and provenance-aware backup/restore.

[Studio run #52432751721](https://github.com/spiralviral/WET-PAINT/actions/runs/52432751721): Studio and root npm ci, tests, TypeScript, builds, 71-source line check and desktop/mobile browser smoke passed.

## Stage 4 — VTracer

**Integrated and technically validated; sample trace rejected.** `tools/art-pipeline/` pins `@visioncortex/vtracer@1.1.0` with its own lockfile. [Run #52432612609](https://github.com/spiralviral/WET-PAINT/actions/runs/52432612609) passed root and isolated npm ci, 5/5 tests, repeated deterministic conversion, immutable source check, temporary promotion/cleanup, strict validation and build. The Saltline trace was rejected for visual quality and not promoted.

## Stage 5 — Saltline technical slice

**Partial / candidate only.** The package contains the actual 8×8 rescue map, authoring contract mirror, empty editable 1600×900 Scene Art scaffold, environmental direction, rubric and SHA-256 manifest. Browser tests open the map and scaffold.

No scene illustration, accepted SVG/PNG, screenshots, visual score or runtime art mapping exists. Map extensions remain Studio metadata.

## Stage 6 — History and release gates

**Git ancestry complete; release gates open.**
- Merge commit `689a79a55d9da0254eb2b0cf384c6325798d6c69` records current main as the second parent of integration; main remains unchanged.
- Draft PR #3 is open and unmerged.
- Complete uninterrupted five-chapter UI playthrough and human narrative/audio/device review.
- Produce/review Saltline art separately and obtain explicit rubric approval before promotion.

New source files remain subject to a 500-line limit. No secrets, temporary conversion outputs or rejected experiments are committed.
