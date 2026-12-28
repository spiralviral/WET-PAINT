# Phase 3 — Chapter 2: The Rising Tide

**Encounter ID:** `ch2_drain_rescue`  
**Location:** Saltline Underdrains  
**Return node:** `ch2_refuge`

## Encounter structure

This is a dedicated encounter rendered inside the existing grid-combat screen. The Chapter 4 Koru Bellhouse gallery engine and map remain unchanged.

Milo moves up to three orthogonal tiles once per turn and takes one action. The board has a central sluice, three separate resident positions, a north stair exit, a plank position and a west back-grate exit that is available only when Latch is active in the party.

The sluice must first be opened with one action. Milo must then reach and pull each resident through with a separate action. Each resident has an independent `trapped`, `following`, `saved` or `lost` state. Following residents travel with Milo; they are saved only when he reaches an exit. Any resident still trapped at escape is lost.

## Rising tide

The waterline advances one board row after every two completed player turns. The current row and countdown are visible in the encounter header and stored in the save. A trapped resident caught by the flood is marked lost and costs exactly two Witnesses. Each resident's penalty marker prevents duplicate deductions after another turn or a save/reload. A surge that catches Milo costs one Composure.

The dry mill plank is a one-use action. It delays the next surge by exactly one completed player turn. The timing is deterministic; it does not add a hidden dice roll.

## Pursuers and companions

Three distinct pursuer roles act on the enemy turn:

- **Lantern bearer:** closes on Milo and telegraphs a baton strike.
- **Stair blocker:** tries to occupy and hold the north stair mouth.
- **Sluice cutter:** approaches the nearest trapped resident and telegraphs an attempt to seize them.

The planned intention is visible before the enemy turn, stored with the encounter, and recalculated after Milo moves or a resident is rescued. Intent planning consumes no main RNG. Attack checks use the existing seeded RNG and roll log.

The existing companion-order panel is available for active party members. Trust and personality checks are unchanged. Successful orders translate their existing effects into this encounter: cover blocks an incoming strike, nerve pressure leaves the nearest pursuer off balance, direct damage hits that pursuer, and composure support restores Composure. Refusals are logged and still consume the action.

## Outcomes and compatibility

- Reaching the north stairs saves every resident already pulled through the sluice. A following resident is safe; a trapped resident is lost for −2 Witnesses.
- Saving all three grants Good +1. Partial rescue persists as a numeric story flag and does not receive the all-three bonus.
- If Latch is in the active party, he can open the west back grate as an alternate route. Without Latch, that exit cannot be created.
- At zero Composure, the existing Scar system and Aoife/Biscuit rescue choices remain in use; the scene returns to the refuge.
- Encounter state is part of `GameState` and is serialized by the existing save slots. Older saves load with `drainRescue: null`; the existing storage key and Chapter 1 RNG sequence are unchanged.
- The three residents retain stable west/centre/east identifiers. No random resident names, ancestry or mandatory story facts are generated.
- The authored safe-plank and rush choices remain as alternative story paths.

## Related TTRPG design principles

Dungeon Scrawl and Inkarnate informed tactical-map readability, not imported assets. AnyDice informed the preference for explicit deterministic tide timing over hidden chance. Kobold+ Fight Club's encounter-review approach is translated into rescue-turn, Composure, Witness-loss and escape-route tests; D&D XP/CR values are not used.

## Automated acceptance

`src/game/drainRescueEngine.test.ts` checks deterministic setup without main-RNG advancement, two-turn tide cadence, one-time resident penalties, sluice opening, three independent rescue actions, full rescue bonus, plank timing, Latch's conditional exit, telegraphed intent updates, companion support, JSON save/reload preservation, and the existing downed-rescue path.

The branch CI runs `npm test`, type-check, production build and the Phase 2 desktop/mobile/bleed browser regression.
