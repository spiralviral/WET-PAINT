# WET-PAINT — Phase 6: Chapter 5 Companion Betrayals

**Status:** **Complete and validated** on December 28, 2026. GitHub Actions run #111 (`52322363432`) passed all required checks.
**Branch:** `work/ch2-5-completion`

## Canonical event order

1. Inspector Sofia Diallo — gives the case file to Okoye for protection.
2. Aunty Mina Alvarez — trades resident names to protect her licensed-room licence.
3. Kofi Sokolov (Latch) — sells the storm-drain route.
4. Yuki Baptiste — turns the Saltline residents away.
5. Biscuit — runs to Okoye’s clerks.
6. Aoife Mensah is excluded; her independent investigation is unchanged.

Only companions at Trust 2 or lower and not already departed/betrayed enter the queue.

## Warning-first and event rules

- The first event queue and each companion response are persisted in `GameState`.
- A companion at Trust 2, 1 or 0 who has not received their warning is brought to Trust 1 and receives the existing mandatory warning before their vignette.
- Existing active warnings are preserved. Additional warnings are appended in deterministic order and promoted one at a time.
- Both warning choices leave the Chapter 5 confrontation queued. A promise restores Trust to at least 2 temporarily; dismiss keeps the companion warned. Neither bypasses the vignette.
- The five betrayals resolve one at a time in stable order. Each event sets its own flag, records the selected response and moves only that companion to Trust 0 / betrayed / off-party.
- No additional Witness loss, trait penalty, or ending gate was introduced.
- The existing Journal win-back continues to use d20 + effective Mouth against 12, with the existing companion-specific success/failure lines.

## Save compatibility

- The warning queue and Chapter 5 queue are optional fields, preserving older saves.
- Entering a saved `ch5_betrayals` node without Phase 6 state initializes the sequence once.
- Saving after any warning or event retains the active warning, remaining warning queue, current betrayal, completed events and response choices.
- Duplicate/out-of-order event resolution is ignored; an event cannot depart a companion twice.

## Verification results

- TypeScript check: passed.
- Automated game rules: **66 passed, 0 failed**.
- Production build: passed.
- Chapter 2 drain desktop/mobile smoke: passed.
- Chapter 4 gallery desktop/mobile smoke: passed.
- Chapter 5 Okoye desktop/mobile smoke: passed.
- Phase 6 betrayal desktop/mobile smoke: passed. It verified that the mandatory Trust 1 warning is first, a warning choice does not cancel the Chapter 5 confrontation, Diallo’s distinct vignette appears next, the next event is Mina, and there are no browser errors or horizontal mobile overflow.
- Workflow: [GitHub Actions run #111](https://github.com/spiralviral/WET-PAINT/actions/runs/52322363432).
- Screenshot artifact: `wet-paint-browser-review` (ID `18060958099`).

The artwork-only Phase 2 visual review was skipped as expected because Phase 6 did not change artwork.
