# Phase 3 — Chapter 2: The Rising Tide

**Encounter ID:** `ch2_drain_rescue` · **Location:** Saltline Underdrains · **Return:** `ch2_refuge`

## Encounter structure

A dedicated encounter rendered inside the existing grid-combat screen. The Koru Bellhouse gallery engine and map remain unchanged.

Milo moves up to three orthogonal tiles once per turn and takes one action. The board has a central sluice, three separate resident positions, a north stair exit, a plank position and a west back-grate exit that is available only when Latch is active in the party.

The sluice must first be opened with one action. Milo must then reach and pull each resident through with a separate action. Each resident has an independent `trapped`, `following`, `saved` or `lost` state. Following residents travel with Milo; they are saved only when he reaches an exit. Any resident still trapped at escape is lost.

## Rising tide

The waterline advances one board row after every two completed player turns. The row and countdown are visible and saved. A trapped resident caught by the flood is marked lost and costs exactly two Witnesses. Each resident's penalty marker prevents duplicate deductions after another turn or save/reload. A surge that catches Milo costs one Composure.

The dry mill plank is a one-use action. It delays the next surge by exactly one completed player turn. Timing is deterministic; it does not add a hidden dice roll.

## Pursuers and companions

- **Lantern bearer:** closes on Milo and telegraphs a baton strike.
- **Stair blocker:** tries to occupy and hold the north stair mouth.
- **Sluice cutter:** approaches the nearest trapped resident and telegraphs an attempt to seize them.

Intent is visible before the enemy turn, stored with the encounter and recalculated after Milo moves or a resident is rescued. Intent planning consumes no main RNG. Attack checks use the existing seeded RNG and roll log.

The existing companion-order panel is available for active party members. Trust/personality rules are unchanged. Successful orders translate their existing effects into drain support: cover blocks an incoming strike, nerve pressure leaves the nearest pursuer off balance, direct damage hits that pursuer, and composure support restores Composure. Refusals are logged and still consume the action.

## Outcomes and compatibility

- Reaching an exit saves each resident already pulled through the sluice. A following resident is safe; a trapped resident is lost for −2 Witnesses.
- Saving all three grants Good +1. Partial rescue persists as a numeric story flag and does not receive the all-three bonus.
- If Latch is in the active party, he can open the west back grate. Without Latch, the alternate exit cannot be created.
- At zero Composure, the existing Scar system and Aoife/Biscuit rescue choices remain in use; the scene returns to the refuge.
- Encounter state is part of `GameState` and uses the existing save slots. Older saves load with `drainRescue: null`; save key and Chapter 1 RNG sequence are unchanged.
- The three residents retain stable west/centre/east identifiers. No random names, ancestry or mandatory story facts are generated. Phase 1's seeded chase-origin/resident-set variations have not been implemented yet; this encounter currently uses its authored fallback positions. Wire the Director data into the encounter when Phase 1 is delivered.
- The authored safe-plank and rush choices remain available.

## TTRPG design application

Dungeon Scrawl and Inkarnate informed tactical-map readability, not imported assets. AnyDice informed explicit deterministic tide timing over hidden chance. Kobold+ Fight Club's encounter-review idea is translated into rescue-turn, Composure, Witness-loss and escape-route tests; D&D XP/CR values are not used.

## Automated acceptance

`src/game/drainRescueEngine.test.ts` covers deterministic setup without main-RNG advancement, two-turn tide cadence, one-time resident penalties, sluice opening, three independent rescue actions, full and partial rescue, plank timing, Latch's conditional exit, telegraphed intent updates, companion support, JSON save/reload and the existing downed-rescue path.

**Verified:** GitHub Actions run #18 (`52216867277`) on commit `270459bd8c36df1847756c88fc997bb6b6107f84` passed TypeScript, all 12 rules tests, production build and the desktop/mobile browser smoke. The uploaded artifact `wet-paint-browser-review` is ID `18017209815`; the desktop/mobile encounter screenshots were manually inspected. The smoke mounts the real encounter component and verifies the 64-tile board, sluice opening, separate resident-rescue action, optional plank/Latch actions, no browser errors and no mobile horizontal overflow. The Phase 2 desktop/mobile/bleed screenshot matrix remains available for Phase 2 commits/manual dispatch.

**Deferred dependency:** Phase 1 seeded chase-origin/resident-set variations are not yet implemented. The current Chapter 2 encounter uses the authored fallback origin and stable resident positions until that Phase 1 data resolver is delivered.
