# Phase 1 — Seeded Variations and Procedural Director Foundation

**Branch:** `work/ch2-5-completion`  
**Scope:** Chapter 2–4 seeded variations, save migration, deterministic Director contracts.  
**Verification:** Passed on December 28, 2026. GitHub Actions run #27 (`52299992297`) on commit `7342f15b436debfcdd8bfe87dae5a5eb48bd1b01` passed TypeScript, all 24 game tests, production build and desktop/mobile Chapter 2 drain browser smoke. Uploaded artifact: `wet-paint-browser-review` (`18052435907`).

## Seeded story variation

The game stores all new variation dimensions in `GameState.variations` at new-game creation. Each dimension is derived from its own seed-keyed stream in `seedVariationResolver.ts`; revisiting a scene does not roll again.

| Chapter | Saved variation | Runtime effect |
| --- | --- | --- |
| 2 | Chase origin | Changes the Chapter 2 opening location/copy and the later chase narration. |
| 2 | Bastian's activity | Changes the Night Pharmacy Arcade narration. |
| 2 | Resident set | Supplies three distinct named roles to the rescue board. The `left` / `middle` / `right` IDs and positions remain fixed. |
| 3 | Better Milo appearance | Changes scene location, art mapping and authored line. |
| 3 | Party venue | Changes party location, art mapping and venue-specific copy. |
| 3 | Clinic timing | Changes the displayed time-of-day and clock label. |
| 4 | Entry route | Selects the run's vents, sluice or front-door route choice. |
| 4 | Guard condition | Changes the gallery scene copy and encounter setup. |
| 4 | Trapped clock minute | Changes the Aster Records Hall clock display. |

The canonical node registry is never mutated. The App resolves a display copy, retaining the existing node IDs, line IDs and return flow.

The gallery guard setup is data-driven: **asleep** starts the two guards shaken and off balance; **doubled** increases the existing guards’ movement and range to represent overlapping patrol coverage without adding enemy units; **playing cards** starts the two guards distracted and off balance. This is setup variation only; Phase 4 will add the full role/intent AI and evidence-aware resolution.

## RNG and save compatibility

- The four original Chapter 1 rolls remain in the same order and consume the same four main-RNG draws.
- Chapter 2–4 variations use independent streams based on the saved seed and stable variation keys.
- Director Oracle/location results use separate seed + version + context-key streams. They do not advance `GameState.rng`.
- Save version increments from 1 to 2. The existing `wet_paint_saves_v1` storage key and three slots are unchanged.
- Migration keeps valid Chapter 1 values exactly. Missing/invalid legacy Chapter 1 values are reconstructed through a local copy of the original four-roll pipeline. Missing/invalid Chapter 2–4 values are derived from the saved seed. The saved live RNG and unrelated game state are not modified.
- The Director state is JSON-serializable and initialised for new games and migrated saves.

## Procedural Director foundation

**Oracle:** Five registered, authored questions. Each has four authored classes: Yes, Yes-but, No, No-but. Results store question ID, context ID, modifier, natural/modified roll and resolved copy. Repeating the same question/context key returns the saved result. The current four equal d20 bands and ±3 modifier clamp are provisional; Phase 8 owns probability tuning.

**Location detail:** Six independently seeded d12 channels—pressure, trace, environment, person, object and incident—with 12 curated entries each. City visits key snapshots by day, location and slot; the six selected details are persisted and appended to the visit reaction. A City Time visit still consumes exactly its original single live d6. These entries are optional flavour; they do not change evidence, resource totals, rumours or mandatory plot facts.

There is no free-text AI, external model/API dependency, arbitrary NPC generation, new rumour manifestation, event scheduler or general enemy-intent AI in this phase. Optional NPC/rumour eligibility, broader city-event tables and tactical intent work belong to later phases.

## **Twelve regression tests added**

`src/game/seededDirector.test.ts` covers:
1. Same-seed variation equality.
2. Multi-seed coverage of every enumerated option.
3. Exact preservation of all four Chapter 1 values and live RNG state.
4. Runtime scene variation without mutation of canonical nodes.
5. Distinct labels across all three resident sets.
6. Resident identities installed on the rescue board with stable IDs and coordinates.
7. Actual gallery setup for asleep, doubled and playing-cards conditions; the doubled state changes existing guard stats without adding units.
8. Oracle registration, deterministic results, persistence and idempotency.
9. Six independent d12 location channels and JSON reload.
10. City Time's unchanged one-d6 live RNG cadence.
11. Legacy save migration preserving Chapter 1 values and unrelated state.
12. Recovery from malformed variation fields without changing the live RNG.

The test script now includes all `src/game/*.test.ts` files. No dependency or lockfile changes are required.
