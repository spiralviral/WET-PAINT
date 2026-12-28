# WET-PAINT — Sequential Implementation Plan

**Baseline:** `main` at the start of the current PR  
**Working branch:** `work/ch2-5-completion`  
**Status:** Phase 0 canon is committed. Phase 2 artwork and desktop/mobile browser verification are complete. Phase 3's dedicated rising-tide encounter passed 12 rules tests, type-check, production build and desktop/mobile browser smoke. Integration with Phase 1's future seeded chase/resident variations is explicitly deferred because Phase 1 is not yet implemented.  
**Delivery rule:** Complete phases in order. Each phase ends with a reviewable commit and evidence. Do not merge or release before Phase 8 sign-off.

## Project operating contract

1. Work on `work/ch2-5-completion`; do not commit directly to `main`.
2. Preserve Chapter 1, all existing story nodes, endings, replay modes, warning scenes, save slots and combat systems unless a phase explicitly changes them.
3. Preserve internal node IDs, item IDs, flags and save keys where possible. If new saved data is needed, add a versioned, deterministic migration.
4. Keep new source files at or below 500 lines. Do not expand an already oversized module; extract a subsystem when a phase must touch one.
5. Reuse the existing RNG, grid primitives, card-duel primitives, dialogue data structures and UI patterns. Do not create parallel engines for one encounter.
6. Every phase has a narrow acceptance contract. Do not start the next phase until the current phase's tests and manual checks pass.
7a. **Commit after each phase:** deliver each completed phase as its own GitHub commit, with a phase-specific commit message, changed-file summary, acceptance checklist and test evidence. Do not combine work from two phases in one commit. Commit the phase only after its acceptance criteria pass; if a phase fails verification, keep it open and fix it before declaring it complete.
7. Do not make irreversible decisions about ending conditions, save compatibility or player-facing difficulty while coding. Record them in the Phase 8 decision register for the user's final sign-off.
9. No phase merges itself. The final PR remains draft until the user explicitly signs off.

## Canonical references and hierarchy

- `docs/WORLD_CANON.md` governs the global government, population rules, two-part human names, aliases and place names.
- `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md` governs premise, five lies, character motivations, chapter beats, mechanics and endings.
- `docs/CAMPAIGN_THEMATIC_FRAMEWORK.md` governs the thematic design process and working seed question for new narrative development. It is interpretive and subordinate to the story bible and world canon; it does not create or alter plot facts, antagonist roles, formal factions or opening events.
- `docs/PROCEDURAL_DIRECTOR.md` defines the deterministic Oracle, six-channel location details, curated city tables and telegraphed enemy-intent design to be introduced in the later phases.
- This file governs implementation order, interfaces, tests and delivery evidence.
- If the bible and source conflict, document the discrepancy and use existing playable behaviour as a temporary compatibility constraint. Do not silently rewrite plot logic to make code easier.

## Phase sequence

| Phase | Scope | Depends on | Exit artefact |
| --- | --- | --- | --- |
| 0 | World canon, two-part names and global naming consistency | Existing PR baseline | Canon files and repository-wide name audit |
| 1 | Deterministic Chapter 2–4 variation + Procedural Director foundation | Phase 0 | Typed variation schema, isolated deterministic resolver, Director contracts and tests |
| 2 | Dedicated 1-bit location artwork | Phase 0 | Six distinct scene modules and visual evidence |
| 3 | Chapter 2 rising-tide rescue encounter | Phases 1–2 | Separate drain encounter and deterministic tests |
| 4 | Chapter 4 Brant gallery encounter | Phases 1–2 | Separate gallery encounter and evidence-aware outcomes |
| 5 | Chapter 5 Marek Okoye card duel | Phase 0 | Distinct opponent deck, cadence and proof predicate |
| 6 | Individual Chapter 5 betrayal vignettes | Phase 0 | Per-companion events and safe event queue |
| 7 | Full integration, regression and release-candidate verification | Phases 1–6 | Complete test matrix and candidate build |
| 8 | Final decision review and user sign-off | Phase 7 | Signed decision record; only then consider PR readiness/merge |

Phases 3 and 4 are siblings and can reuse Phase 2 art and Phase 1's seed resolver/Director foundation, but are delivered sequentially to keep diffs reviewable. Phases 5 and 6 also remain separate so a duel regression cannot be confused with Trust/betrayal regressions.

## Procedural Director — cross-cutting design

The Ginny Di / Solo Adventurer's Toolbox inspiration is adapted as an internal game system, not a new tabletop mode. The detailed architecture, boundaries and test matrix live in [Procedural Director design](PROCEDURAL_DIRECTOR.md).

The Director will extend the existing seeded RNG, City Time, Rumours and encounter AI rather than create parallel engines. It has four related tools: a context-aware Oracle for registered unresolved questions; a six-channel d12 procedure for optional location details; curated tables for incidental NPCs, rumours and urban disruptions; and role-driven, telegraphed enemy intentions. All generated results are deterministic and persisted. Canonical plot facts, mandatory clues, character motivations and endings remain authored and protected.

---

## Phase 0 — Global world canon and two-part names

**Status:** Implemented on the working branch; pending final Phase 8 user approval.

### Goal

Replace the prior cast naming pattern with globally varied two-part names and make the single-government, all-mixed-ancestry setting consistent across every visible surface.

### Locked defaults

- The Meridian Compact is the one global government; Veyra Quay is a charter port, not a country.
- All human populations are mixed-ancestry. Names do not prove a specific racial or ethnic identity.
- Every named human has one given name plus one family name. Do not use hyphenated compound surnames.
- Pair given and family names from different global naming traditions. Do not concentrate the cast in one naming pool.
- "Random international names" means a range of established naming traditions, not randomly assigning ethnicity or identity to people.
