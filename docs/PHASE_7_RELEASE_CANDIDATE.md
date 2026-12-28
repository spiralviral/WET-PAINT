# WET-PAINT — Phase 7: Integration and Release Candidate

**Status:** Automated integration matrix passed. Manual uninterrupted campaign playthrough remains outstanding; Phase 7 is therefore still open.
**Branch:** work/ch2-5-completion
**Date:** December 28, 2026

## Automated verification

GitHub Actions run #118 (52328011545) on the final documentation head passed:
- TypeScript check.
- **83/83 automated tests, 0 failures.**
- Production build.

The expanded Phase 7 tests cover:
- A 120-seed matrix with reproducibility and coverage across every Chapter 2–4 variation dimension.
- Two-part resident name compliance, every authored story next-node reference, and stable Chapter 4/5 encounter entry/return nodes.
- Drain evacuation return, gallery and duel return behaviour for every authored combat outcome.
- All five ending conditions, priority ordering, the Debt ≥5 Better Man penalty and Line 30 restoration/exclusion.
- A pre-Phase-1 v1 mid-story save migration, preserving the live RNG, node, party, Trust, companion state, pending warning, witnesses, debt, flags and inventory.
- One fixed-seed integration path through drain rescue, gallery, the five warning-first betrayal vignettes, the Okoye duel and the final confession node.
- Oracle boundaries and whitelist, all six authored d12 tables, stable location snapshots, City Time's three-slot/four-faction cadence and canonical rumour consequences.
- Gallery telegraph save/reload, avoiding an announced strike after Milo leaves its target tile, and stable roster-order selection when an interceptor has equidistant companion targets.

## Browser and visual evidence

- GitHub Actions run #118 (52328011545) passed the Chapter 2 drain, Chapter 4 gallery, Chapter 5 Okoye and Chapter 5 betrayal desktop/mobile browser smokes. Artifact: wet-paint-browser-review (18064785630).
- The six bespoke location illustrations and full-intensity bleed palettes were previously checked on desktop/mobile in Phase 2 run #9 (52213960366). Artifact: phase-2-artwork-review (18016459632). No artwork source was changed in Phase 7.
- A Phase 7-triggered repeat of the Phase 2 visual harness remained in progress and did not produce a completed result in run #117. It is **not** recorded as a Phase 7 pass. The workflow has been restored to run this optional visual harness only on artwork changes or manual dispatch; the existing Phase 2 pass remains the verified artwork evidence.

## Integration scope and known limits

1. **No uninterrupted manual five-chapter playthrough has been performed.** The fixed-seed integration test drives the verified engine transitions with controlled state fixtures. It is not a title-screen-to-ending playthrough through the normal UI.
2. All five ending eligibility/priority branches and the Line 30 rules are covered at the evaluator level; they have not each been reached in separate complete UI playthroughs.
3. The Procedural Director currently provides five registered Oracle questions, six curated d12 location-detail tables and saved location snapshots. General incidental-NPC, optional city-event and generated-rumour tables/event-budget logic described as future work in PROCEDURAL_DIRECTOR.md were not added to this release candidate.
4. Oracle bands remain the existing provisional equal 5/5/5/5 d20 distribution with modifiers clamped to ±3. Probability tuning is reserved for Phase 8.
5. Gallery tie resolution is deterministic by saved roster order. No seeded random tie-break or generic enemy-intent AI was introduced during Phase 7.
6. The City Time check verifies the existing three visit slots and four authored night moves; this is not a new optional-event frequency system.

## Changed-file limits

- src/game/phase7ReleaseCandidate.test.ts: 307 lines.
- src/game/phase7Director.test.ts: 189 lines.
- src/game/proceduralDirector.ts: 91 lines.
- No dependency or lockfile changes.
- All new test/source files remain below the 500-line limit.

## Commands and evidence

The CI workflow runs the following commands with successful exit status in run #118:

| Command | Result |
| --- | --- |
| npm install --legacy-peer-deps --no-package-lock --no-audit --no-fund | 0 |
| npm run lint | 0 |
| npm test | 0 · 83 passed, 0 failed |
| npm run build | 0 |

Additional browser evidence is linked above. Phase 7 should not be marked fully complete until an uninterrupted fixed-seed campaign run is carried out and recorded.