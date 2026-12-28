# Phase 0 — Shared Production Contract & Baseline Freeze

This contract locks file ownership, integration interfaces, randomness rules, and the current codebase baseline before parallel Phase 1 (Google AI Studio) and Phase 2–4 (GPT) work begins.

---

## 1. Frozen Baseline Snapshot

- **Container note:** This AI Studio snapshot has no `.git` directory; GitHub branch creation (`work/aistudio-gameplay`, `work/gpt-visual-audio` off `work/ch2-5-completion` at `eef4a90e`) and keeping PR #1 draft/unmerged must be verified on the GitHub remote.
- **Game version:** `GAME_VERSION = 2` (`src/data/rules.ts`), saves stored under `wet_paint_saves_v2` with automatic transparent migration from `wet_paint_saves_v1`.
- **Story Bible file:** `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md` (`28 December 2026 · Version 3`).
- **Offline status:** Zero runtime network or API calls in `src/` or `index.html`.
- **Unapproved template leftovers (tracked, untouched):** `package.json` still lists `@google/genai`, `express`, `dotenv`, `@types/express`; `.env.example` contains `GEMINI_API_KEY` / `APP_URL`; `metadata.json` contains `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`.

### Baseline File Inventory (Lines)

| File | Lines | Owner | Size Status |
| --- | ---: | --- | --- |
| `src/data/chapters2to5.ts` | 1780 | AI Studio | Legacy oversized — do not expand |
| `src/components/SideLedgerModal.tsx` | 1543 | Shared (UI / logic) | Legacy oversized — extract if editing |
| `src/game/engine.ts` | 1479 | AI Studio | Legacy oversized — minimal surgical edits |
| `src/game/sound.ts` | 1301 | GPT | Legacy oversized — split in Phase 4 |
| `src/App.tsx` | 1218 | AI Studio (integration) | Legacy oversized — minimal surgical edits |
| `src/game/extraCombatEngine.ts` | 1185 | AI Studio | Legacy oversized — minimal surgical edits |
| `src/components/Portraits.tsx` | 871 | GPT | Legacy oversized — split in Phase 3 |
| `src/components/CombatView.tsx` | 735 | Shared (rules / art) | Legacy oversized |
| `src/components/SceneArt.tsx` | 596 | GPT | Legacy oversized |
| `src/game/alignmentLogic.ts` | 546 | AI Studio | Legacy oversized |
| `src/game/chapterFixtures.ts` | 420 | AI Studio | Under 500 |
| `src/components/ChapterSceneArt.tsx` | 387 | GPT | Under 500 |
| `src/game/sceneProfiles.ts` | 355 | GPT | Under 500 |
| `src/game/storage.ts` | 254 | AI Studio | Under 500 |
| `src/components/DitherCanvas.tsx` | 221 | GPT | Under 500 |
| `src/game/presentationBridge.ts` | 164 | AI Studio (contract) | Under 500 |
| `src/game/betrayalLogic.ts` | 97 | AI Studio | Under 500 |

---

## 2. Strict File Ownership Matrix

### Google AI Studio Owns (Gameplay & Application)
- `src/game/engine.ts`, `src/game/extraCombatEngine.ts`, `src/game/alignmentLogic.ts`, `src/game/betrayalLogic.ts`
- `src/game/companionLogic.ts`, `src/game/canvasesLogic.ts`, `src/game/cityTimeLogic.ts`, `src/game/relicsLogic.ts`, `src/game/rumoursLogic.ts`, `src/game/thirtiethNameLogic.ts`
- `src/game/rng.ts`, `src/game/storage.ts`, `src/game/chapterFixtures.ts`, `src/game/presentationBridge.ts`
- `src/data/story.ts`, `src/data/chapter1Extended.ts`, `src/data/chapters2to5.ts`, `src/data/chapterSeedVariations.ts`
- `src/data/endings.ts`, `src/data/replayModes.ts`, `src/data/rules.ts`, `src/data/companions.ts`, `src/data/characters.ts`, `src/data/encounters.ts`, `src/data/encountersData.ts`, `src/data/itemsAndScars.ts`, `src/data/alignmentAndJournal.ts`, `src/data/canvases.ts`, `src/data/cityTime.ts`, `src/data/relics.ts`, `src/data/rumours.ts`, `src/data/thirtiethName.ts`
- `src/types/game.ts`
- Functional behavior of `src/components/ChapterSelectModal.tsx`, `src/components/TutorialModal.tsx`, `src/components/SaveLoadModal.tsx`, and routing in `src/App.tsx`

### GPT Owns (Visuals, Weather & Audio)
- `src/components/SceneArt.tsx`, `src/components/ChapterSceneArt.tsx`, `src/components/Portraits.tsx`, `src/components/DitherCanvas.tsx`
- `src/components/AudioMixerModal.tsx`
- `src/game/sound.ts` (and future split modules under `src/game/audio/`)
- `src/game/sceneProfiles.ts`, `src/game/nightBleed.ts`
- Visual styling, print textures, weather layers, keyframes, and typography in `src/index.css`

### Shared (Coordinate Before Editing)
- `src/components/StoryView.tsx`, `src/components/CombatView.tsx`, `src/components/GridCombatView.tsx`, `src/components/CardDuelView.tsx`, `src/components/SummaryView.tsx`, `src/components/TitleScreen.tsx`, `src/components/SideLedgerModal.tsx`
- `docs/VISUAL_AUDIO_AND_AI_STUDIO_PRODUCTION_PLAN.md`, `docs/PHASE0_ASSET_MANIFEST.md`, `docs/PHASE0_INTEGRATION_CONTRACT.md`

---

## 3. Visual & Audio Integration Interface

### A. Read-Only Gameplay Snapshot (`src/game/presentationBridge.ts`)
GPT presentation modules consume `PresentationStateSnapshot = buildPresentationSnapshot(state)`:
- **Scene identity:** `screen`, `chapter`, `day`, `timeOfDay`, `clockLabel`, `location`, `nodeId`
- **Encounter identity:** `kind` (`'none' | 'police_menu' | 'grid' | 'card_duel'`), `encounterId` (`'ch1_police_fight' | 'ch2_drain_chase' | 'ch4_brant_gallery' | 'test_grid_gallery' | 'test_card_better_milo' | 'ch5_sable_duel' | null`), `variant`, `opponentId`, `round`, `waterRow`, `enemyResolve`, `playerResolve`, `inRescue`
- **Narrative state:** `seed`, `replayMode`, `composure`, `maxComposure`, `debt`, `witnesses`, `scarCount`, `unconfessedLies`, `activeEndingId`, `forcedBetterMan`, `thirtiethNameRestored`, `pendingWarningCompanion`, `lastOutcome`, `companionTrust`, `companionStatus`
- **Visual RNG isolation:** `visualSeedKey = "${seed}:${chapter}:${nodeId}"` — presentation code hashes this string locally and **never** calls `src/game/rng.ts`.

### B. Event-Driven Audio API Contract (Called by `App.tsx`)
GPT preserves or adapts these entry points when splitting `src/game/sound.ts`:
- `sound.ensureStarted()` — unlock Web Audio on first user gesture.
- `sound.setSceneMood(mood, fadeSeconds)` — smooth bed crossfade (`'jazz' | 'investigation' | 'magic' | 'dread'`, extendable in Phase 4).
- `sound.setWeatherIntensity(intensity01, fadeSeconds)` — continuous rain/gale intensity driven from scene profile.
- `sound.playSceneFoley(cue)` — one-shot scene entry cue (`train_horn`, `coins`, `frogs`, `clinic_hum`, `shutter`, `brush_tear`, `teacup`, `stamp`, `bolt`, `bell_toll`, `water_slosh`, `thunder`).
- Action SFX: `click()`, `footsteps(count, surface)`, `dice()`, `hit()`, `scar()`, `magic()`, `save()`, `success()`.
- Persistence: mute toggle, per-channel volumes, and `reducedMotion` stored locally under `wet_paint_audio_v1`.

---

## 4. Non-Negotiable Rules & Phase 0 Exit Checklist

- [x] Baseline code snapshot, line counts, and offline status documented.
- [x] Complete 41-node scene-to-art & audio manifest generated from live code (`docs/PHASE0_ASSET_MANIFEST.md`).
- [x] Read-only `PresentationStateSnapshot` contract implemented (`src/game/presentationBridge.ts`, zero RNG mutation).
- [x] File ownership matrix and audio/visual API contracts locked.
- [x] Reused Ch. 1 art slots flagged for Phase 3 replacement (`ch2_confession`, `ch2_interlude_philo`, `ch3_confession`, `ch3_interlude_better_milo`, `ch4_interlude_sable`, `ch5_interlude_biscuit`, `ch5_choose_ending`).
- [ ] **Open sign-off:** Confirm Story Bible version (`v3` vs `v3.3`) and canonical name mapping (Section 5 of `PHASE0_ASSET_MANIFEST.md`).
- [ ] **Open sign-off:** Approve or defer removal of unused `package.json` / `.env.example` / `metadata.json` leftovers.
- [ ] **Open sign-off:** Create `work/aistudio-gameplay` and `work/gpt-visual-audio` branches on GitHub remote off `eef4a90e`.
