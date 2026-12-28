# WET-PAINT — Visual, Audio and Gameplay Production Plan

This document captures the coordinated production plan between **ChatGPT / GPT** (Visual & Audio owner) and **Google AI Studio** (Gameplay & Application owner). Both agents work against the existing story bible, preserve all existing IDs/flags/saves/endings, and integrate through agreed read-only contracts.

> **Governing rule:** AI Studio makes the game work correctly; GPT makes the game look and sound exceptional.

---

## 0. Local Baseline & Phase 0 Reconciliation Notes

Before Phase 2/3 asset generation begins, both teams must resolve these discrepancies observed during inspection of the current workspace:

1. **Workspace Git status:** This AI Studio container snapshot does not include a `.git` directory, so branch isolation (`work/aistudio-gameplay` vs `work/gpt-visual-audio` off `eef4a90e`) and PR #1 status must be managed in the GitHub repository sync workflow.
2. **Story Bible version:** The bundled file `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md` is labeled **`28 December 2026 · Version 3`**, whereas this plan references **Story Bible 3.3**. Gameplay keeps all existing IDs, flags, choices, saves, and endings intact without silent canon changes.
3. **Character & location naming mismatch:** The target asset table below mentions `Saltline Underdrains`, `Nacre Sluice Archive`, `Koru Bell Tower`, `Idris`, `Bastian`, `Yuki`, `Dr Noor`, `Lena`, and `Okoye`. The current playable code and bundled Story Bible v3 use `Salt Chawl Storm Drains`, `Sluice Archive`, `Belfry / Bellhouse`, `Kabir`, `Pillai`, `Latch`, `Asha`, `Dr. Anu`, `Zoya`, and `Registrar Prakash Sable`. **Do not generate renamed assets or alter code IDs until Phase 0 locks the canonical name mapping.**
4. **Offline / no-API template leftovers:** Zero runtime API or network calls exist in `src/` or `index.html`. However, `package.json` still lists unused `@google/genai`, `express`, `dotenv`, and `@types/express`, `.env.example` still contains `GEMINI_API_KEY` and `APP_URL`, and `metadata.json` still includes `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`. Removal requires explicit approval.
5. **Gameplay-to-Presentation Bridge:** `src/game/presentationBridge.ts` defines a pure, read-only `PresentationStateSnapshot` derived strictly from `GameState` (zero mutation, zero RNG consumption). `src/game/betrayalLogic.ts` unifies Chapter 5 betrayal win-back rolls with `alignmentLogic.ts`.
6. **Oversized legacy modules (do not expand unnecessarily):** `src/data/chapters2to5.ts` (1780), `src/components/SideLedgerModal.tsx` (1543), `src/game/engine.ts` (1471), `src/game/sound.ts` (1301 — GPT to split), `src/App.tsx` (1259), `src/game/extraCombatEngine.ts` (1167), `src/components/Portraits.tsx` (871), `src/components/CombatView.tsx` (735), `src/components/SceneArt.tsx` (596), `src/game/alignmentLogic.ts` (546). All new modules remain under 500 lines.

---

## 1. The Production Phases

### Phase 0 — Shared production contract (Both)
- Freeze the current WET-PAINT baseline at `eef4a90e`.
- Create a complete scene-to-art asset manifest (reconciling naming table above).
- Define visual and audio interfaces for the game (`PresentationStateSnapshot` in `src/game/presentationBridge.ts`).
- Agree on file ownership and independent development branches (`work/aistudio-gameplay`, `work/gpt-visual-audio`).
- Preserve the approved Story Bible and existing game mechanics.

**Exit condition:** Both agents know precisely which files and systems they own.

### Phase 1 — Gameplay integrity and reliability (Google AI Studio)
- Verify the complete story graph and all ending routes.
- Find and fix unreachable scenes and dead ends.
- Prove all combat encounters have achievable outcomes.
- Test save/load across every meaningful encounter state.
- Verify deterministic replay and save/reload continuation.
- Verify operation with no API key and no internet.
- Repair Chapter Select testing fixtures.
- Expand the tutorial to cover the complete game.

**Exit condition:** The game can be completed through the normal UI, with the five endings verified independently and no known critical save or combat defects.

### Phase 2 — New visual direction and proof of quality (GPT)
First create three complete scene illustrations:
1. Saltline Underdrains (reconcile with Salt Chawl Storm Drains).
2. Nacre Sluice Archive (reconcile with Sluice Archive).
3. Koru Bell Tower (reconcile with Bellhouse / Belfry).

Develop the visual style bible covering composition, character drawing, architecture, print texture, lighting, typography, environmental effects, and panel layouts. Test at desktop and mobile sizes, in normal black/white/red and special colour-bleed states.

**Exit condition:** Three illustrations establish a consistent, significantly higher visual quality bar before full asset production begins.

### Phase 3 — Visual rendering system and illustration production (GPT)
Adapt selected SyntaxStep 2 techniques into WET-PAINT-owned modules (do not import all of SyntaxStep 2):
- Pinscreen relief for sculptural depth.
- Marbled ink and torn collage for memory and narrative distortion.
- Atkinson/Bayer/error-diffusion and woodcut treatments for print texture.
- Contour relief for water, terrain, and architecture.
- Layered material treatments for paper, stone, metal, and glass.

**Exit condition:** Every important playable scene has its own appropriate art, with no accidental reuse of unrelated Chapter 1 illustrations.

### Phase 4 — Audio, music and environmental treatment (GPT)
- Split `src/game/sound.ts` into focused modules rather than expanding further.
- Design chapter-specific musical identity and transitions (The City, The Investigation, The Uncanny, The Bell / Dawn).
- Create scene-specific ambience and environmental sound.
- Add interaction and combat foley.
- Connect weather, time, location, and narrative events to sound.
- Preserve offline operation, volume/mute persistence, and strict RNG isolation.

**Exit condition:** The game's soundscape changes meaningfully with location and actions.

### Phase 5 — Functional application integration (Google AI Studio)
- Connect scene IDs, location, time, weather, and events to GPT's defined visual/audio profiles using `GameState` as the single source of truth.
- Integrate character portraits, clue art, and tactical artwork.
- Complete functional tutorial and Chapter Select behaviour.
- Preserve gameplay, save, and chapter transitions.

**Exit condition:** All presentation features are driven by actual game state, not hardcoded demonstrations.

### Phase 6 — Full integration and release verification (Both)
- Manual five-chapter playthrough and five separate ending playthroughs.
- All four combat presentation and interaction packages.
- Visual coverage of every story scene.
- Audio and weather transitions across all chapters.
- Fixed-seed repeat and save/reload tests.
- No-key, offline, and network-blocked browser checks.
- Desktop/mobile, performance, and Chapter 1/save regression checks.

**Exit condition:** A documented release candidate with screenshots, gameplay evidence, test results, and a list of anything still unfinished.

---

## 2. Visual Production List (GPT-owned)

| Asset category                              | Production target |
| ------------------------------------------- | ----------------- |
| Full-bleed illustrated scene panels         | 23 (6 upgraded, 17 new) |
| New character portrait sets                 | 8 |
| Character expressions                       | 32 |
| Forensic clue illustrations                 | 10 |
| Encounter-specific visual packages          | 4 |
| Shared graphic symbols and interface assets | 1 library |
| Chapter-specific environmental treatments   | 5 profiles |

**Quality rule:** Every full-bleed panel must have authored composition, depth, lighting, and an identifiable focal point. A procedural texture over a simple SVG is not a finished illustration.

---

## 3. Audio and Weather Production List (GPT-owned)

| Chapter | Environmental sound | Visual weather and atmosphere |
| --- | --- | --- |
| 1 — Room 19 | Window rain, ceiling fan, distant traffic, stairwell footsteps, Lattice Room music | Confined interiors, blinds, wet glass, harsh doorway light |
| 2 — The Refuge | Train movement, camera shutter, orchard storm, sluice water, pump machinery, cistern drips | Monsoon intensity, flooded surfaces, moving rain and waterline |
| 3 — Ninety Days | Kettle, domestic silence, clinic ventilation, clock, cinema speakers and crowd | Morning calm, sterile clinical lighting, rose-colour drug-night treatment |
| 4 — Underpainting | Harbour wind, submerged archive resonance, fluorescent hum, paper handling, gallery footsteps, tea cups | Water reflections, drifting silt, peeling mural and hard gallery shadows |
| 5 — Roll Call | Crowd murmurs, bell mechanism, rope tension, bell resonance, wind and receding rain | Monumental tower, storm at midnight, transition into dawn |

---

## 4. Repository Ownership Matrix

| System / area | GPT | Google AI Studio |
| --- | --- | --- |
| Story bible and canon | Preserve | Preserve |
| Story graph and choices | Review visual implications | Own |
| Gameplay engines | No changes | Own |
| Endings and eligibility | Presentation only | Own |
| Saves and migrations | No changes | Own |
| Seeded RNG and replay | Visual/audio substreams only | Own game RNG |
| Combat rules and AI | Encounter artwork | Own |
| Scene illustrations, portraits, clues | Own | Integrate |
| Dither and print renderer | Own | Do not rewrite |
| Weather presentation | Own | Provide actual scene state |
| Music and sound effects | Own | Call defined audio APIs |
| Tutorial and Chapter Select | Visual treatment | Functional behaviour |
| Main application routing | Provide component contracts | Own integration |
| Gameplay and browser tests | Presentation regression tests | Own game tests |
| Final acceptance | Joint | Joint |

---

## 5. Branch Arrangement

```text
work/ch2-5-completion (baseline: eef4a90e)
  ├── work/aistudio-gameplay   (Google AI Studio)
  └── work/gpt-visual-audio    (ChatGPT)
```

Integrate reviewed changes back into `work/ch2-5-completion`. PR #1 remains draft and unmerged. Neither agent commits directly to `main`.

---

## 6. Non-Negotiable Integration Rules

1. **One source of truth for game state** (`GameState` → read-only snapshot).
2. **Independent randomness** (visual/audio randomness never touches `state.rng`).
3. **No external runtime assets** (100% offline, packaged locally).
4. **No accidental style drift** (hard `#000000` / `#FFFFFF` / `#E01616` identity).
5. **No dependency escalation** (no importing full SyntaxStep 2; no unapproved packages).
6. **No giant files** (new source files stay below 500 lines).
7. **No silent canon changes** (art/sound never invent facts, motivations, or factions).

---

## 7. Definition of Finished

1. Every important scene has its own correct illustration.
2. Characters are recognisable and expressions reflect narrative states.
3. Clues and evidence have dedicated artwork.
4. All four combat encounters have distinct visual identities.
5. Weather and environmental effects change with location and story.
6. Each chapter has a recognisable musical and ambient identity.
7. Sound effects reinforce actual gameplay events.
8. All five endings look and sound meaningfully different.
9. Complete game works offline, repeats with the same seed, and preserves saves.
10. Five-chapter campaign passes a complete manual playthrough.
