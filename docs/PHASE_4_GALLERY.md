# Phase 4 — Koru Bellhouse Gallery Encounter

**Status:** Implemented; automated validation and desktop/mobile browser smoke passed.

## Encounter structure

The gallery roster is Deputy Registrar Elias Ndlovu plus four guards. Existing gallery map size, exits, cover tiles, stable unit IDs and the Chapter 4 return route are preserved.

| Unit | Tactical role | Behaviour |
|---|---|---|
| Ndlovu | Commander | Advances on Milo and telegraphs direct attacks. |
| Guard Tomas Adeyemi | Protector | Moves into display-case cover on Ndlovu's flank and holds that tile. |
| Guard Amina Volkov | Flanker | Uses a different movement priority to circle toward Milo. |
| Guard Ivo Mensah | Interceptor | Pressures the nearest active grid companion; falls back to Milo if none is deployed. |
| Guard Leena Das | Breaker | Moves to block the north exit nearest Milo. |

## Telegraphs and persistence

- Each active enemy receives a typed intent snapshot containing its unit ID, target ID, target coordinates, action and display text.
- The snapshot is stored in GridCombatState, so ordinary save/load serialisation preserves it.
- The player sees the next intentions before ending the turn.
- Enemy movement uses the saved target coordinates instead of silently selecting a new target at resolution.
- A telegraphed attack resolves only if Milo remains on the announced tile; moving away evades that strike.
- Intent snapshots refresh after enemy turns and after player actions that change guard status.
- Older saves without an intent array remain compatible: the UI reconstructs their displayed intentions and the enemy turn uses the fallback target resolver.

## Guard conditions

- **Asleep:** the four guards do not act until gallery noise wakes them. Attacks, scenery actions and companion orders trigger the wake-up.
- **Doubled:** the same four guards gain one movement point and one range point; no additional enemies are created.
- **Playing cards:** all four guards begin off balance, reducing their attack accuracy.

## Evidence and outcomes

- **Fight:** the grid-combat route remains available without evidence prerequisites.
- **Arrest:** requires Inspector Sofia Diallo (kale) in the active party, plus room_stamp_seen and room_ledger_seen. The choice remains visible but locked when requirements are missing.
- **Talk-down:** requires the ledger page in hand (ledger_page) and the Room 19 ledger evidence (room_ledger_seen).
- Both non-combat outcomes return to Okoye's offer and set distinct flags: brant_arrested and brant_talked_down.
- **Biscuit evidence:** with Biscuit active and room_mud_seen, an optional inspection identifies the hair oil on Ndlovu's collar and records biscuit_hair_oil_identified.

Inspector Diallo is only deployed as a grid unit when he is both in the saved party and active. The companion-order panel is derived from the saved active party rather than a fixed list.

## Module boundaries

The previous extraCombatEngine.ts implementation has been separated into focused modules while preserving its public exports:

- galleryGridSupport.ts — shared grid rules, logging, nerve checks and encounter completion.
- galleryGridEngine.ts — gallery setup and player actions.
- galleryEnemyTurn.ts — saved-intent enemy-turn resolution.
- cardDuelEngine.ts — existing card-duel mode.
- galleryTactics.ts — deterministic role targets and intent construction.
- extraCombatEngine.ts — compatibility export facade and universal rescue routing.

All new and extracted modules are below 500 lines. No dependencies or lockfiles changed. The optional intent field requires no game-version bump.

## Verification

GitHub Actions run #102 (52308993655):

- TypeScript check passed.
- 41 automated tests passed.
- Production build passed.
- Existing Chapter 2 drain desktop/mobile browser smoke passed.
- Chapter 4 gallery desktop/mobile browser smoke passed: 64 board tiles, Ndlovu plus four guards, five saved tactical intentions, no browser errors, no horizontal overflow.
- Browser screenshots uploaded as workflow artifact wet-paint-browser-review (artifact ID 18056071845).

The gallery browser review is also available through scripts/phase4-gallery-browser.mjs and gallery-review.html.
