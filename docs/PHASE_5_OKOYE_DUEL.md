# WET-PAINT — Phase 5: Marek Okoye Card Duel

**Status:** **Complete and validated** on December 28, 2026. GitHub Actions run #108 (`52317552694`) passed all required checks.
**Branch:** `work/ch2-5-completion`
**Scope:** A bespoke Chapter 5 opponent path. The Chapter 3 Better Milo duel remains behaviourally unchanged.

## Implemented rules

- Okoye has an explicit opponent identity. Legacy saves infer it from the existing saved opponent name; no game-version bump or destructive migration is required.
- His replies cycle in the authored argument order: **Order, Peace, Necessity, Grief**.
- Existing effect primitives only: damage values 2 / 1 / 3 / 2, with Grief restoring 1 Resolve. No new status system is introduced.
- The Lodger ink-secret flag preserves the existing 7-Resolve start; otherwise Okoye starts at 10.
- Truth deals 6 Resolve damage only when both `proof_order` and `register === 'whole'` are present. Otherwise it deals 3. Yukimed Truth remains exclusive to Better Milo.
- One Witness is lost after completed Okoye replies 3, 6, 9, and so on. A blocked reply still counts; a defeat before the reply does not. Witnesses cannot fall below zero.
- The duel UI presents the Registrar, his four-card cycle, the proof requirement, Witness count and countdown. Okoye has separate scenery and bargain copy.
- Better Milo retains his existing shuffled deck, RNG use, Lie recovery and Yukimed Truth rules.

## Compatibility and boundaries

- Existing encounter ID, Chapter 5 start choice, `sable_secret_known`, story-return node and player card IDs remain stable.
- New opponent and completed-turn fields are optional for old saves. Missing completed-turn state is derived from `round - 1`.
- No package or lockfile changes.
- `src/types/game.ts` and all new source files remain within the 500-line limit.
- No new story-bible canon, ending condition, or global Registry outcome is introduced.

## Verification results

- TypeScript check: passed.
- Automated game rules: **52 passed, 0 failed**.
- Production build: passed.
- Chapter 2 drain desktop/mobile smoke: passed.
- Chapter 4 gallery desktop/mobile smoke: passed.
- Chapter 5 Okoye desktop/mobile smoke: passed. It verified the opponent-specific title and deck, proof condition, the first three replies, Witness reduction from 29 to 28, no Better Milo Yukimed selector, no browser errors and no horizontal mobile overflow.
- Workflow: [GitHub Actions run #108](https://github.com/spiralviral/WET-PAINT/actions/runs/52317552694).
- Screenshot artifact: `wet-paint-browser-review` (ID `18060350163`).

The artwork-only Phase 2 visual review was skipped as expected because Phase 5 did not change artwork.
