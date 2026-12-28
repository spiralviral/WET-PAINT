# 2D6 Dungeon — design inspiration notes for WET-PAINT

**Reference:** Toby Lancaster, *2D6 Dungeon* (DR Games), including the rulebook and the designer's public project page.

- Rulebook reference: https://www.rulespal.com/2d6-dungeon/rulebook
- Project page: https://d-r-games.itch.io/2d6dungeon

## Why this reference matters

*2D6 Dungeon* is a solo dungeon crawler in which exploration procedures, spatial layout, tables and persistent player records work together. The useful lesson for WET-PAINT is not "add more random tables". It is to make the physical space and the procedure that explores it reinforce one another.

## Principles adapted for WET-PAINT

### 1. Space should be legible and actionable

A location is not merely a mood illustration. Its composition should communicate the geography that matters to play: entrances, exits, routes, elevation, obstacles, cover, hazards, evidence focal points and objects that can be used.

For WET-PAINT, this means a flooded underdrain should visibly explain the relationship between the culvert, sluice, waterline, rescue stairs and residents. A bell tower should read vertically, with landings, rope, bell mechanism and witness positions.

### 2. Discoveries should persist

A discovered room or route should not be silently replaced by a new roll on revisit. WET-PAINT should preserve authored location identity and, in later gameplay phases, persist discoveries and consequences against stable scene/visit IDs.

### 3. Improvisation should be contextual

The useful *Ingenious Use* idea is that a player can apply a plausible object or environmental feature in an unexpected way. WET-PAINT should express this through authored, context-sensitive interactions rather than unrestricted free-text simulation or external AI.

Examples for later phases:
- A loose plank can bridge a gap, become a lever or obstruct a pursuer if the geometry supports it.
- A noisy cabinet can be forced open at the cost of attracting attention.
- A bell rope can alter a scene or signal witnesses when its mechanism is accessible.

These are examples of design affordances, not new canonical plot facts or implemented actions.

### 4. Tables should be connected, curated procedures

The lesson from room-specific tables and distinct dice procedures is that results should belong to the place and situation being explored. A location-specific result should not contradict the established geography, story facts or mandatory evidence.

The existing Procedural Director design already adopts six independent location channels (threat, optional trace, environment, incidental person, object/resource and incident). Lancaster's approach strengthens the requirement that each channel draw from curated, location-appropriate entries and stable visit snapshots.

### 5. Record the player's history

A persistent narrative record can make discoveries, clever actions and consequences feel like part of one continuing city. WET-PAINT's Side Ledger is the natural home for this direction; later phases can add authored entries when meaningful actions occur. It should not become a noisy log of every dice roll.

## Dice-system lessons — defer implementation

- **2D6:** two six-sided dice produce a bell-shaped sum distribution, with middle totals more common than extremes. This is a useful candidate for uncertain social/world questions where ordinary outcomes should dominate.
- **D66:** two distinguishable six-sided dice can index 36 curated results. This can support richer optional tables without pretending the results are evenly distributed if the dice are actually rolled and read as tens/ones.
- These are references for future rules evaluation only. Do not change WET-PAINT's existing RNG, Oracle odds or combat checks during Phase 2. Record any probability redesign for the Phase 8 decision register.

## Boundaries

WET-PAINT is not becoming a dungeon crawler or a tabletop emulation. Do not copy *2D6 Dungeon*'s prose, art, tables, layout, names or distinctive expression. Adapt only broad design principles to a noir detective city with authored locations, authored central clues and deterministic save-safe procedures.

## Phase 2 art requirements derived from this review

Every location composition must make its playable geometry readable at native size and remain legible in the existing 1-bit black/white treatment with restrained red accent. Do not use random runtime art generation. Procedural details, when implemented later, may select only supported overlays or props that preserve the base composition and clue readability.


## Related TTRPG tool survey

See [TTRPG_TOOLS_RESEARCH.md](./TTRPG_TOOLS_RESEARCH.md) for a tool-by-tool applicability review and specific Phase 3 implications.
