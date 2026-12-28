# WET-PAINT — Procedural Director
## Design proposal and phase integration

**Status:** Phase 1 foundation implemented and verified on `work/ch2-5-completion`. GitHub Actions run #27 (`52299992297`) passed TypeScript, 24 tests, production build and desktop/mobile Chapter 2 drain browser smoke. The implementation includes seed-isolated Oracle answers, persisted six-channel d12 location snapshots, five registered questions and six curated 12-entry tables. Equal-width Oracle bands are provisional; probability tuning, optional NPC/rumour tables and enemy-intent AI remain later-phase work.  
**Primary integration point:** Phase 1 of docs/REMAINING_WORK_ROADMAP.md  
**Reference inspiration:** Ginny Di's introduction to solo Dungeons & Dragons using Paul Bimweller's The Solo Adventurer's Toolbox, Parts One and Two. This document adapts the ideas described in that introduction; it is not a reproduction of the books' rules.

## 1. Purpose

WET-PAINT is already a single-player game, so it does not need a human Dungeon Master or a second game mode that imitates tabletop play. It can benefit from the design problem solo tabletop tools solve: deciding uncertain circumstances, filling in optional details, and giving the world behaviour that is not entirely predetermined by the author.

The **Procedural Director** is a set of small, deterministic systems that creates controlled uncertainty around the authored story.

**Core principle: the main story is authored; the circumstances around it are allowed to surprise the player.**

The Director must not rewrite the five central lies, the identity of the murderer, the falsification of the resident roll, the thirtieth name, mandatory evidence, character motivations, or the five endings. It may generate optional discoveries, incidental people, local complications, and tactical responses within explicit boundaries.

This is not a free-text chatbot and does not require an external model or network service. The game invokes registered, typed questions and curated data tables.

## 2. Existing systems to extend

The repository already contains the foundations:

- Seeded RNG in src/game/rng.ts.
- New-game seed variations in src/game/engine.ts and src/types/game.ts.
- City-time uncertainty checks and four nightly faction moves in src/game/cityTimeLogic.ts and src/data/cityTime.ts.
- Crooked rumour manifestation in src/game/rumoursLogic.ts and src/data/rumours.ts.
- Companion Trust checks in src/game/companionLogic.ts.
- Grid enemy turns and card-duel opponent replies in src/game/extraCombatEngine.ts.

The Director should extend these systems through small data/resolver modules. It must not create a parallel RNG, narrative engine, city simulation, or combat engine.

## 3. Design rules

1. **Canon before randomness.** A known story fact is never sent to the Oracle. A random result cannot invalidate an authored clue, motive, character identity, or ending condition.
2. **Deterministic replay.** The same seed and the same registered context produce the same result.
3. **No hidden RNG drift.** Director rolls use a separate deterministic substream derived from the game seed and a stable context key. They must not consume or advance the main GameState RNG stream, preserving existing Chapter 1 outcomes and unrelated combat rolls.
4. **Persist decisions.** Once a question, location detail set, event, or enemy intention has been generated, save the result. Reloading or revisiting must not silently reroll it.
5. **Curated outputs.** Random tables select authored data entries and eligible combinations. Do not generate arbitrary prose that may contradict the story bible.
6. **Visible consequences.** Important uncertainty checks and tactical intentions are shown in the roll log, journal, scene copy, or combat UI. Do not hide consequential rolls.
7. **Small modules.** Keep each new source file at or below 500 lines. Split tables, types, resolvers and UI rather than growing an oversized engine.

## 4. Tool A — City Oracle

### Role

The Oracle resolves a question only when the game has deliberately left that circumstance uncertain and a registered game action needs an answer. Examples:

- Is the Records Hall night clerk still working?
- Does this visitor know something about the missing register?
- Has somebody followed Milo to this location?
- Is the back entrance available during this time slot?
- Did the residents move before the Civic Wardens arrived?

The game should not expose an unrestricted text box where players can ask arbitrary questions. Each Oracle query has a stable ID, authored wording, a known context, an eligible set of answers and an explicit consequence handler.

### Context and likelihood

Use a seeded d20-style check with a small, versioned set of likelihood bands, from very unlikely through even to very likely. Context modifiers may only come from established state:

- Relevant evidence or previously established contact.
- Current location and time of day.
- Known Civic Police / Registry pressure.
- A companion who has relevant knowledge and is present.
- Prior player actions or explicit story flags.

Do not infer a character's ancestry, personality or hidden history from their name or appearance. Do not add modifiers merely because a procedural writer thinks they sound plausible.

The current code uses four equal five-point d20 bands (1–5, 6–10, 11–15, 16–20) and clamps explicit modifiers to ±3 as a neutral placeholder. These are not a balance decision: final boundaries and modifiers remain a Phase 8 sign-off item. Keep the probability table data-driven so tuning does not require rewriting the resolver.

### Outcome shape

The result is not only yes/no. Each registered question can use four authored result classes:

| Result | Use |
| --- | --- |
| **Yes** | The uncertain circumstance is favourable or present. |
| **Yes, but** | It is true, with a complication or cost. |
| **No** | The circumstance is absent or unavailable. |
| **No, but** | The expected answer is no, but a different useful detail or lead appears. |

A “but” result must not manufacture mandatory evidence or solve an authored mystery. It can create an optional lead, a cost, a delay, a witness reaction or a new complication.

### Determinism and save behaviour

Build a stable query key from the game seed, Oracle version, registered query ID and context/event ID. Derive an isolated deterministic roll from that key. Store the query ID, context, modifiers, roll, result class and resolved payload in the save / event history.

Calling the same query ID again returns the stored result instead of rolling again. A genuinely new event uses a new stable event ID. Loading an old save must derive a safe default without advancing its live RNG state.

## 5. Tool B — Six-channel location detail procedure

### Adaptation of the 6d12 idea

Use six independent d12 selections to populate an optional location visit. This is a WET-PAINT adaptation of the 6d12 room/area-population idea, not a claim that the source book uses these exact categories or labels.

| Channel | WET-PAINT content |
| --- | --- |
| 1. Pressure / threat | Watcher, patrol, Registry activity, surveillance or a time-sensitive risk. |
| 2. Evidence / trace | Optional document, physical trace, discrepancy or witness lead. |
| 3. Environment | Water, power, lighting, machinery, weather, noise or access conditions. |
| 4. Person | Resident, clerk, vendor, worker, passer-by or other incidental NPC. |
| 5. Object | Key, receipt, tool, discarded item, useful resource or suspicious possession. |
| 6. Incident | Interruption, discovery, argument, transit delay, local disruption or complication. |

Each channel has its own curated 12-entry d12 table. Current entries are typed, optional environmental details with concise authored text; they do not grant effects, reveal mandatory evidence or launch new encounters. Location-specific eligibility, optional NPC/rumour tables and follow-up interactions remain future work. Avoid generic copy that simply restates the same result with a different noun.

### Location boundaries

- The canonical map, building identity, geography and essential story scenes remain fixed.
- A generated detail is an optional overlay or side interaction, not a new mandatory room or replacement for the main clue.
- Some channels may legitimately return “nothing unusual”; every visit does not need six active complications.
- A location snapshot is generated once for a stable visit/event key and persisted. Returning to the same saved visit does not reroll it.
- A later visit can generate a new snapshot only when the game supplies a genuinely new day/visit/event key. Current City Time visits use `day:{day}:{location}:slot:{slot}`.
- Critical evidence and the five central lies are never placed behind a random roll.

## 6. Tool C — Curated city tables and rumours

Random tables can provide texture and variation for:

- Incidental NPC roles, immediate needs, visible behaviour and optional knowledge.
- Optional rumours and their source/audience.
- Urban disruptions such as monsoon surges, local power failures, transit stoppages or Registry outages.
- Small objects, environmental observations and non-critical complications.

Tables must be filtered by location, chapter, time, known flags, current threats and previous results. The same generated event should not repeat on every visit. Use event IDs and a clear per-day or per-location budget to avoid encounter spam.

### NPC rules

Generate incidental NPCs from authored role and behaviour combinations. If an NPC receives a full human name, use the two-part naming standard in WORLD_CANON. Names must not imply a fixed ancestry, race, class, morality, occupation or neighbourhood identity. All human populations remain mixed-ancestry.

Do not generate a character who secretly replaces a canonical cast member or owns a story fact already assigned to someone else.

### Rumour rules

Keep the current four canonical rumour definitions and their threshold / crooked-manifestation semantics intact. A future optional keyword table may propose additional rumours by combining an object, action, person/institution and motive, but it must select from authored, canon-safe definitions.

Only a rumour definition with an approved crooked manifestation and lie-burden consequence may enter the existing manifestation system. A rumour cannot turn a central plot fact into its opposite, create a fake mandatory clue, or erase the existing confession burden.

## 7. Tool D — Enemy intention and action tables

### Goal

Replace predictable “walk towards Milo, then attack” behaviour with role-driven tactical choices. The tabletop monster-action-table idea becomes enemy intent AI, not an arbitrary random action each turn.

### Suggested intent vocabulary

| Intent | Tactical purpose |
| --- | --- |
| **Pursue** | Close distance to Milo or another explicit target. |
| **Flank** | Seek a route around cover or a defensive position. |
| **Suppress** | Pressure a lane or force Milo to move from safety. |
| **Intercept** | Block an exit, route or interaction point. |
| **Protect** | Stay near a designated person, evidence object or objective. |
| **Capture** | Prioritise a vulnerable resident or companion when encounter rules require it. |
| **Retreat / regroup** | Fall back, call for support or protect a better position. |

Not every enemy can use every intent. Each enemy role receives a small eligible intent set and priorities based on the active objective, positions, line of approach, health/nerve and encounter-specific conditions.

### Telegraphing

Show the enemy's next intention before it resolves, using a short label or icon and, where useful, a one-line combat-log explanation. The player should be able to respond with movement, cover, an order, a scenery interaction or a rescue action.

Telegraphing must describe the actual pending action. Do not show one intent and silently choose another after the player has committed.

### Selection and persistence

Use deterministic tactical scoring from current state. If two eligible actions are equally useful, use an isolated seeded tie-break keyed to encounter ID, round and enemy ID. Persist the selected intent until resolved. A save/load cycle must not reroll the enemy's announced action.

Encounter-specific behaviour belongs in encounter data/resolvers:
- Saltline Underdrains: pursue Milo, intercept the stairs, pressure the sluice or threaten a resident.
- Koru Bellhouse: protect Ndlovu, hold cover, flank the gallery, cut off an exit or use the breaker/patrol state.
- Other combat encounters keep their existing rules until explicitly brought into scope.

Do not make every enemy smarter in the same way. Guard, pursuer, suppressor and objective-protector roles should have distinct priorities.

## 8. Phase integration

| Roadmap phase | Director work |
| --- | --- |
| **Phase 1 — Seeded foundation** | Implemented: isolated deterministic context derivation, typed Director save data, five registered Oracle questions, six curated d12 channels, stable location snapshot keys, versioned save migration and regression tests. No new free-roaming mode. |
| **Phase 2 — Artwork** | Allow generated location details to select only supported art states/overlays. Do not generate new art at runtime or alter the six bespoke compositions. |
| **Phase 3 — Drain rescue** | Add drain-specific, telegraphed enemy roles/intents. Rescue objectives and tide timing remain explicit deterministic encounter rules. |
| **Phase 4 — Gallery** | Add guard roles and intent AI for the Bellhouse layout. The seeded asleep/doubled/playing-cards condition affects setup and readiness, not arbitrary narrative facts. |
| **Phase 5 — Okoye duel** | Keep Order / Peace / Necessity / Grief as the authored deck. Opponent choice may use contextual priorities, but the existing card identity and exact Witness cadence remain fixed. |
| **Phase 6 — Betrayals** | Keep the five betrayals authored and tied to existing Trust/warning rules. Do not use Oracle rolls to randomly decide whether a canonical companion betrays Milo. |
| **Phase 7 — Integration** | Test Oracle outcomes, query idempotence, location snapshots, table eligibility, event frequency, enemy intent visibility, save/reload and seeded replay. |
| **Phase 8 — Sign-off** | Approve likelihood bands, table content, event frequency, AI transparency, and which generated events may affect player resources. |

## 9. Test and acceptance matrix

### Oracle
- Same seed + same query/event key returns identical result and modifiers.
- Repeating the same registered query returns its stored answer and does not roll again.
- A new event key can produce a different result without changing the main RNG stream.
- Protected story facts cannot be queried or overwritten.
- Save/reload preserves the original answer and result payload.

### Location details and tables
- Each of the six channels selects only an eligible authored entry.
- Every d12 outcome has a valid fallback; no missing-table crash.
- Same visit key produces the same six-channel snapshot.
- A revisit to the same saved event does not duplicate rewards, penalties or journal entries.
- Different seeds show coverage across eligible options without changing canonical geography.
- Optional NPC names follow the two-part rule and do not encode ancestry or character type.
- Rumours never bypass the current threshold, confession or crooked-manifestation rules.

### Enemy intent
- Intent is displayed before resolution and matches the action taken.
- Enemy roles have distinct eligible behaviours.
- The AI respects obstacles, range, occupied tiles and encounter objectives.
- Intent does not reroll on save/reload or when the UI re-renders.
- The Chapter 2 tide / resident objectives and Chapter 4 evidence gates are not bypassed by AI choices.

### Global regression
- Director substreams do not change Chapter 1, existing City Time, card-duel or combat roll sequences.
- Existing saves migrate without losing flags, Trust, inventory, current node, RNG state or companion status.
- All new data is versioned, serializable and deterministic.
- New source files remain at or below 500 lines.

## 10. Phase 8 decisions

These are proposed defaults, not silently locked final decisions:

1. Oracle likelihood-band names, d20 boundaries and maximum context modifier.
2. Whether each outcome class is equally available across all registered queries or tailored per question.
3. Which optional locations receive six-channel generation and how often a new visit snapshot is allowed.
4. Final d12 tables and which outcomes can affect Composure, Debt, Witnesses, Trust or inventory.
5. Maximum number of incidental events/NPCs per city day.
6. Whether newly generated rumours are enabled at all in the first release, and which may manifest crookedly.
7. How much enemy intent detail is shown in the UI.
8. Whether deterministic tactical scoring or limited seeded tie-breaks resolve equal enemy choices.
9. Which old saves receive Director state by migration versus only new games.

## 11. Non-goals

- No replacement for the authored five-chapter story.
- No free-text AI Dungeon Master, external API, internet dependency or generated dialogue that can invent facts.
- No random race, ancestry, nationality or ethnic assignment.
- No randomly renamed canonical places or procedurally rearranged mandatory evidence.
- No new tabletop-style dice UI unless a later usability review demonstrates that it helps rather than exposing implementation detail.
- No per-turn random event spam or untelegraphed enemy actions.
- No changes to the five endings or the Better Milo duel as a side effect of adding the Director.
