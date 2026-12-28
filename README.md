# WET-PAINT

A single-player, turn-based noir-fantasy RPG about a painter, a false civic record, and a city where believed lies become real.

## Setting

The game takes place in **Veyra Quay**, a mixed-population charter port governed by the **Meridian Compact**, the sole global government. The Compact’s **Global Civic Registry** stores worldwide identity, residence, land and witness records. Every human person and population in the setting is mixed-ancestry; there are no mono-racial populations or national “types”.

The story’s central lie is local: Regional Registrar Prakash Sable-Ng falsifies the Saltline Terraces resident roll, and the global system repeats it.

## Canonical references

- [World canon](docs/WORLD_CANON.md) — governing reference for global government, mixed-ancestry population rules, full character names, fictional place names and visual direction.
- [Story bible — Version 3.1](public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md) — source for premise, plot, chapters, mechanics and endings.
- [Remaining-work roadmap](docs/REMAINING_WORK_ROADMAP.md) — phased plan for unfinished Chapter 2–5 artwork, encounters, betrayals and seeded variations.

When a naming or setting discrepancy appears, use docs/WORLD_CANON.md for world terminology and the Version 3 story bible for plot canon. Do not silently reintroduce the superseded Kajal Bunder / Tank Bunder / Salt Chawls labels.

## Run locally

Requirements: Node.js and npm.

    npm install
    npm run dev

The development server uses Vite on port 3000. Production checks:

    npm run lint
    npm run build

## Project structure

- src/data/ — character, chapter, encounter, rules, location and story data.
- src/game/ — deterministic story/combat logic, save handling and supporting systems.
- src/components/ — story, combat, map, journal, portrait and menu interfaces.
- public/assets/aistudio/ — canonical story bible source.
- docs/ — world canon and implementation roadmap.

Internal IDs may preserve legacy tokens for save compatibility; visible labels must use canonical world names.
