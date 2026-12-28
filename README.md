# WET-PAINT

A single-player, turn-based noir-fantasy RPG about a painter, a false civic record, and a city where believed lies become real.

## Setting

The game takes place in **Veyra Quay**, a mixed-population charter port governed by the **Meridian Compact**, the sole global government. The Compact’s **Global Civic Registry** stores worldwide identity, residence, land and witness records. Every human person and population in the setting is mixed-ancestry; there are no mono-racial populations or national “types”.

The central lie is local: Regional Registrar **Marek Okoye** falsifies the Saltline Terraces resident roll, and the global system repeats it. Every named human character uses a two-part given-name/family-name combination drawn from different global naming traditions. Names do not define a character’s race or full ancestry.

## Canonical references

- [World canon](docs/WORLD_CANON.md) — global government, mixed-ancestry population rules, two-part names, fictional geography and visual direction.
- [Story bible — Version 3.3](public/assets/aistudio/Wet_Paint_story_bible_3e81b42c.md) — premise, plot, chapters, mechanics and endings, including the expanded Okoye scenes.
- [Campaign thematic framework](docs/CAMPAIGN_THEMATIC_FRAMEWORK.md) — six-step campaign design constraint, working seed question, stakeholder lenses and opening-hour test; subordinate to the story bible.
- [Provisional stakeholder conflict map](docs/STAKEHOLDER_CONFLICT_MAP.md) — evidence-grounded positions and conflict lines for existing people and institutions, with formal factions and unresolved motives deliberately left open.
- [Saltline resident dossier](docs/SALTLINE_RESIDENT_DOSSIER.md) — nine individually developed rescue residents across the three existing seed sets; provisional histories and objects, playable individual requests, saved relationship responses and Chapter 5 callbacks.
- [Okoye antagonist position](docs/OKOYE_ANTAGONIST_POSITION.md) — provisional argument map for Order, Peace, Necessity and Grief; clarifies the civic-trust defence and its limits without rewriting canon.
- [Implementation roadmap](docs/REMAINING_WORK_ROADMAP.md) — dependency-ordered delivery phases, one GitHub commit per completed phase, and final sign-off decisions.
- [Visual/audio and AI Studio production plan](docs/VISUAL_AUDIO_AND_AI_STUDIO_PRODUCTION_PLAN.md) — phased ownership and integration plan for the presentation overhaul.
- [Phase 0 integration contract](docs/PHASE0_INTEGRATION_CONTRACT.md) — frozen baseline, file ownership and visual/audio interfaces.
- [Phase 0 scene-to-art manifest](docs/PHASE0_ASSET_MANIFEST.md) — complete node-to-art map and planned production inventory.
- [Gameplay integrity and presentation audit](docs/GAMEPLAY_AND_PRESENTATION_AUDIT.md) — the next audit specification for story reachability, combat solvability, saves, fixed-seed/offline operation, testing tools, visual language, chapter-specific weather and audio.
- [Phase 1 seeded Director implementation](docs/PHASE_1_SEEDED_DIRECTOR.md) — deterministic Chapter 2–4 variations, save migration, Oracle and location snapshot foundation.
- [Procedural Director design](docs/PROCEDURAL_DIRECTOR.md) — solo-RPG-inspired Oracle, deterministic location details, curated city tables and telegraphed enemy intentions.
- [2D6 Dungeon design notes](docs/2D6_DESIGN_INSPIRATION.md) — spatial clarity, contextual improvisation, persistent discoveries and curated location procedures.
- [TTRPG tools research](docs/TTRPG_TOOLS_RESEARCH.md) — relevance of the ten surveyed tools and their safe application to WET-PAINT.
- [Phase 2 artwork evidence](docs/PHASE_2_ARTWORK_EVIDENCE.md) — six location-to-art mappings and passed desktop/mobile/bleed browser review.
- [Phase 3 drain rescue](docs/PHASE_3_DRAIN_RESCUE.md) — validated rising-tide encounter, individual resident rescue, companion support and test/browser evidence. Phase 1 now supplies seeded rescue identities while preserving the fixed rescue rules.
- [Phase 0 name audit](docs/NAME_AUDIT.md) — provisional two-part cast register and source-sweep notes.

Use the world canon for setting terminology and the story bible for plot canon. The campaign thematic framework guides interpretation and new narrative design; it cannot override either. Internal IDs may retain old tokens for save compatibility; visible names must follow the canon.

## Run locally

Requirements: Node.js and npm.

    npm install
    npm run dev

The development server uses Vite on port 3000. Production checks:

    npm run lint
    npm test
    npm run build

## Project structure

- src/data/ — character, chapter, encounter, rules, location and story data.
- src/game/ — deterministic story/combat logic, save handling and supporting systems.
- src/components/ — story, combat, map, journal, portrait and menu interfaces.
- public/assets/aistudio/ — canonical story bible.
- docs/ — world canon and implementation roadmap.
