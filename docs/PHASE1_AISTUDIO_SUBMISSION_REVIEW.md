# Phase 1 — Google AI Studio Push Review

**Review date:** 29 December 2026 (Asia/Kolkata)  
**Submitted commit:** `1b2625dc942d7c7551aa4c9103c0290e2f758ebb`  
**Submitted title:** `feat: implement replay mode restrictions and update encounter IDs`  
**Submitted branch:** `main`  
**Authorized branch:** `work/aistudio-gameplay`  
**Frozen source baseline:** `eef4a90e51e0dd2ba20d3a19b4bd5c8741eedc10`

## Decision

**Rejected as a Phase 1 submission. Do not cherry-pick or merge this commit.**

The commit was pushed to `main`, contrary to the Phase 0 branch contract. Its sole parent is `067299da7e7c63d773b032fa77f6b6cfb0889c43`, which is the earlier Phase 0 revert on the old `5ad4368` line—not the frozen `eef4a90e` source tree.

The comparison between `eef4a90e` and the submitted commit reports a diverged history (six commits on the old line and 185 commits on the frozen line). The current `work/aistudio-gameplay` branch still matches the frozen source tree and contains only the four Phase 0 documentation changes; it contains no Phase 1 source implementation.

The technical lead reverted the submitted commit on `main` using a history-preserving forward commit:

- Rejected submission: `1b2625dc942d7c7551aa4c9103c0290e2f758ebb`
- Revert commit: `6e6939d96ad472bacea271a410ad1911a017be3b`
- Revert parent: `1b2625dc942d7c7551aa4c9103c0290e2f758ebb`
- Revert tree: restored to the tree of `067299da7e7c63d773b032fa77f6b6cfb0889c43`

No force-push or history rewrite was used. The rejected commit remains in Git history for inspection. No changes from it were copied onto the authorized gameplay branch.

## What the submitted commit attempted

The commit directly changed five source files:

| File | Change |
|---|---|
| `src/App.tsx` | Extract Chapter 5 betrayal win-back state transition into a helper. |
| `src/game/betrayalLogic.ts` | New pure-looking win-back resolver; updates honesty, trust, companion status and warning state. |
| `src/game/engine.ts` | Add engine-level guards for blocked Plain Speech and Dry Month story choices. |
| `src/game/extraCombatEngine.ts` | Assign distinct IDs to drain, gallery and Okoye/Sable duel encounters; adjust duel log and bargain text. |
| `src/types/game.ts` | Extend encounter ID unions. |

Some of the ideas may be useful after they are reimplemented against the frozen source. In particular:
- Enforce replay-mode restrictions in game logic as well as in disabled UI controls.
- Make the Chapter 5 betrayal win-back transition a separately testable game function.
- Give encounter instances stable, distinct IDs where the current architecture benefits from them.

These are **candidates for a clean port**, not approved code.

## Blocking findings

1. **Wrong branch.** The commit was made directly to `main`, not `work/aistudio-gameplay`.
2. **Wrong source baseline.** It descends from the old `067299da` / `5ad4368` history rather than the frozen `eef4a90e` baseline. The project trees are materially different.
3. **Canon contamination.** The submitted old tree still contains stale visible identities and institutional references. Examples include `Nira` and `Deputy Brant` in its gameplay rules, where Story Bible 3.3 / `docs/WORLD_CANON.md` require Aoife Mensah and Deputy Registrar Elias Ndlovu. Its Sable naming and `Kajal Bunder` bargain line also do not match the frozen narrative authority. Do not port those strings or names.
4. **No test changes.** The commit changed no test files and added no regression coverage for replay-mode bypasses, betrayal win-back outcomes, encounter-ID compatibility or save/reload.
5. **No verification evidence.** No GitHub Actions workflow run or commit status check was returned for this commit. Do not claim it passed CI or typecheck.

## Required recovery procedure

1. Re-open the GitHub repository in Google AI Studio and explicitly select/sync `work/aistudio-gameplay`. Do not continue from the stale `main` snapshot.
2. Verify the source files against `eef4a90e51e0dd2ba20d3a19b4bd5c8741eedc10` and the Phase 0 contract. Confirm the Story Bible is Version 3.3.
3. Re-evaluate the candidate improvements above against the actual frozen code. Reimplement only changes that still apply; do not cherry-pick the old commit.
4. Add tests for each accepted change. At minimum:
   - Plain Speech blocks all prohibited story lies, card lies/bluffs and false-rumour paths without mutating state or advancing RNG when blocked.
   - Dry Month blocks every substance-taking route, including direct engine calls.
   - Chapter 5 win-back handles every eligible companion, success/failure status, honesty, warning state, roll log and deterministic RNG continuation.
   - Unique encounter IDs preserve existing save compatibility and are understood by all relevant UI, fixtures and persistence code.
5. Run typecheck, automated tests, production build, and browser smoke tests. Record the commands, results and commit SHA.
6. Push the reviewed Phase 1 work only to `work/aistudio-gameplay`. Keep `main` untouched and do not merge PR #1.

## Current branch status at review

- `main`: the Phase 1 submission was reverted. It remains the pre-submission old tree; it is **not** the working baseline.
- `work/aistudio-gameplay`: still based on the frozen `eef4a90e` source tree plus Phase 0 documents; no Phase 1 runtime code accepted.
- PR #1: no action taken by this review.

**Phase 1 status: NOT ACCEPTED.** This review is a branch/canon/reliability rejection, not a claim that the underlying gameplay defects are already fixed.
