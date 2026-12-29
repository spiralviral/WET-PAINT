# Final Integration Audit — WET-PAINT

**Audit date:** 29 December 2026  
**Repository:** `spiralviral/WET-PAINT`  
**Working branch:** `integration/studio-monorepo`

## Result

The integration branch contains the five-chapter game implementation, local Studio, isolated VTracer authoring pipeline, source-derived canon synchronization and Saltline technical candidate package. Automated game, Studio and VTracer workflows passed. Final product acceptance is not granted.

## Verified workflow matrix

| Area | Workflow | Result |
|---|---|---|
| Game | [#52431267708](https://github.com/spiralviral/WET-PAINT/actions/runs/52431267708) | Passed |
| Studio and Saltline package | [#52431267740](https://github.com/spiralviral/WET-PAINT/actions/runs/52431267740) | Passed |
| VTracer pipeline | [#52397958802](https://github.com/spiralviral/WET-PAINT/actions/runs/52397958802) | Passed; sample trace rejected |

### Game

Exact commands at run #52431267708:
- `npm install --legacy-peer-deps --no-package-lock --no-audit --no-fund`
- `npm run lint`
- `npm test` — **93/93 passed**
- `npm run build` — passed.

Tests cover Chapter 1–5 mechanics, deterministic seeded variation, drain rescue, gallery, Okoye duel, betrayal queue, story-node routing, endings, save/reload and v1 migration. A fixed-seed engine-level path spans drain rescue, gallery, betrayal and duel; it is not an uninterrupted full UI campaign.

### Studio

Run #52431267740 passed Studio install, tests, type-check and production build. Tests exercise Scene Art persistence/reopen/vector operations/SVG structure, 8×8 map cells and contract, Saltline layout parity, asset manifest hashes, Game Pack/provenance, backups and canon sync. Chromium smoke passed at 1440×1000 and 390×844 with 64 cells, no horizontal overflow and no console errors. It reopened the empty Scene Art file at target `saltline-underdrains` (zero vector elements).

### VTracer

Run #52397958802 ran:
- `npm ci --prefix tools/art-pipeline`
- `npm test --prefix tools/art-pipeline` — 5/5.
- `npm run art:validate`.
- Two matching `npm run art:vectorize` conversions of the immutable 1344×756 Saltline original, source hash before/after, SVG structure inspection, CI preview, temporary test-only promotion, cleanup, strict validation and game build.

Output: 1,589,819 bytes; 7,371 paths; 1,139 groups; viewBox `0 0 1344 756`. The conversion is deterministic; its painterly tonal flattening was unacceptable. It remains CI evidence only and was not promoted or committed as runtime art.

## Game, Studio and asset contracts

- Root art manifest has an empty `assets` array; all scene targets remain `unproduced`.
- Saltline package is in `public/assets/art/candidates/saltline-underdrains/` with source map, contract mirror, empty editable Scene Art scaffold, environmental reference, rubric and SHA-256 manifest.
- IDs are `saltline-underdrains`, `saltline_underdrains` and `ch2_drain_rescue`.
- Original Gemini images are immutable references; none is copied into runtime assets. Koru vector and rejected dither/stipple/engraving/threshold experiments are excluded.
- Studio map is an authoring parity mirror. Game retains ownership of `DrainRescueState`, rescue actions, pursuer logic, tide and RNG. Extensions do not create runtime mechanics.

## Source-size review

Studio source-limit check enforces 500 lines or fewer. The clue-inset was split out of `SceneArt.tsx`; current SceneArt is 468 lines and StoryView is 492. A repository-level audit now checks newly added source files separately.

Known pre-existing root monoliths remain above 500 lines: `SideLedgerModal.tsx` (1,544), `src/game/engine.ts` (1,477), `src/game/sound.ts` (1,302), `src/App.tsx` (1,266), `Portraits.tsx` (872) and `CombatView.tsx` (736). They are legacy debt, not new modules introduced by this final audit; do not expand them without a split plan.

## Dependencies, setup and secret screening

Root references to `@google/genai`, Express and dotenv were absent; these dependencies, `@types/express` and unused `autoprefixer` were removed. The root package is now named `wet-paint`. The root `.env.example` contains no dummy API credentials. VTracer and Studio remain isolated subpackages.

GitHub code searches for `GoogleGenAI`, `@google/genai`, `AIza` and API/private-key/credential terms returned no indexed matches. Tracked files contain environment-example files only, not live credentials or private-key files. This is repository screening, not a guarantee about all historical Git objects.

Local setup is documented in root README. CI generates and commits root and Studio npm lockfiles before moving to `npm ci`; VTracer already has a pinned lockfile. Studio's upstream Bun lock remains for source history, while npm is the monorepo CI contract.

## History and release blockers

The content-level review of six main-only commits found 90/121 affected paths identical, 28 later integration versions, and three superseded main-only paths (standalone Scene Art workflow, ClueInsetPanel placement and old line-limit test). A history-preserving merge commit into the integration branch remains to record Git ancestry; main must remain unchanged.

Remaining gates:
1. Finish history reconciliation on the integration branch.
2. Complete uninterrupted five-chapter UI campaign.
3. Complete human narrative/audio/physical-device review.
4. Produce and review Saltline art separately; score each visual rubric criterion at least 4/5 before promotion.
5. Wire accepted scene art into runtime only after explicit approval.
6. Split legacy root monoliths when substantially refactored next.

**Disposition:** automated integration checks pass. Final release, campaign and art acceptance remain open; Saltline remains unproduced and unaccepted.
