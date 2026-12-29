# WET-PAINT Integration Execution Plan

**Branch:** `integration/studio-monorepo`  
**Date:** 29 December 2026

## Stage 0 — Baseline and branch policy

**Complete.** Integration branch established; source branches retained; main untouched.

## Stage 1 — Source and canon reconciliation

**Integrated on the candidate branch; main review pending.** The integrated source uses Story Bible 3.3 (Milo Okafor / Veyra Quay); main retains Story Bible 3.0 (Milo D’Souza / Tank Bunder). Studio canon snapshots are generated from the current integration source. Review this story difference in the draft PR before any merge to main.

## Stage 2 — Game implementation

**Implemented; automated checks pass.** Five-chapter game systems, seeded variation, isolated Director streams, drain rescue, gallery, Okoye duel, betrayal queue, endings, return routing, save compatibility and RNG boundaries are integrated.

Evidence: [run #52431267708](https://github.com/spiralviral/WET-PAINT/actions/runs/52431267708), TypeScript + 93 tests + production build passed. This does not replace an uninterrupted five-chapter UI playthrough.

## Stage 3 — Studio migration

**Integrated; automated checks pass.** Studio is under `tools/wet-paint-studio/`, with local persistence, source-derived canon sync, 8×8 encounter editing, Scene Art vector source, Character/Canon tools, Pixel Card, Miniature snapshot, Game Pack and stale backup guards.

Evidence: [run #52431267740](https://github.com/spiralviral/WET-PAINT/actions/runs/52431267740), tests + TypeScript + production build + Chromium desktop/mobile smoke passed. Miniature supports PNG snapshots only, not GLB/GLTF.

## Stage 4 — VTracer

**Integrated and technically validated; sample art rejected.** The isolated `tools/art-pipeline/` pins `@visioncortex/vtracer@1.1.0`. [Run #52397958802](https://github.com/spiralviral/WET-PAINT/actions/runs/52397958802) passed install, 5/5 tests, strict validation, deterministic double conversion, immutable source hash check, preview, temporary promotion/cleanup and game build. The 7,371-path Saltline vector trace flattened painterly tone and was rejected. No conversion was promoted.

## Stage 5 — Saltline technical slice

**Partial / candidate only.** Package includes a game-derived editable 8×8 map, parity mirror export, empty editable 1600×900 Scene Art scaffold, written environment direction, visual rubric and hash manifest. Browser smoke validates the map and opens the scaffold.

No scene illustration, SVG/PNG output, screenshot evidence, visual score, renderer mapping or human approval exists. Map extension data is not runtime game logic.

## Stage 6 — Final repository and release gates

**Automated CI passes; review gates remain open.**
- Complete history ancestry reconciliation on this integration branch only.
- Keep the integration PR draft and unmerged.
- Run an uninterrupted five-chapter UI campaign and complete human narrative/audio/device review.
- Create/review Saltline artwork separately, then score the rubric and obtain explicit approval before manifest promotion.

New source files must remain at or below 500 lines. No secrets, temporary conversion outputs, caches or rejected art experiments belong in the repository.
