# WET-PAINT — Chapter 2–5 Completion Roadmap

**Baseline audited:** 2026-12-28  
**Base branch:** `main`  
**Working branch:** `work/ch2-5-completion`  
**Scope:** Complete the documented Chapter 2–5 artwork, encounter, betrayal, and seeded-variation requirements without regressing the existing Chapter 1–5 story, warning, save, or ending systems.

## Phase 0 — Global world-canon harmonization (landed in this branch)

**Goal:** Make the uploaded Version 3.1 story bible canonical and align user-facing story, character names, place names, UI labels and project documentation before the remaining gameplay phases.

### Landed baseline

- The sole global government is the **Meridian Compact**. Its **Global Civic Registry (GCR)** is the shared worldwide record; Veyra Quay has a regional office, not an independent national government.
- All human characters and populations are mixed-ancestry. There are no mono-racial populations, national “types”, or racially segregated neighbourhoods. Compound family names identify interwoven lineages; visual traits do not imply occupation, culture or morality.
- The setting uses the invented place-name register in **docs/WORLD_CANON.md**: Veyra Quay, Orison Quay, Saltline Terraces, Koru Bellhouse, Mistral Orchard, Nacre Sluice Archive and the other listed sites.
- The uploaded Version 3 bible now lives at **public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md** as the canonical story bible. **docs/WORLD_CANON.md** defines terminology and naming; it does not replace the story bible’s plot or mechanics.
- Existing internal scene IDs and save keys are intentionally retained where possible. Display copy and location labels change; old saves must not be invalidated by a setting pass.

### Acceptance criteria

- No current story prose, runtime UI, location data, map labels or artwork use the superseded setting names as canonical labels. Legacy terms may appear only in migration notes that explain what was retired.
- Every named human character is identified in the canon register with a mixed-family name; nicknames remain valid aliases.
- The Meridian Compact and Global Civic Registry are used consistently. Sable is a regional official, not a sovereign ruler.
- The same fixed place-name register is used across the bible, game data, city map, UI and future artwork.

## Current state and unfinished work

The repository already has a functioning deterministic RNG, a story-node graph, six companion Trust/warning definitions, a reusable 8×8 grid combat view, and a reusable card-duel view. The gaps are in the content and the specialisation of those systems:

- `ArtId` currently points later-chapter locations at a small set of shared scene panels. The orchard, Saltline Underdrains, clinic, Serein Cinema, Nacre Sluice Archive, and Koru Bell Tower do not yet have their own establishing artwork.
- The Chapter 2 drain chase and Chapter 4 Brant-Sato encounter both start `startGridGalleryEncounter`. The current grid setup is a Koru Bellhouse Gallery map, not a rescue-and-escape drain map. The Chapter 4 setup also has fewer guards than the story bible describes.
- Sable-Ng is passed to the shared card-duel setup. The start Resolve can already fall to 7 after learning his secret, but the opponent reply still draws from the Better Milo deck. The Sable-Ng-specific card identities and witness rule are missing.
- Trust 1 warning scenes and the generic win-back roll already exist. The Chapter 5 Roll Call does not yet resolve each betraying companion through their own event and consequence.
- The seeded RNG currently rolls four opening variation fields. The additional Chapter 2–4 variation dimensions documented in the story bible are not represented in `SeedVariations`, applied to story presentation, or used to configure encounters.

The canonical story bible in `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md` is the source of truth for the narrative variants and encounter rules below.

## Phase 1 — Seeded story-variation foundation

**Goal:** Add all Chapter 2–4 variation data to the existing deterministic seed pipeline before using it in scenes or encounters.

### Deliverables

- Extend `SeedVariations` and `SEED_POOLS` with the documented variants:
  - Chapter 2: chase origin (Aster Station, Orison Market, or Ravelin Turbine Yards); Ilyan Pillai-Nguyen's task (selling, repairing, or queuing); and three distinct residents who need carrying.
  - Chapter 3: the Better Milo's appearance (breakfast, gallery, or Milo's bed); party venue (roof, barge, or Serein Cinema); clinic timing (day or night).
  - Chapter 4: Koru Bellhouse entry (vents, sluice, or front door); guard condition (asleep, doubled, or playing cards); and the minute trapped in the records-hall clock.
- Roll the additional fields through the existing seeded RNG only. The same seed must always produce the same complete variation set, including after save/load and replay.
- Add a small story-variation resolver that supplies the selected copy, location/time labels, and encounter configuration without turning the large story-data module into a second rules engine.
- Add backward-compatible defaults when loading saves created before the new variation fields existed. Do not silently reroll a loaded save.
- Keep variation selection separate from player choices: a seed selects the situation; the player still controls the outcome.

### Acceptance criteria

- Same seed → byte-for-byte equivalent variation values on repeated new-game creation.
- Different seeds can select different values across every variation pool.
- Existing four variation fields remain unchanged in meaning.
- Old save slots load safely and retain the original seed.
- The game displays the selected variants in the relevant Chapter 2–4 scenes rather than merely storing unused metadata.

## Phase 2 — Bespoke 1-bit location artwork

**Goal:** Give each missing location a recognisable, compositionally distinct illustration rather than another recolour or crop of an existing panel.

### Required scenes

1. **Mistral Orchard:** drowned fruit trees, high-water marks, reflected industrial silhouettes, and the route toward the drain mouth.
2. **Saltline Underdrains:** low culvert perspective, rising waterline, sluice grate, rescue stairs, and resident silhouettes.
3. **Dr. Anu Alvarez-Patel's clinic:** civic examination room, hard fluorescent light, bench, water glass, and handwritten chart.
4. **Serein Cinema:** dead screen, rows of seats, overheated bulbs, speaker stacks, and the Lodgers' gathering.
5. **Nacre Sluice Archive:** knee-deep water, submerged shelving, gate order, filing cabinets, and the signed record.
6. **Koru Bell Tower:** vertical climb, bell and rope, narrow landings, city beyond the openings, and the witness roll.

### Implementation constraints

- Use crisp, deliberate 1-bit black/white compositions with the existing restrained red accent language. Do not introduce gradients or generic stock-looking panels.
- Each location needs its own focal point, silhouette, depth cues, and scene-specific details at the actual game aspect ratio.
- Keep artwork components modular and below the repository's 500-line code-file limit. Prefer small scene components or data-driven SVG primitives over adding another several-hundred-line conditional to `SceneArt.tsx`.
- Preserve the existing dither/bleed treatment as a lighting or texture layer; it must not erase the bespoke composition.
- Give each panel an accurate accessible label.

### Acceptance criteria

- All six scenes render through their own art identifiers.
- No required location maps to the old generic rooftop, room, police, or seawall composition.
- Artwork remains legible at the scene panel's rendered size and under supported night-bleed modes.
- Existing Chapter 1 artwork remains unchanged.

## Phase 3 — Chapter 2: Dedicated storm-drain rescue encounter

**Goal:** Replace the gallery template with a purpose-built rescue chase whose objective is to get three residents to safety while the tide rises.

### Deliverables

- Add a distinct encounter identity, configuration, map, units, and rules for the drain chase. Do not overload the Koru Bellhouse Gallery's cover and exits.
- Represent Milo, available companions, pursuers, the sluice/grate, the stair exit, and three civilian rescue objectives on a drain-appropriate map.
- Advance the tide by one row every two turns. Make the changing waterline visible and enforce its consequences in movement/occupancy rules.
- Let the player reach, assist, carry, and evacuate residents. The encounter must track each resident independently; losing each resident reduces the witness total by 2.
- Use the Phase 1 seeded chase origin and resident set. Ensure station/market/mill variants change the encounter setup and framing, not just a line of flavour text.
- Preserve a meaningful non-combat/clever escape route where specified in the story choices.
- Return to the correct story node after escape, rescue, defeat, or bargain; do not accidentally route back to the Chapter 1 flow.

### Acceptance criteria

- All three residents can be rescued, some can be lost, and each loss applies exactly one −2 Witnesses penalty.
- The tide advances deterministically at the specified cadence and cannot advance twice for the same turn.
- The encounter cannot be won by defeating every enemy while leaving rescue objectives unaccounted for.
- Companion orders, rescue state, outcome text, and story return all work in two-/three-companion party modes.
- Chapter 4's gallery setup is unaffected.

## Phase 4 — Chapter 4: Dedicated Brant-Sato gallery encounter

**Goal:** Make the Koru Bellhouse fight a distinct confrontation, not a second instance of the drain or test-grid setup.

### Deliverables

- Give the encounter its own identifier and configuration, while retaining reusable grid primitives where that is genuinely shared.
- Match the story bible's force composition: Brant-Sato and four guards, with display cases/plinths as meaningful cover.
- Implement the gallery's breaker and display-case scenery interactions as tactical choices with distinct consequences.
- Use the Phase 1 guard-state variation (asleep, doubled, or playing cards) to change starting positions, awareness, or enemy readiness.
- Keep the three documented resolution approaches meaningful: defeat Brant-Sato, arrest him with the required evidence/companion context, or talk him down where the evidence supports it.
- Preserve the existing return-node pattern and ensure the register, ledger, stamp, and hair-oil evidence affect the appropriate outcomes.

### Acceptance criteria

- The encounter contains Brant-Sato and four guards in the standard/doubled case, with a distinct asleep case.
- Display-case cover, breaker, and gallery-specific tactics function on the gallery map only.
- Arrest/talk-down outcomes check their actual prerequisites; a missing clue cannot be silently treated as proof.
- The player returns to Sable-Ng's offer with encounter outcome and story flags intact.

## Phase 5 — Chapter 5: Sable-Ng's bespoke card duel

**Goal:** Keep the player-facing argument vocabulary while giving Sable-Ng his own opponent AI and chapter-ending pressure mechanic.

### Deliverables

- Add Sable-Ng-specific opponent cards: **Order**, **Peace**, **Necessity**, and **Grief**, with individually described effects and readable combat-log feedback.
- Keep the Better Milo deck and its existing behaviour isolated from Sable-Ng's AI.
- Every third Sable-Ng turn, apply the canonical witness penalty of −1 as Sable-Ng holds the room while the roll is read. Make the counter/next penalty visible in the duel UI and log; never apply the penalty on an ordinary Better Milo turn.
- Truth damage doubles only when the player has actual qualifying proof. Define and test the proof predicate from the game's evidence flags/items (including the signed gate order and true register); do not use a vague truthy flag that can be set without possessing the evidence.
- Preserve the existing Sable-Ng starting-Resolve reduction to 7 when the Pillai-Nguyen secret is known.
- Make the duel title, opponent panel, rules summary, and log opponent-specific. Maintain rescue, bargain/refusal, and story-return behaviour.

### Acceptance criteria

- Sable-Ng never draws Better Milo cards, and Better Milo never draws Sable-Ng cards.
- The four Sable-Ng cards are all reachable and have distinct effects.
- The witness penalty occurs on exactly every third Sable-Ng turn, one witness at a time.
- Proof-backed Truth does exactly double its normal damage; unproven Truth does not.
- Existing Better Milo tests/behaviour remain unchanged.

## Phase 6 — Chapter 5: Individual companion betrayal vignettes

**Goal:** Turn Roll Call into companion-specific story events while preserving the existing warning-first Trust contract.

### Canonical betrayal cast and beats

- **Kale-Mbaye:** takes the case/file to Sable-Ng for protection.
- **Aunty Philo Mensah-Lobo:** trades names to protect her licensed-room licence.
- **Ren Ito-Khan (Latch):** sells the drain route.
- **Asha Gawde-Diallo:** turns the residents away.
- **Biscuit:** runs to Sable-Ng's clerks.
- **Nira:** is not part of this betrayal list; she retains her independent investigation and must not be given an invented betrayal route.

### Deliverables

- Resolve eligible betrayals as individual scenes with unique staging, dialogue, choice, state change, and consequence. Do not show the same generic stairway vignette for every companion.
- Preserve the existing Trust 1 warning scene before a Trust 0 departure/betrayal. The bible's Chapter 5 “Trust 2 or less acts now” rule must be reconciled with that invariant: a companion at Trust 2 or 1 can be called into their Chapter 5 event, but a companion who has not received their mandatory warning must not be silently moved to Trust 0.
- Handle multiple eligible companions in a deterministic, save-safe sequence; the current game state has a single pending-warning slot, so event sequencing must not overwrite an unresolved warning.
- Use the existing companion-specific plain-truth win-back roll (d20 + effective Mouth vs 12) and bespoke confrontation copy. Avoid duplicating or bypassing that rule.
- Keep party membership, companion status, trust, witness/evidence consequences, and ending evaluation consistent after each vignette.

### Acceptance criteria

- Each eligible betrayer gets their own scene and only their own canonical consequence.
- Multiple betrayals resolve one at a time without dropping events or overwriting a pending warning.
- Warning-first, Trust 1, Trust 0, party removal, and win-back semantics remain coherent.
- Nira does not betray, and current generic warning scenes continue working outside Chapter 5.

## Phase 7 — Integration, saves, and regression verification

**Goal:** Verify the complete five-chapter run and keep future changes safe.

### Deliverables

- Add focused deterministic tests for variation generation, old-save migration, each bespoke encounter's rules, the Sable-Ng witness cadence/proof multiplier, and multi-companion betrayal sequencing.
- Add story-flow regression coverage for each encounter's return node, both rescue and loss outcomes, and relevant endings.
- Add a fixed-seed playthrough matrix that exercises variation branches rather than relying on one lucky seed.
- Run TypeScript lint/build and the focused test suite. Add CI checks if the repository's workflow configuration is introduced as part of this phase.
- Record manual visual verification for each new scene at desktop and narrow viewport sizes, with bleed modes enabled/disabled.
- Audit changed code files against the 500-line limit. Split new logic into small modules; when an existing oversized file must be touched, avoid expanding it further and extract the relevant subsystem where practical.

### Acceptance criteria

- TypeScript check and production build pass.
- Focused tests pass for fixed seeds and adversarial edge cases (zero residents saved, all residents saved, multiple betrayals, save/load mid-encounter).
- A complete playthrough can reach each intended ending without invalid node IDs, dead ends, duplicate witness penalties, or lost companion events.
- Existing Chapter 1 combat, Better Milo duel, warning modal, save/load, replay modes, and endings continue to work.

## Delivery protocol

- Work phase-by-phase on `work/ch2-5-completion`; do not commit directly to `main`.
- Each completed phase gets a focused commit with its own tests/verification notes.
- Keep changes reviewable and preserve the current game while the new encounter implementations are introduced.
- Open/update a pull request against `main` for review. Do not merge it without explicit approval.
- Report what was actually implemented and what was actually verified. A GitHub commit alone is not evidence that the app builds or plays correctly.

## Suggested implementation order

`Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7`

The variation data model comes first because Chapters 2–4 encounter and scene variants depend on it. Artwork can proceed alongside later encounter implementation after the new scene identifiers are stable, but all phases should land in the above dependency order to keep integration predictable.
