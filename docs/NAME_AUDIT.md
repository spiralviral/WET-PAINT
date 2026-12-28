# Phase 0 — Global Name and Canon Audit

**Status:** Implemented on `work/ch2-5-completion`; provisional until Phase 8 user sign-off.  
**Canonical naming register:** `docs/WORLD_CANON.md`  
**Story source:** `public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md`

## Locked provisional decisions

- Every named human has exactly two visible name parts: one given name and one family name.
- Given/family name combinations deliberately draw from different global naming traditions.
- Hyphenated compound surnames are no longer part of the visible cast.
- All people and populations remain mixed-ancestry. A name is not a declaration of a character's race, ethnicity, language or complete ancestry.
- Nicknames and forms of address remain: Latch, Aunty Mina, Dr. Noor, Inspector Diallo and Okoye.
- Geography remains a stable set of invented international-sounding names, not randomly renamed for each playthrough.

## Provisional cast register

| Character / role | Visible name | Alias / usage |
| --- | --- | --- |
| Protagonist | Milo Okafor | Milo |
| Investigator | Aoife Mensah | Aoife |
| Brother / map surveyor | Idris Mensah | Idris |
| Night clerk | Pavel Costa | Pavel |
| Regional Registrar | Marek Okoye | Okoye |
| Deputy Registrar | Elias Ndlovu | Ndlovu / Deputy Registrar |
| Civic Warden | Rafael Zhang | Rafael |
| Civic Warden | Samir Petrov | Samir |
| Inspector / companion | Sofia Diallo | Inspector Diallo |
| Bar owner / companion | Mina Alvarez | Aunty Mina |
| Smuggler / companion | Kofi Sokolov | Latch |
| Pump operator / companion | Yuki Baptiste | Yuki |
| Doctor | Noor Oliveira | Dr. Noor |
| Trumpeter / witness | Lena Haddad | Lena |
| Lodger | Bastian Nguyen | Bastian |
| Sign-painter | Camille Abebe | Camille |
| Dock-gate contact | Soren Mbaye | Soren |
| Gallery guard | Tomas Adeyemi | Tomas |
| Gallery guard | Amina Volkov | Amina |
| Talking stray | Biscuit | Non-human; no human ancestry assigned |

## Source surfaces updated

The cast/world-name pass has updated:

- Canonical story bible, README, metadata and world-canon documentation.
- Character and companion profiles.
- Chapter 1 and Chapters 2–5 dialogue, speaker labels, scene titles and choices.
- City locations, encounters, ending text, rumours, relics, journal/alignment descriptions, inventory clues, replay text and the Thirtieth Name clue.
- Title screen, chapter selector, city map, scene art labels, portrait names, story view, summary, tutorial/warning surfaces, combat/card/grid UI, companion order UI and side ledger.
- Random seed vocabulary and bleed-mode visual copy.

## Compatibility kept deliberately

These are internal implementation identifiers, not visible character names. They remain stable to avoid silently breaking existing saves or references:

- Character/companion IDs such as `nira`, `kale`, `philo`, `latch` and `asha`.
- Existing scene/node IDs such as `ch2_pillai`, `tank_bunder`, `philos_bar` and `zoya_rooftop`.
- Portrait selector keys such as `nira`, `more` and `jadhav`.
- Existing flag names and save fields.

Do not present these identifiers as visible labels. Any future identifier migration must be explicit, versioned and tested against legacy save slots.

## Static audit result

The targeted static source sweep checked the story bible, world and implementation documents, data modules, story/encounter systems, major UI components, portrait and scene-art labels, replay data, optional lore and supporting game logic for the retired compound names and prior full names. The checked source surfaces now use the provisional two-part register. Stable internal IDs are the deliberate exception.

This is a source-text audit, not a typecheck, production build or browser playtest. Runtime verification is reserved for Phase 7, where it can cover the complete game and seeded branches together.

## Phase 8 sign-off still required

These names are provisional until the final sign-off phase. At Phase 8 the user can approve the register as-is, request substitutions, or defer individual names. Any requested changes will be propagated consistently and retested before the PR is marked ready.
