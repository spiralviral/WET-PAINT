# WET-PAINT — Visual, Audio and Gameplay Production Plan

**Governing rule:** Google AI Studio owns gameplay correctness and application integration. GPT owns visual direction, illustration, weather presentation and audio. Both work from the frozen WET-PAINT source baseline and integrate through reviewed contracts.

## 0. Phase 0 — Shared production contract (Both)

**Baseline:** `eef4a90e51e0dd2ba20d3a19b4bd5c8741eedc10`.

Deliverables:
- A shared source baseline and explicit branch policy.
- A verified 42-node scene-to-art manifest, including current reuse and planned asset targets.
- Documented existing visual/audio interfaces and the proposed scene-aware extensions.
- File ownership, shared-file procedure, deterministic presentation rules and offline constraints.
- Story Bible 3.3 and `docs/WORLD_CANON.md` recorded as the authorities.

The initial AI Studio attempt was committed to the wrong branch and was based on a different project tree. That commit was reversed on `main` by commit `067299da7e7c63d773b032fa77f6b6cfb0889c43`. The corrected documents are on `work/ch2-5-completion`; source code there remains unchanged from the frozen baseline.

**Exit condition:** `work/aistudio-gameplay` and `work/gpt-visual-audio` exist from the shared Phase 0 documentation head, with no source drift from `eef4a90e`, and each agent follows `docs/PHASE0_INTEGRATION_CONTRACT.md`.

## 1. Phase 1 — Gameplay integrity and reliability (Google AI Studio)

Scope:
- Audit the full story graph, conditional choices, dynamic transitions and all endings from normal progression.
- Fix dead ends, invalid branches and incomplete return paths without changing canon.
- Prove each combat package has a fair achievable route and each authored alternative works.
- Exercise save/load at meaningful story, combat, warning, rescue and duel states; verify migrations and storage failures.
- Verify deterministic replay, including save/reload continuation, without allowing presentation randomness to consume the game RNG.
- Demonstrate the shipped application works without a key and with outbound network blocked.
- Repair Chapter Select with typed, explicit test fixtures that do not alter normal saves or weaken ending rules.
- Expand tutorial coverage of the actual mechanics and chapter-specific systems.
- Keep changes inside the AI Studio ownership list. Do not edit GPT-owned art/audio implementation files except to consume an agreed API.

**Exit condition:** normal UI playthroughs reach every authored ending; no known critical story, save, combat or offline defect remains; evidence is recorded.

## 2. Phase 2 — Visual direction and quality proof (GPT)

Create three complete visual proofs before scaling production:
1. Saltline Underdrains — `ch2_grid_chase`.
2. Nacre Sluice Archive — `ch4_sluice_archive`.
3. Koru Bell Tower — `ch5_final_fights`.

The first three scene proofs are authored SVG composition drafts. Before scaling to all 23 panels, benchmark a hybrid offline asset pipeline: reusable Blender location geometry → high-resolution lossless PNG render → exact final-size downscale before dithering → compare Atkinson, Floyd–Steinberg and Bayer variants → lossless PNG export. Use `didder` as an optional local authoring CLI, not a shipped/runtime dependency; evaluate its GPL-3.0 license before any redistribution. Do not add image-processing dependencies to the game. The decision is recorded in `docs/PHASE2_VISUAL_DIRECTION.md`.

Develop a visual style bible covering:
- Composition, focal hierarchy, camera distance, foreground/middle/background depth and panel rhythm.
- Character drawing, silhouette, anatomy, pose, expression and consistent portrait identity.
- Architecture and location-specific visual storytelling, including civic, industrial and domestic spaces.
- Printmaking, dither, contour, material and surface techniques.
- Lighting, rain, water, glass, smoke, ink, atmospheric perspective and colour bleed.
- Typography: title lettering, dialogue, narration, captions, evidence labels and readable hierarchy.
- Panel layouts: full-bleed story panels, portrait pairings, clue insets, combat/map panels and interface framing.
- Desktop and mobile composition/cropping, tested at real viewport sizes rather than only in an image editor.
- Every proof in the normal black/white/red state and the relevant special colour-bleed states, preserving the canon meaning of each colour.

The visual system remains rooted in hard black/white/red noir. The accent colour and existing special bleed palettes retain their narrative meaning. Selected SyntaxStep 2 ideas may be reimplemented in compact WET-PAINT-owned code; do not import the full engine, audio reactivity or its broad style catalogue.

### Optional map, research and presentation references

These tools are optional authoring/research aids. They are not dependencies, runtime services or sources of WET-PAINT canon.

- **[Inkarnate](https://inkarnate.com/)** — use only when a quick city, regional, interior or encounter-map blockout helps clarify spatial relationships. It is an online tool, not an offline renderer. Its free plan is personal-use only; commercial use of maps made with Inkarnate assets requires the Studio commercial licence. Do not extract or reuse individual Inkarnate assets in the game. Treat exported maps as temporary composition references unless the required commercial licence is confirmed.
- **[Dungeon Mapper](https://www.dungeonmapper.io/)** — study grid layout, fog-of-war reveals, tiling and monochrome/ink-saving map exports. Useful for the drain, archive and bell-tower encounter layouts; not a replacement for cinematic scene illustrations.
- **[Auto Roll Tables](https://autorolltables.github.io/)** — inspect its nested/sub-table composition and map-generation ideas for brainstorming location details and environmental variation. Its community-authored results are reference prompts only: do not copy table text or import its random output as game content. Any production/gameplay variation must be explicitly authored, canon-safe and, when used in-game, driven by the game-owned seeded RNG.
- **[DocGoblin](https://www.docgoblin.com/)** — optional offline search across locally owned PDF/EPUB design references, rulebooks and visual research. Search is a research workflow, not a content import mechanism.
- **[Hero's Diary](https://heros-diary.com/)** — inspect compact character-sheet, status and dated-journal hierarchy as a UX reference only. It is a D&D 5e sheet; WET-PAINT's existing ledger and game-state model remain authoritative.
- **[Instant Armory](https://trapstreetstudios.com/InstantArmory/)** — inspect equipment-card hierarchy and compact item presentation as a reference for WET-PAINT relic/evidence cards. Recreate the presentation with original WET-PAINT artwork; do not reuse its art, item designs or templates.

**Exit condition:** all three illustrations establish a consistent, substantially higher quality bar; their composition and readability pass at desktop and mobile sizes in normal black/white/red and relevant special colour-bleed states; and the visual style bible is reviewed. Do not produce the full asset collection before this is accepted.

## 3. Phase 3 — Visual renderer and illustration production (GPT)

Once the proof direction is approved:
- Build the compact print-rendering toolkit: selected pinscreen relief, marbled ink, torn collage, Atkinson/Bayer/error diffusion, woodcut/halftone and contour/depth techniques.
- Deliver the 23 full-bleed panel target recorded in `docs/PHASE0_ASSET_MANIFEST.md` (six upgrades and seventeen new compositions).
- Produce eight additional portrait series at four expressions each (32 new expression drawings).
- Produce ten additional clue-inset illustrations, each mapped to actual existing evidence.
- Produce four bespoke encounter visual packages for drain rescue, Better Milo, gallery and Okoye duels.
- Create shared graphic assets for evidence, inventory, relics, combat, dialogue and interface framing.
- Add environmental treatments for rain on glass, monsoon, rail lights, fans, water, underwater silt, paper, ink, bell vibration and dawn.
- Keep all new source modules below 500 lines. Split existing large renderer/portrait modules before extending them.

Optional production references:
- Use Inkarnate and Dungeon Mapper exports, when useful, as temporary spatial blockouts or camera/layout guides only. Confirm commercial rights before any exported map appears in a commercial build; do not extract individual marketplace/library assets.
- Use Instant Armory and Hero's Diary only to study information hierarchy for relic, evidence, inventory and status cards. Rebuild the designs using WET-PAINT-owned components and original artwork.
- Auto Roll Tables may be used to prompt environmental-detail ideation, but never as a source of copied table entries, finished art direction or uncontrolled runtime randomness.
- Keep the actual renderer and batch-processing pipeline local. Blender and didder are authoring tools, not shipped runtime dependencies; evaluate all tool licences before redistribution.

**Exit condition:** each important scene has appropriate authored art; accidental reuse of unrelated Chapter 1 imagery is removed without changing story logic or node IDs.

## 4. Phase 4 — Music, ambience, weather and foley (GPT)

Refactor the existing 1,074-line `src/game/sound.ts` into focused modules under `src/game/audio/**` before adding substantial systems. Preserve the existing public methods, mood values, volume channels, local persistence and first-gesture AudioContext unlock.

Build:
- Five chapter-specific sound identities and transition arcs.
- Location-specific ambience (rail, orchard, sluice, cistern, clinic, cinema, archive, gallery, veranda, belfry and seawall).
- Weather intensity and transitions connected to scene profiles.
- Scene-entry one-shot cues and gameplay action foley, with stable event keys to prevent duplicate playback on re-render.
- Distinct combat/duel/rescue treatments and meaningful ending transitions.
- Accessible mute, channel balance and reduced-motion behaviour.

All synthesis and assets remain local and offline. Audio randomness stays separate from the gameplay RNG.

### Optional audio-production and QA workflow references

These support the production process only; none is part of the shipped audio engine.

- **[Touch Portal](https://www.touchportal.com/)** — optional external macro deck for repeatable manual audio QA: launch the local build, open test notes and invoke existing test controls while checking location profiles, transitions, mute and foley. It must not become a runtime dependency or a required way to operate the game. The free tier is limited to an 8-button grid and two pages.
- **[Syncthing](https://syncthing.net/)** — optional synchronization of a separate folder containing audio references, review exports, stems and production notes. Never synchronize the active Git worktree/repository: concurrent modifications can create conflict copies. Git remains the source-control mechanism; keep backups.
- **[DocGoblin](https://www.docgoblin.com/)** — optional offline search across locally owned sound-design and music-reference PDFs/EPUBs. Use research to inform original compositions; do not copy protected scores, recordings or text into the game.

**Exit condition:** the soundscape changes with actual chapter, location, weather, scene entry and action; no API, network, cloud or downloaded runtime assets are required.

## 5. Phase 5 — Functional application integration (Google AI Studio)

- Connect actual `GameState` and `StoryNode` values to GPT's agreed read-only visual context and scene profile.
- Wire scene art, portraits and clue inset keys to stable canonical node/character/evidence IDs.
- Call scene audio profile changes on real node/encounter transitions, not arbitrary re-renders.
- Trigger action foley only when the corresponding game action resolves.
- Mount and integrate encounter presentation packages while retaining the existing combat rules, choices, telegraphs, exits and save shape.
- Keep Chapter Select, tutorial, save/load and routing functional.
- Add no dependency or runtime network access.

AI Studio owns `App.tsx`, data/type mappings and the functional integration. GPT supplies components, assets, visual/audio profile modules and their documented public APIs.

**Exit condition:** presentation is driven by actual saved game state and game events, not hardcoded demonstrations or visual-only assumptions.

## 6. Phase 6 — Full integration and release verification (Both)

Required evidence:
- An uninterrupted normal five-chapter manual playthrough.
- Five separate complete UI routes to the five endings, plus the Lodger epilogue.
- All five encounter presentations exercised through normal gameplay or an explicitly marked test fixture.
- Visual coverage of every story node and all ending scenes at desktop and mobile sizes.
- Audio/weather profile and transition coverage across all chapters.
- Fixed-seed replay equality and save/reload continuation checks.
- No-key, outbound-network-blocked verification.
- Chapter 1, existing saves, migrations, replay modes, Chapter Select and tutorial regressions.
- Browser console, accessibility, reduced-motion, mobile overflow and performance checks.
- A list of known limitations; nothing is declared complete solely because a unit test passes.

**Exit condition:** documented release candidate and user review. PR #1 remains draft/unmerged until separate final approval.

## 7. Branch arrangement and integration order

```text
work/ch2-5-completion
  (source baseline eef4a90e + shared Phase 0 docs)
    ├── work/aistudio-gameplay
    │     Phases 1 and 5
    └── work/gpt-visual-audio
          Phases 2, 3 and 4

Reviewed agent changes → work/ch2-5-completion → PR #1 (still draft)
```

Phases 1 and 2 can proceed in parallel after Phase 0 branch verification. Phase 3 and Phase 4 follow visual direction approval and may progress in parallel once their module contracts are stable. Phase 5 starts after the presentation APIs and gameplay state mapping are agreed. Phase 6 is joint.

Do not ask both agents to edit shared files simultaneously. Integrate small reviewed commits, run tests after every merge and preserve the 500-line limit for new source files.

## 8. Definition of finished

1. Every key scene has the correct authored illustration and visual continuity.
2. Characters are recognisable and their expressions reflect actual story states.
3. Clues have evidence-specific illustrations.
4. All encounters have their own visual identity without changing encounter rules.
5. Weather, time, place and narrative shifts are visible.
6. Each chapter has a recognisable musical and ambient identity.
7. Foley reinforces real player actions and scene changes.
8. All five endings look and sound distinct.
9. The game remains deterministic, save-compatible, local-first and offline.
10. A normal manual campaign and five separate ending routes have been completed and recorded.

## Authority and change control

The Phase 0 integration contract and asset manifest govern ownership and mapping. Story Bible 3.3 and `docs/WORLD_CANON.md` govern narrative canon. If either agent finds a mismatch, stop the affected asset or code mapping and ask for a canon decision; do not resolve it by inventing or silently renaming content.
