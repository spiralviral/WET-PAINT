# TTRPG tools — research and adaptation decisions

**Context:** A video survey of ten D&D/TTRPG tools. This document records which capabilities transfer to WET-PAINT and which should remain external references. The game is a tightly authored, single-player noir RPG with deterministic state, bespoke 1-bit illustrations, and no external AI dependency.

## Tool-by-tool assessment

| Tool | What it is useful for | WET-PAINT decision |
| --- | --- | --- |
| [Dungeon Scrawl](https://www.dungeonscrawl.com/) | Fast room/dungeon geometry, grid sizing and export to virtual-tabletop formats. | **Use as a design reference for Phase 3–4 tactical layouts.** Start with clear walls, routes, elevations, hazards and cover. It is not a runtime dependency and its dungeon aesthetic is not the target art style. |
| [AnyDice](https://anydice.com/) | Inspecting complete probability distributions for dice procedures, modifiers and damage. | **Use as a balancing reference.** Analyse 2d6 social/Oracle bands, d20 checks, damage ranges, rescue risk and tide pressure before locking numbers. Translate approved probabilities into local deterministic code; do not call the site at runtime. |
| [The Homebrewery](https://homebrewery.naturalcrit.com/) | Markdown/CSS authoring and preview of structured homebrew rules documents. | **Use as a documentation-format reference only.** Keep the authoritative rules in repository Markdown; do not copy its proprietary layout or imply D&D rules compatibility. |
| [Fantasy Name Generators](https://www.fantasynamegenerators.com/) | Broad name and description brainstorming across fictional settings and real-world naming contexts. | **Do not use to generate canonical human names.** WET-PAINT's cast names and two-part naming conventions are authored and locked; random name/race associations would undermine canon. Could be used only for non-canonical throwaway placeholders after manual review. |
| [Inkarnate](https://inkarnate.com/) | Detailed world, city, interior and battle-map composition using assets, terrain, lighting and shapes. | **Use as a spatial-composition reference, not an art pipeline.** Its layered map workflow can help plan readable overhead geometry, but final location art remains original, 1-bit SVG and should not depend on imported asset libraries. |
| [Hero Forge](https://www.heroforge.com/) | Browser-based 3D character customisation and physical/digital miniature output. | **No implementation fit.** WET-PAINT has authored portrait panels and no miniatures, 3D asset pipeline or tabletop printing target. Avoid creating a 3D dependency. |
| [Obsidian](https://obsidian.md/) | Local Markdown knowledge base, backlinks, local/global graph views and chronological graph exploration. | **Adopt the information-architecture lesson, not the app.** Keep related canon, characters, locations, clues, scenes and consequences cross-linked in repository Markdown. Git remains the source of truth; no Obsidian vault requirement. |
| [Fast Character](https://fastcharacter.com/) | Fast D&D character-sheet and pre-generated character creation. | **No implementation fit.** The player protagonist is fixed and the cast is authored. A random character builder would change the game's premise. |
| [Kobold Fight Club](https://koboldplus.club/) | Party-aware encounter generation and difficulty estimation against D&D-specific XP/CR models. | **Use only as an encounter-review checklist.** The original Kobold Fight Club and current Kobold+ Fight Club are distinct; K+FC exposes D&D-specific generation strategies. Its XP/CR categories must not be treated as valid balance scores for WET-PAINT. Use WET-PAINT metrics: expected incoming Composure per round, time-to-rescue, resident survival, action economy, route viability, and meaningful non-combat exits. |
| [ReRoll](https://reroll.co/) | Pixel-art character creator and digital character-sheet presentation. | **Visual reference only.** Consider the clarity and portability of character cards, but retain WET-PAINT's hand-authored silhouettes, limited 1-bit palette and existing portrait language. Do not introduce a race-picker or generated portraits. |

## Concrete application to Phase 3 — Saltline Underdrains

1. **Dungeon Scrawl / Inkarnate:** Use a top-down tactical sketch to validate the culvert, sluice, raised dry plank, side pipe, stair exit, tide gate, cover and three resident positions before finalising the SVG/board. Every tile should make a movement or hazard rule obvious.
2. **AnyDice:** Calculate the risk envelope for each tide step and enemy attack. Prefer deterministic round thresholds for the rising water; use dice only for explicitly uncertain actions. A rescue should be difficult because of decisions and limited actions, not opaque randomness.
3. **Kobold+ Fight Club lesson:** Do not use D&D XP budgets. Run fixed-seed scenario tests for the current party size and companion availability; report rescue success, casualties, Composure loss and round count.
4. **Obsidian lesson:** Keep the rescue event, resident states, route flags, tide state and witness consequences linked in the project docs and persisted in the game save.
5. **ReRoll lesson:** Any resident/companion board token must remain readable at 1-bit native size; no new sprite-generation subsystem.

## Hard boundaries

- No third-party service, external API or account is required by the game.
- No D&D rules, XP/CR calculations, race tables or monster stat blocks are imported.
- These are research and design references, not runtime dependencies.
- Canonical identities, story facts and mandatory evidence remain authored.
- External site features may change; re-check the official site before relying on a feature or workflow.

## Official references checked

- Dungeon Scrawl: https://www.dungeonscrawl.com/about
- AnyDice: https://anydice.com/ and https://www.anydice.com/docs/introduction/
- The Homebrewery: https://homebrewery.naturalcrit.com/
- Fantasy Name Generators: https://www.fantasynamegenerators.com/
- Inkarnate: https://inkarnate.com/ and https://help.inkarnate.com/articles/2068557-what-is-inkarnate
- Hero Forge: https://www.heroforge.com/content/ and https://heroforge.com/content/support-docs/digital-models/
- Obsidian: https://obsidian.md/help/obsidian, https://obsidian.md/help/plugins/graph
- Fast Character: https://fastcharacter.com/
- Kobold+ Fight Club (successor/fork): https://koboldplus.club/
- ReRoll: https://reroll.co/
