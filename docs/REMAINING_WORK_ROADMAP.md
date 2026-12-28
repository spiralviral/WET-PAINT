# WET-PAINT — Sequential Implementation Plan

**Baseline:** `main` at the start of the current PR  
**Working branch:** `work/ch2-5-completion`  
**Status:** Phase 0 canon is committed. The story bible is Version 3.3 with the Chapter 4 Okoye tea-and-exhibition scene and Chapter 5 Order / Peace / Necessity / Grief dialogue in playable nodes. Phase 1 deterministic variations and Director foundation are implemented and verified. Phase 2 artwork and Phase 3 rising-tide rescue are implemented and browser-verified. **Phase 4 gallery encounter is implemented and validated:** five-enemy roster, role-specific saved intent telegraphs, asleep/doubled/playing-card guard states, evidence-gated arrest/talk-down, Biscuit hair-oil inspection and party-aware companion deployment. Run #102 (52308993655) passed TypeScript, all 41 tests, production build and Chapter 2/4 desktop/mobile browser smokes; artifact 18056071845. See docs/PHASE_4_GALLERY.md. **Phase 5 Okoye duel is implemented and validated:** distinct Order / Peace / Necessity / Grief deck, 7/10 Resolve start, proof-backed Truth and every-third-reply Witness loss. Run #108 (52317552694) passed TypeScript, all 52 tests, production build and Chapter 2/4/5 browser smokes; artifact 18060350163. See docs/PHASE_5_OKOYE_DUEL.md. **Phase 6 companion betrayals are implemented and validated:** five warning-first vignettes, save-safe warning/event queues, Aoife exclusion and unchanged costly-truth win-back. Run #112 (52322887339) passed TypeScript, all 66 tests, production build and Chapter 2/4/5/6 browser smokes; artifact 18062780172. See docs/PHASE_6_BETRAYALS.md. **Phase 7 automated integration matrix is implemented:** 83/83 tests, typecheck and production build passed; cross-phase coverage includes all ending conditions, Line 30, legacy migration, seed coverage, node/return integrity, Director tables/Oracle and tactical telegraphs. The continuous manual five-chapter playthrough is still outstanding and Phase 7 remains open until that is performed. See docs/PHASE_7_RELEASE_CANDIDATE.md. Phase 8 sign-off is not started.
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
- `docs/OKOYE_ANTAGONIST_POSITION.md` records a provisional, evidence-grounded argument map for Okoye's existing position, his personal offer to Milo, and the four duel cards. It is not a story-bible amendment; unresolved motive details remain open for deliberate authoring.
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
- Existing nicknames such as Latch and Aunty Mina remain aliases, not additional legal-name tokens.
- Geographic names remain stable invented toponyms from the world-canon register.

### Implementation sequence

1. Freeze the name table in `docs/WORLD_CANON.md`.
2. Update the story bible's cast, dialogue, chapter beats, possessives and part-two playable story.
3. Update data authorities: `characters.ts`, `companions.ts`, `story.ts`, `chapter1Extended.ts`, `chapters2to5.ts`, `cityTime.ts`, `encounters.ts`, `encountersData.ts`, `alignmentAndJournal.ts`, `rumours.ts`, `itemsAndScars.ts`, `replayModes.ts`, `thirtiethName.ts` and endings where referenced.
4. Update all UI surfaces: title screen, chapter selection, city map, story, summary, journal/ledger, combat panels, companion orders, scene art labels and portrait labels/notes.
5. Update accessible labels, tooltips, tutorial copy, alt text, README, metadata and roadmap.
6. Search for every retired full name, surname, possessive and nickname. Inspect every match rather than relying only on blind replacement.
7. Keep all stable internal IDs (for example `nira`, `kale`, `philo`, `ch2_pillai`, `tank_bunder`) unchanged unless a later phase adds an explicit migration.

### Acceptance criteria

- Every named human in story data and the visible UI uses the two-part canonical name or a documented alias.
- No visible hyphenated surname or leftover old full name remains.
- Aoife and Idris share the same family name as siblings.
- The cast's name components visibly draw from varied global naming traditions without asserting a one-to-one relationship between names and race.
- The population rule is explicit in the bible and world canon, but does not become repetitive exposition in character dialogue.
- A repository-wide case-insensitive search report is attached to the phase commit.

### Phase output

Updated bible, world canon, app copy and [Phase 0 name audit](NAME_AUDIT.md). No story mechanics or save schema changes. Phase 0 is committed separately from the upcoming implementation phases.

---

## Phase 1 — Deterministic seeded variation foundation

**Goal:** Put every Chapter 2–4 variant into a typed, save-safe variation model before scenes and encounters consume it.

**Implementation status:** Complete and validated on December 28, 2026. GitHub Actions run #27 (`52299992297`) on commit `7342f15b436debfcdd8bfe87dae5a5eb48bd1b01` passed TypeScript, 24 tests, production build and the desktop/mobile Chapter 2 drain browser smoke. Browser artifact: `wet-paint-browser-review` (`18052435907`). Probability tuning and broader procedural-event eligibility remain Phase 8/7 work.

### Scope

Define strongly typed, serializable fields for:

- **Chapter 2:** chase origin (Aster Station / Orison Market / Ravelin Turbine Yards); Bastian Nguyen's activity (selling / repairing / queueing); and three distinct resident rescue identities.
- **Chapter 3:** Better Milo appearance (Aoife's breakfast / Koru Bellhouse Gallery / Milo's bed); party venue (Orison Quay roofline / Aveline Barge / Serein Cinema); clinic timing (day / night).
- **Chapter 4:** Koru Bellhouse entry route (vents / sluice / front door); guard condition (asleep / doubled / playing cards); and the minute trapped in the Aster Records Hall clock.
- **Director foundation:** an isolated deterministic substream, typed/persisted Director state, registered Oracle questions, six-channel location table schema and stable visit snapshot keys. The Director is an internal rules system, not a free-text AI or new game mode.

### Implementation sequence

1. Inspect existing `SeedVariations`, `SEED_POOLS`, RNG helpers, new-game creation and save/load types.
2. Add only missing variation fields; preserve the meaning and output order of existing opening variation fields.
3. Generate all variation values through the existing deterministic RNG pipeline. Do not use `Math.random` for gameplay variation.
4. Add a small pure resolver mapping saved variation values to scene copy, location/time labels, art IDs and encounter configuration.
5. Ensure values are stored in game state at new-game creation, not re-rolled when a scene is revisited.
6. Add a migration for older saves missing fields. Derive defaults from the saved seed using a separate deterministic derivation so loading an old save does not consume or shift the live RNG stream.
7. Define a stable fallback for malformed/unknown variation values. Surface the fallback in development rather than crashing a save.
8. Add tests for same-seed equality, different-seed coverage, save/reload stability, legacy migration and invalid-field recovery.
9. Derive Director results from the game seed plus stable subsystem/context keys. Do not consume the live GameState RNG stream for Oracle, location or AI tie-break rolls.
10. Implement a registered-question Oracle with four authored result classes: Yes, Yes-but, No and No-but. Context modifiers must come only from explicit flags, evidence, location/time and present companion state.
11. Define six independent d12 location channels: pressure/threat, optional evidence/trace, environment, incidental person, object/resource and incident. Resolve to curated typed entries, not arbitrary generated prose.
12. Persist Oracle answers and location snapshots by stable event/visit ID. Repeated requests for an existing ID return the saved result rather than rerolling.
13. Keep the Phase 1 tables canon-safe and optional. Eligibility filters for future NPC/rumour/urban-disruption additions remain a later integration task; preserve the current Rumours threshold, crooked-truth, Debt and confession rules.
14. Keep the new types, tables and resolvers in separate modules under the 500-line source-file limit.

### Acceptance criteria

- The same seed produces the same complete variation object every time.
- Reloading and replaying a save preserves original variations exactly.
- Old saves load without reset, reroll or mutation of unrelated state.
- Every variation dimension changes the relevant scene or encounter setup, not merely unused metadata.
- Existing Chapter 1 variations and game RNG outcomes remain stable.
- Repeating an Oracle query or reloading a generated location snapshot never causes an extra roll, effect or journal entry.
- Director substreams cannot shift the established gameplay RNG sequence.
- Oracle and table outputs cannot create, remove or contradict a mandatory clue or canonical plot fact.

### Phase output

Typed variation schema, pure scene resolver, versioned migration, persisted Director query/snapshot contracts, isolated deterministic derivation, six curated d12 channel tables and regression tests. The current equal-width Oracle bands are provisional; Phase 8 owns final probability tuning.

---

## Phase 2 — Bespoke 1-bit location artwork

**Goal:** Give each missing location its own readable composition instead of reusing a generic room, rooftop or gallery panel.

**Verification:** Passed on December 28, 2026. GitHub Actions run #9 (`52213960366`) on commit `59a8e567c954407895c95c596945b118f9082535` completed TypeScript check, production build, browser rendering assertions, desktop and 390px mobile captures, four full-intensity desktop bleed palette checks, mobile mushrooms bleed check, no page/console errors and no horizontal mobile overflow. Uploaded artifact: `phase-2-artwork-review` (`18016459632`). The downloaded screenshots were manually inspected; all six location compositions remain distinct and readable, with the Saltline residents/stairs, archive gate-order focal point and Koru tower route visible.

**Status:** Complete. Six bespoke SVG scene modules and six story mappings are committed; full-frame dither/bleed overlay works over the opaque art; legacy Chapter 1 artwork remains in `LegacySceneArt.tsx`.

### Spatial-design reference: Toby Lancaster's 2D6 Dungeon

The project reviewed the high-level design of Toby Lancaster's *2D6 Dungeon* as a solo-game reference. We are borrowing design principles, not copying its text, artwork, tables or proprietary presentation.

- **Readable spaces:** a location illustration should expose useful geography, thresholds, routes, obstacles, cover and focal objects rather than functioning only as atmosphere.
- **Persistent discovery:** visually distinct routes and objects should correspond to stable authored scene state; returning to a place must not imply a fresh random layout.
- **Plausible improvisation:** important props should be legible enough to support later authored interactions (for example, a grate, rope, cabinet, plank, flooded step or bell mechanism).
- **Location-specific procedures:** any later procedural detail belongs to a curated table for that place and may select supported props/overlays only. It cannot rearrange canonical architecture, obscure clues or invent mandatory evidence.
- **2D6 and D66 are future rules-design references, not Phase 2 implementation requirements.** A 2D6 curve may be evaluated for the Oracle in the Phase 8 decision register; do not replace the existing RNG or change probability thresholds during the art phase.

The six compositions below must remain bespoke and authored. The reference informs spatial clarity and the connection between environment and play, not procedural generation of the artwork.


### Required locations and visual briefs

1. **Mistral Orchard:** flooded tree rows, high-water marks, reflected Ravelin industrial silhouettes and route to the underdrains.
2. **Saltline Underdrains:** low culvert perspective, rising waterline, sluice grate, rescue stairs, three resident silhouettes and readable movement space.
3. **Nacre Civic Health Clinic:** fluorescent examination room, bench, water glass, handwritten chart and a private corner for Dr. Noor's conversation. Procedural detail may select supported props/overlays only; it must not generate art at runtime or obscure authored clues.
4. **Serein Cinema:** dead screen, seat rows, overheated bulbs, speaker stacks and Lodger gathering.
5. **Nacre Sluice Archive:** knee-deep water, submerged shelving, filing cabinets, gate order and clear evidence focal point.
6. **Koru Bell Tower:** vertical climb, bell and rope, narrow landings, distant city openings and witness roll.

### Implementation sequence

1. Audit current `ArtId` union/type and scene-art dispatcher.
2. Add unique identifiers for the six locations; map story nodes to correct artwork.
3. Extract scene compositions into small modules under a dedicated art directory. Keep dispatcher small and avoid pushing dense `SceneArt.tsx` beyond the repository's code-file limit.
4. Compose for the actual scene aspect ratio, not a generic square crop.
5. Use crisp 1-bit black/white shapes with the existing restrained red accent. No gradients, stock-photo treatment or ethnicity-coded visual shortcuts.
6. Use dither/bleed as texture only; important silhouettes and clues must remain legible at maximum bleed.
7. Add accessible labels describing the place and visual action rather than inferring ancestry.
8. Capture screenshots at desktop and narrow viewport sizes, normal and night-bleed modes.

### Acceptance criteria

- Every required place has its own art ID and clearly different silhouette/focal point.
- No required location maps to an unrelated generic panel.
- Rescue route, evidence object and vertical tower route read at native size.
- Art remains legible across supported bleed intensities and viewport sizes.
- Chapter 1 art is unchanged.

### Phase output

Six scene modules, art-ID mapping, accessibility labels and visual comparison sheet.

---

## Phase 3 — Chapter 2 dedicated rising-tide rescue encounter

**Goal:** Make Chapter 2 a rescue-and-escape encounter in Saltline Underdrains, not a reused gallery fight.

### Encounter model

Create a distinct encounter identity and configuration using reusable grid primitives. State separately represents Milo, pursuers, sluice/grate, culvert, stairs, waterline, three resident objectives, per-resident penalty flags, telegraphed enemy intents and story return node. Open the sluice with one action, then require a separate rescue action for each resident.

### Implementation sequence

1. Define a drain-specific map, terrain and spawn points; do not mutate Koru gallery map.
2. Place Milo, available companions, pursuers, sluice/grate, exit stairs and three rescue objectives.
3. Implement tide clock as a deterministic encounter-turn counter. Advance exactly once after every two completed player turns and expose waterline in UI. The one-use dry plank delays the next surge by exactly one completed turn.
4. Define movement/occupancy constraints for flooded tiles and carried residents. Avoid impossible states where carrier cannot reach exit.
5. Add an action to open the sluice, then one individual rescue action for each resident. Retain independent trapped/following/saved/lost states.
6. Apply exactly one −2 Witnesses consequence when a resident is lost. Make penalty idempotent and save-safe.
7. Set completion rule around evacuated residents and safe escape, not simply eliminating every enemy.
8. Preserve the Bible's plank/culvert clever-escape route as a one-use in-encounter delay and Latch's back grate as a party-dependent alternate exit. The authored safe-plank and rush story choices remain available.
9. Consume Phase 1's saved chase-origin and resident-set variations. Resident labels change by seed, while the `left` / `middle` / `right` rescue IDs, coordinates, tide rules and Witness penalties remain fixed.
10. Give pursuers distinct encounter roles and eligible intents: pursue Milo, intercept the rescue stairs, suppress the sluice lane or threaten a resident. Show the pending intent before the enemy acts; persist it across save/reload.
11. Return to correct Chapter 2 node with companion status, resident outcomes and Witness total intact.

### Acceptance criteria

- All three residents can be rescued independently; partial and zero-rescue outcomes are handled.
- Each lost resident costs exactly two Witnesses once, including after save/reload.
- Water rises every second completed turn, not on a rendering frame or duplicated enemy step.
- The player can complete the goal without defeating every pursuer.
- Enemy intents are visible before resolution, match the action taken and create meaningful counters without bypassing rescue/tide rules.
- All party sizes and companion orders work; no resident or companion becomes permanently unreachable.
- Clever escape, victory, defeat and reload all return to valid story nodes.
- Chapter 4 gallery setup remains unchanged.

### Phase output

Dedicated drain engine, individual resident objectives, deterministic tide, telegraphed pursuers, companion orders, conditional Latch exit, save migration, 12 rules tests, type-check/build and desktop/mobile browser smoke. Phase 1 now supplies seeded resident identities without changing the encounter's rescue mechanics.

---

### Phase 3 implementation note

See `docs/PHASE_3_DRAIN_RESCUE.md`. Implementation is separated into `drainRescueEngine.ts`, `drainRescueTactics.ts`, `drainRescueCompanions.ts`, `DrainRescueView.tsx` and `types/drainRescue.ts`; automated tests cover tide, per-resident rescue, Witness penalties, companion support, alternate exits, intent updates and save/reload.

---

## Phase 4 — Chapter 4 dedicated Koru Bellhouse gallery encounter

**Goal:** Make the confrontation with Deputy Registrar Elias Ndlovu a real gallery encounter with its own map, guard state and evidence-aware resolutions.

### Encounter model

- Dedicated gallery encounter ID and configuration.
- Elias Ndlovu plus four guards in the standard setup.
- Display cases/plinths as tactical cover.
- Breaker interaction with a deliberate consequence.
- Three seeded guard conditions: asleep, doubled or playing cards.
- Proof set and companion prerequisites available to resolution logic.
- Guard roles and eligible intents for protect Ndlovu, hold cover, flank, intercept an exit and use the breaker/patrol state.

### Implementation sequence

1. Split gallery encounter from Chapter 2 drain configuration while retaining shared movement, cover and turn utilities.
2. Define canonical guard placement and gallery geometry; keep evidence frame/mural outside combat path.
3. Extend Phase 1's gallery guard setup resolver for the full encounter: asleep guards remain inactive until noise wakes them, a doubled watch increases all four guards' movement/range without adding units, and card-playing guards begin distracted/off balance.
4. Implement display-case cover and breaker as gallery-only scenery interactions.
5. Make defeat, arrest and talk-down three distinct outcomes. Arrest must verify Sofia Diallo's required context and legal evidence; talk-down must verify ledger/page proof.
6. Preserve foundry mud, early Civic Police stamp, true ledger and Biscuit hair-oil memory evidence paths.
7. Return to Marek Okoye's offer with encounter flags and story state intact.
8. Add telegraphed intent labels and persist each guard's pending intent until its action resolves; intent selection must be deterministic and role-aware. Resolve attacks against the announced tile so movement can evade a telegraphed strike.
9. Test standard, asleep and doubled variants; each resolution with and without required proof.

### Acceptance criteria

- Distinct gallery identity; no drain tide/rescue rules.
- Four-guard standard composition; asleep and doubled states are observably different.
- Cover, breaker and resolution checks work only in gallery context.
- Missing proof cannot be treated as proof; companion requirements cannot be bypassed.
- Guard roles produce observably different, telegraphed tactical behaviour without altering authored evidence requirements.
- Return-node routing and story flags survive save/reload.

### Phase output

Dedicated gallery encounter, guard-state resolver, evidence gate tests and three resolution-path playthroughs.

---

## Phase 5 — Chapter 5 bespoke Marek Okoye card duel

**Status:** Implemented and validated on December 28, 2026. Run #108 (`52317552694`) passed TypeScript, all 52 tests, production build and the Chapter 2 drain, Chapter 4 gallery and Chapter 5 Okoye desktop/mobile browser smokes. Artifact: `wet-paint-browser-review` (`18060350163`). Detailed evidence: `docs/PHASE_5_OKOYE_DUEL.md`.

**Goal:** Give Marek Okoye a distinct argument deck and witness-pressure rule without altering the Better Milo duel.

### Opponent rules

- Marek's four card identities are **Order**, **Peace**, **Necessity** and **Grief**.
- Better Milo retains its existing deck and AI.
- If the Lodger's ink secret is known, Okoye begins at 7 Resolve; otherwise 10.
- Every third completed Okoye turn, one Witness is removed while the room is held for roll call.
- Truth damage doubles only when the player has qualifying evidence.

### Implementation sequence

1. Split opponent identity, card pool, reply selection and opponent-specific UI/log copy.
2. Keep Better Milo's reply path behaviour unchanged.
3. Define four Okoye card entries with distinct effects, narration and combat-log lines.
4. Add turn counter incremented only when Okoye completes his reply. Trigger Witness penalty on turns 3, 6, 9 etc., exactly once per qualifying turn.
5. Display next-penalty countdown and log when it occurs.
6. Define one pure proof predicate from actual evidence flags/items. A generic truthy flag is insufficient; validate that the gate order and restored true register are held/available under the final proof rule.
7. Preserve the 7-Resolve start when ink-secret flag is present.
8. Ensure bargain, refusal, companion actions, end state and story-return behaviour remain valid.
9. Test all cards, every-third-turn cadence, proof/no-proof Truth, bargain paths and untouched Better Milo deck.

### Acceptance criteria

- Okoye never draws Better Milo cards; Better Milo never draws Okoye cards.
- All four cards are reachable and observably distinct.
- Witness loss occurs on exactly every third Okoye turn and cannot double-trigger.
- Truth multiplier follows the explicit proof predicate.
- 7-Resolve secret interaction remains functional.
- Existing Better Milo duel tests pass unchanged.

### Phase output

Opponent-specific card data/reply logic, UI countdown, proof predicate and cadence/proof regression tests.

---

## Phase 6 — Chapter 5 individual companion betrayal vignettes

**Status:** Implemented and validated on December 28, 2026. Run #111 (`52322363432`) passed TypeScript, all 66 tests, production build and Chapter 2 drain, Chapter 4 gallery, Chapter 5 Okoye, and Chapter 6 betrayal desktop/mobile browser smokes. Artifact: `wet-paint-browser-review` (`18060958099`). Detailed evidence: `docs/PHASE_6_BETRAYALS.md`.

**Goal:** Replace generic betrayal handling with five companion-specific events while preserving Trust, warning and win-back semantics.

### Canonical events

- **Sofia Diallo:** takes the case/file to Okoye for protection.
- **Mina Alvarez:** trades names to protect her licensed-room licence.
- **Kofi Sokolov (Latch):** sells the drain route.
- **Yuki Baptiste:** turns the residents away.
- **Biscuit:** runs to Okoye's clerks.
- **Aoife Mensah is not a betrayer.** Her investigation remains independent.

### Implementation sequence

1. Audit companion Trust thresholds, warning flags, pending-warning slot, departure state and win-back logic.
2. Introduce deterministic betrayal-event queue with one active event at a time. Never overwrite pending warning.
3. Implement separate event data for each companion: location/staging, dialogue, choices, consequence, state update and recovery line.
4. Reconcile Bible's “Trust 2 or less acts now” rule with existing Trust 1 warning-first invariant. Low-Trust companion cannot silently bypass an unresolved mandatory warning.
5. Keep Trust 1 warning scenes intact. Separate “eligible for Chapter 5 confrontation” from “permitted to depart/betray”.
6. Use existing costly-truth win-back roll (d20 + effective Mouth vs 12) only after the relevant confrontation; do not duplicate or alter modifiers.
7. Ensure party membership, status, Trust, Witnesses, evidence and ending evaluation update once.
8. Test one betrayal, multiple betrayals, warning pending, already warned, Trust 2/1/0, failed win-back and successful win-back.

### Acceptance criteria

- Five human/animal betrayal events each have distinct staging, text and consequences.
- Multiple events resolve in stable, save-safe order, one at a time.
- An unresolved Trust 1 warning is never overwritten or bypassed.
- Aoife never receives an invented betrayal path.
- Win-back uses existing roll and updates only selected companion.
- No double departure, duplicate penalty or lost pending event occurs after save/reload.

### Phase output

Five event definitions, deterministic queue/dispatcher, warning-first integration and multi-betrayal tests.

---

## Phase 7 — Full integration and release-candidate verification

**Status:** Automated release-candidate matrix implemented and verified on December 28, 2026. Run #118 (52328011545) on the final documentation head passed TypeScript, 83/83 tests, production build and all four Chapter 2/4/5/6 desktop/mobile browser smokes; artifact 18064785630. Six-scene artwork was visually verified in Phase 2 run #9 (52213960366); no art source changed in Phase 7. **The required uninterrupted manual five-chapter playthrough remains outstanding, so Phase 7 is not closed.** See docs/PHASE_7_RELEASE_CANDIDATE.md.

**Goal:** Prove the phases work together in a complete five-chapter run, including seeded branches, legacy saves and all endings.

### Implementation sequence

1. Build a fixed-seed matrix covering every Chapter 2–4 variation dimension; include repeated and distinct seeds.
2. Add story-flow tests for new encounter entry/return nodes and each encounter outcome.
3. Add migration tests using pre-Phase 1 saves; confirm old save version, current node, RNG state, companion Trust and inventory are preserved.
4. Add objective/consequence tests: resident evacuation/loss, tide cadence, gallery proof gates, Okoye cadence and betrayal queue.
5. Add ending coverage for all five existing endings and restored thirtieth name. Verify no phase changes ending priority.
6. Run lint, TypeScript checks, unit tests and production build in a local Node/Vite environment.
7. Launch browser build and manually play at least one complete fixed-seed run. Capture screenshots for all six art locations and all new encounter/duel interfaces.
8. Audit visible strings against two-part name and place-name registers.
9. Audit every changed code file against 500-line limit; split touched oversized modules when required rather than adding more conditional logic.
10. Record commands, exit codes, test counts, screenshots and known failures. A phase is not verified merely because it has a commit.
11. Add Director tests: Oracle outcome distribution by likelihood band, query idempotence, protected-canon rejection, six-channel table eligibility, snapshot stability, event caps and NPC name compliance.
12. Add encounter-AI tests: role-specific eligible intents, correct telegraph/resolution pairing, deterministic tie-breaks and save/reload persistence.

### Acceptance criteria

- Lint, typecheck, tests and production build pass.
- Fixed-seed matrix covers every variation pool and outputs are reproducible.
- Old saves load without state/RNG drift.
- A complete playthrough can reach all intended endings.
- No broken node IDs, stuck objectives, duplicate Witness penalties, lost companions or inconsistent names remain.
- No unresolved high-severity issue is hidden by a passing happy-path test.

### Phase output

Release-candidate commit, CI/test summary, manual playthrough evidence, known-issues list and completed decision register for Phase 8.

---

## Phase 8 — Final decision review and user sign-off

**This is the only planned decision/sign-off checkpoint.** No merge or release happens before it. Earlier phases use the recommended defaults below, record alternatives and impacts, and avoid irreversible changes where a user decision remains outstanding.

### Decision register

| Decision | Recommended default | What the user signs off |
| --- | --- | --- |
| **Cast names** | Two-part, no-hyphen names in WORLD_CANON; globally mixed name traditions. | Final spellings, aliases and replacements. |
| **Population rule** | Every human population is mixed-ancestry; names do not assert literal race. | Whether the rule is sufficiently clear and consistent. |
| **Geography** | Fixed invented Veyra Quay place register; no per-run random renaming. | Final city and location names, including seeded venue variants. |
| **Chapter 2 residents** | Three distinct resident identities with clear rescue silhouettes; not token ethnic representatives. | Names, details and degree of individual characterisation. |
| **Tide cadence** | One row every two completed player turns; −2 Witnesses per lost resident, once. | Whether timing and penalty create intended difficulty. |
| **Gallery doubled state** | Four guards as the base composition; “doubled” increases patrol coverage/readiness rather than silently doubling enemy count. | Whether doubled should instead mean eight guards. |
| **Gallery arrest/talk-down** | Explicit evidence and companion prerequisites; never auto-award an outcome. | Whether proof gates feel fair. |
| **Okoye Truth multiplier** | Require signed gate order and restored true register; no generic flag. | Whether both proofs or either one should qualify. |
| **Witness countdown** | Remove one Witness on completed Okoye turns 3, 6, 9, etc. | Whether pressure cadence fits duel length. |
| **Betrayal threshold** | Trust ≤2 starts companion Chapter 5 confrontation; mandatory warning precedes Trust 0 departure. | Whether trigger and warning-first handling match intended drama. |
| **Betrayal sequence** | Stable deterministic order, one event at a time, preserving pending warning. | Fixed order or player/history-dependent order. |
| **Win-back** | Keep d20 + effective Mouth vs 12 and costly-truth requirement. | Whether difficulty and consequences feel right. |
| **Visual direction** | Existing 1-bit black/white/red language, six bespoke settings, mixed-population crowd presentation. | Final art tone and location compositions. |
| **Director Oracle** | Registered unresolved questions only; contextual likelihood bands; Yes / Yes-but / No / No-but; independent deterministic substream. | Final likelihood bands, d20 boundaries and modifier caps. |
| **Location details** | Six curated d12 channels; stable saved snapshot per visit/event key; no mandatory clue generation. | Which locations, how often new snapshots occur and final table entries. |
| **City tables** | Optional incidental NPCs, rumours and urban disruptions; eligibility filters and event budget. | Whether generated rumours are enabled and which optional outcomes can affect resources. |
| **Enemy intent AI** | Role-driven tactical scoring with visible pending intent and deterministic tie-breaks. | Amount of intent detail exposed and acceptable behaviour complexity. |
| **Save compatibility** | Keep legacy IDs; migrate added variation fields and Director state deterministically from saved seed without live RNG drift. | Retain old slots or explicitly require a fresh run. |
| **Release decision** | Keep PR draft until evidence is reviewed. | Approve changes, request revisions, mark ready, then separately approve merge. |

### Sign-off package

Before asking for a decision, provide:

1. Final cast and place-name register diff.
2. Final seed-variation matrix with example seeds and rendered outcomes.
3. Six-art contact sheet.
4. Drain-rescue outcomes and evidence of tide/penalty cadence.
5. Gallery encounter outcomes and proof requirements.
6. Okoye duel card table, three-turn witness examples and Truth proof tests.
7. Five betrayal vignettes, queue order and warning-first cases.
8. Legacy-save migration report and complete test/build report.
9. Procedural Director evidence: Oracle outcome matrix, location snapshot examples, table eligibility/event-frequency matrix and enemy-intent/telegraph examples.
10. Known issues and intentional departures from the original story bible.

### Final exit criteria

- Every decision is marked **approved**, **change requested** or **deferred** by the user.
- Requested revisions are committed and retested before sign-off.
- PR body reflects actual implementation and actual verification evidence.
- User explicitly approves marking PR ready for review and, separately, merging. No automatic merge.

---

## Delivery ledger

| Phase | State | Evidence |
| --- | --- | --- |
| 0 — World canon and names | Implemented; provisional pending Phase 8 sign-off | Bible, world canon, app copy and static name audit committed. |
| 1 — Seeded variations + Director foundation | Complete and validated | Implementation `9b92df693fde845038eef88a275aa50162b32db6`, smoke-test correction `ba7154764199552b4123707a29cda857a9b48684`, guard-balance correction `7342f15b436debfcdd8bfe87dae5a5eb48bd1b01`; CI run #27 passed all 24 tests, type-check, build and desktop/mobile drain smoke. Evidence: PHASE_1_SEEDED_DIRECTOR.md. |
| 2 — Bespoke artwork | Complete | Six dedicated SVG scene modules and story-node mappings; GitHub Actions run #9 and manual desktop/mobile/bleed screenshot review passed. See PHASE_2_ARTWORK_EVIDENCE.md. |
| 3 — Drain rescue | Implemented and validated; Phase 1 resident identities integrated | Dedicated 8×8 encounter, individual rescue actions, tide, companion support, 12 tests, CI run #18 and desktop/mobile browser smoke passed. Phase 1 now supplies seeded resident names/roles while fixed IDs and positions remain intact; see PHASE_3_DRAIN_RESCUE.md. |
| 4 — Gallery encounter | Implemented and validated | Five-enemy gallery, distinct guard roles, saved intent telegraphs, guard conditions, evidence-gated outcomes, Biscuit evidence inspection and party-aware companion deployment. 41 tests, type-check, build and desktop/mobile gallery browser smoke passed; see PHASE_4_GALLERY.md. |
| 5 — Okoye duel | Complete and validated | Phase 5 commit `3509ab66e000a27b0d1275ceb6234888adab21d8`; 52 tests, type-check, production build and Chapter 2/4/5 desktop/mobile browser smoke passed in run #108 (`52317552694`). Artifact `wet-paint-browser-review` (`18060350163`); see `PHASE_5_OKOYE_DUEL.md`. |
| 6 — Betrayal vignettes | Complete and validated | Phase 6 implementation `0ed18d74b7ce3a05df831cf0b11c91b64a287056`, test-fixture correction `a0c089eca4bae7dbaa08f4037f5c720b50356073`; 66 tests, type-check, production build and Chapter 2/4/5/6 desktop/mobile browser smoke passed in run #111 (`52322363432`). Artifact `wet-paint-browser-review` (`18060958099`); see `PHASE_6_BETRAYALS.md`. |
| 7 — Integration | Automated matrix verified; manual campaign run outstanding | Run #118: TypeScript, 83/83 tests, production build and Chapter 2/4/5/6 desktop/mobile browser smokes passed; artifact 18064785630. Previous Phase 2 artwork visual review: run #9. A continuous title-screen-to-ending playthrough has not been performed; see PHASE_7_RELEASE_CANDIDATE.md. |
| 8 — User sign-off | Not started | Only after Phase 7 evidence exists. |
