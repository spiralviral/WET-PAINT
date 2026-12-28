# Final Game Verification — Engineering Report

**Report status:** Partial verification recorded; final Phase 8 engineering sign-off is **not granted**.  
**Report branch:** `integration/studio-monorepo`  
**Report baseline:** `04b0db23dc7e1dfb93f19b8d85ad7b7639b6466e`  
**Verification source branch:** `work/gpt-visual-audio`  
**Verification source commit:** `b2f477eb6f701b0c07a93ecc7a30ee55c3e33ef3`  
**Workflow:** [Final game verification run #5](https://github.com/spiralviral/WET-PAINT/actions/runs/52395964936)  
**Recorded workflow state:** In progress at the time this report was written. Last observed completed steps were type-check, automated tests, production build, and Playwright/Chromium installation. The scripted full-campaign browser step was still running. No final workflow conclusion or uploaded artifact was available at that time.

## 1. Scope and branch boundary

This report records verification of the game implementation candidate on `work/gpt-visual-audio`. It does **not** claim that the game has been integrated into `integration/studio-monorepo`.

The live refs were rechecked before writing this report:

| Branch | Commit | Relevance |
|---|---|---|
| `main` | `6e6939d96ad472bacea271a410ad1911a017be3b` | Current main baseline |
| `integration/studio-monorepo` | `04b0db23dc7e1dfb93f19b8d85ad7b7639b6466e` | Still contains only the three integration-planning documents beyond main |
| `work/ch2-5-completion` | `34319d82a606efe12b60718a608358e1c6ad0135` | Chapter 2–5 implementation predecessor |
| `work/gpt-visual-audio` | `b2f477eb6f701b0c07a93ecc7a30ee55c3e33ef3` | Verification source branch; extends the Chapter 2–5 work |
| `work/aistudio-gameplay` | `00e408375bced8653138a5c277d145626b0f0671` | Duplicate/review branch; not included as another implementation |

The test workflow is intentionally attached to `work/gpt-visual-audio` so it exercises the full candidate source tree. It is not attached to the integration branch because that branch does not yet contain the integrated game. A pass here is candidate-source evidence, not integrated-product evidence.

## 2. Tests performed and observed results

The workflow runs on GitHub Actions using Node 22 and Chromium. Run #5 targets source commit `b2f477eb6f701b0c07a93ecc7a30ee55c3e33ef3`.

| Stage | Exact command / action | Observed result at report time |
|---|---|---|
| Dependency install | `npm install --legacy-peer-deps --no-package-lock --no-audit --no-fund` | Passed |
| Type-check | `npm run lint` | Passed |
| Automated game rules and migration suite | `npm test` | Passed; detailed test count/output was not yet retrievable from the in-progress job |
| Production build | `npm run build` | Passed |
| Browser dependencies | `npm install --legacy-peer-deps --no-save --no-package-lock --no-audit --no-fund playwright` and `npx playwright install --with-deps chromium` | Passed |
| Fixed-seed campaign through the normal UI | `node scripts/phase7-full-campaign-browser.mjs` | In progress; no pass/fail result recorded yet |
| Chapter 2 drain browser smoke | `node scripts/phase3-drain-browser.mjs` | Not started at report time |
| Chapter 4 gallery browser smoke | `node scripts/phase4-gallery-browser.mjs` | Not started at report time |
| Chapter 5 Okoye duel browser smoke | `node scripts/phase5-duel-browser.mjs` | Not started at report time |
| Chapter 5 betrayal browser smoke | `node scripts/phase6-betrayal-browser.mjs` | Not started at report time |
| Screenshot and trace upload | GitHub Actions artifact `wet-paint-final-game-verification` | Pending workflow completion |

The workflow definition is `.github/workflows/final-game-verification.yml` on the verification source branch. It writes command output and browser evidence under `artifacts/`, then uploads that directory as the workflow artifact `wet-paint-final-game-verification`.

### Exact scripted campaign route

The end-to-end route uses fixed seed:

`PHASE7-FULL-CAMPAIGN-20261228`

The script runs the product UI rather than calling game engines directly for its principal journey. It is designed to exercise:

1. Chapter 1 opening choices and the police-menu encounter, resolving the encounter through its menu, clue and turn controls.
2. Chapter 2 station/companion choices, the Saltline Underdrains grid rescue, individual resident rescue actions, tide progression, escape, and refuge choices.
3. Chapter 3 clinic and party choices, the Better Milo card duel, the authored dry-collar scenery action and Truth cards, then the confession return.
4. Chapter 4 story choices, guard-condition path, Ndlovu/Brant gallery grid encounter and authored escape route.
5. Chapter 5 betrayal warning/event queue, Roll Call choices, the Okoye card duel and the Broken Bell ending including the Lodger question.

The browser script records story choices, warning/betrayal events and checkpoints to JSON/JSONL evidence files. It checks for unexpected “Game Over” headings at chapter checkpoints and listens for page errors and console errors. This is one deterministic path, not branch-complete playthrough coverage.

### Save and migration scenario added

The browser helper exercises save/load through the visible Save & Load dialog:

- Save the active Chapter 2 state into Slot 1.
- Read the saved local record and preserve its seed, current node, chapter and exact serialized RNG state.
- Convert the stored record into the supported legacy v1 shape by removing the later variation and Director fields.
- Load it through the application, thereby invoking the candidate branch's save migration.
- Save/overwrite the migrated state again through the UI.
- Assert the record is state version 2, retains slot number, seed, chapter, current node and exact RNG state, and now has derived Chapter 2–4 variation data and Director version 1.

This verifies the candidate branch's `wet_paint_saves_v1` storage and `migrateGameState` path. It does **not** verify the separate `wet_paint_saves_v2` storage-key adapter on current `main`; that main-side implementation still requires semantic reconciliation and its own tests.

### Unit and deterministic-rule coverage

The candidate branch's `npm test` run completed successfully in the current workflow. The test suite includes deterministic seeded variation coverage, unchanged Chapter 1 RNG boundaries, story-node ID and return-node integrity, resident set identity and rescue setup, gallery guard-state setup, save migration preserving live RNG, ending eligibility and priority, Line 30 restoration, encounter return routing, and the fixed-seed cross-system integration path.

The run's detailed TAP count and output were not available while its job remained in progress. No test count is invented here. The candidate branch's existing Phase 7 notes separately record a historical 83/83 test run on an earlier source revision; that historical count is not asserted as the exact count for the current run.

## 3. Browser and device coverage

The workflow is configured for Chromium through Playwright.

| Profile | Configured viewport | Scope |
|---|---:|---|
| Desktop | 1440 × 1000 CSS pixels | Fixed-seed campaign; police, drain, gallery, Okoye and betrayal UI; console/page errors; screenshots |
| Mobile emulation | 390 × 844 CSS pixels | Title, Audio Mixer, New Game and Chapter 1; touch-enabled emulation; horizontal-overflow assertion |
| Encounter smoke pages | Existing Playwright page sizes in Phase 3–6 scripts | Drain, gallery, Okoye duel and betrayal screens, including desktop/mobile overflow checks where authored |

This is browser/device emulation, not testing on a physical phone, tablet or multiple browser engines. No Safari, Firefox, WebKit or Android/iOS native-browser run is recorded.

## 4. Audio and presentation verification

The new campaign helper opens the Audio & Foley Mixer, checks that the Master and Rain channels render, selects the Dread scene bed, and exercises Mute/Unmute. The campaign's scene transitions and combat actions also run through their normal UI event handlers.

This is an interface/state verification only. It does not establish audible mix quality, correct loudness on different devices, absence of clipping, listener comfort, or the perceived quality of the synthesized music and sound effects. No acoustic measurement or human listening review is claimed.

The browser route captures screenshots of its named campaign checkpoints and encounter review states when the workflow reaches those steps. Screenshot artifact upload is still pending for the in-progress run.

## 5. Engineering acceptance rubric for human-judgement areas

Automation can verify that components render, mappings resolve, controls work, layouts fit and errors are absent. It cannot make final qualitative judgements about the game. Use the following rubric for a later human review; scores are deliberately not assigned in this report.

Score each category from 0 to 2: **0 = fails / materially unclear; 1 = usable but needs revision; 2 = clear and convincing**.

| Area | Acceptance question |
|---|---|
| Scene-art legibility | Is the focal subject, location and action legible at normal desktop and phone sizes without relying on explanatory text? |
| Art-to-story mapping | Does each mapped scene actually represent the story location/beat it is attached to, without an accidental fallback or wrong scene? |
| Encounter readability | Can a player understand objectives, legal moves, enemy intent, cover, tide pressure, evidence gates and consequences before committing an action? |
| Audio mix | Are ambience, music, foley and action sounds individually audible and balanced without masking dialogue or becoming fatiguing? |
| Audio transitions | Do mood changes and one-shot scene cues feel timed to the story, without repeated cues or abrupt/unwanted playback? |
| Narrative continuity | Do choices, flags, companion outcomes, evidence and return scenes read as one coherent campaign? |
| Responsive usability | Can a player understand and operate the story, encounter and save interfaces on a narrow touch screen without accidental taps or hidden controls? |
| Ending delivery | Does the ending resolve the accumulated campaign state and feel like a deliberate conclusion rather than a test harness completion? |

A genuine human review must record the reviewer, device/audio setup, seed and route, scores, notes and required revisions. No human manual playthrough or qualitative art/audio approval has been performed as part of this automated run.

## 6. Defects found and fixed in verification tooling

No game-mechanics change was made to accommodate the tests.

| Defect / gap | Correction |
|---|---|
| Existing full-campaign browser route chose the peaceful Better Milo retraction branch and skipped the actual Chapter 3 duel. | Changed the deterministic route to enter and resolve the Better Milo card duel through the normal UI. |
| Save/load creation and legacy migration were not exercised in the full browser journey. | Added a UI-driven Slot 1 save, simulated v1 record, UI load/migration and v2 rewrite check with seed/node/chapter/RNG preservation assertions. |
| Full-campaign route did not include a mobile title/new-game check or Audio Mixer interaction. | Added a 390 × 844 touch-emulated smoke and an Audio Mixer UI-state check. |
| The additional browser helpers would have pushed the existing campaign script over the repository's 500-line source-file limit. | Extracted the added browser helpers into `scripts/phase8-browser-support.mjs`; campaign script is 428 lines and helper module is 165 lines. |
| The first verification workflow revision ran the drain script, which spawns its own Vite server, alongside a shared Vite server for other smokes. | Split the drain smoke into its own workflow step and start the shared server only for gallery/duel/betrayal checks. |
| The first browser helper revision called the Audio Mixer before navigating to the title page and contained an over-escaped Chapter 2 selector. | Added the initial title-page navigation and corrected the chapter selector. |

These are test/workflow defects, not evidence of defects in the game rules. The current in-progress browser run has not yet reported whether the full route reveals further issues.

## 7. Known limitations and remaining issues

1. **Not an integrated build.** `integration/studio-monorepo` remains at `04b0db23dc7e1dfb93f19b8d85ad7b7639b6466e` and does not contain the game implementation under test. A complete integrated build and test run is still required after the semantic reconciliation.
2. **Canon conflict is unresolved.** Current `main` Story Bible Version 3 (Milo D’Souza / 19 Tank Bunder) differs substantively from the Version 3.3 candidate snapshot (Milo Okafor / 19 Orison Quay). This report does not select or rewrite canon.
3. **Save systems differ.** Candidate browser migration checks use `wet_paint_saves_v1` and candidate `migrateGameState`. Main's separate `wet_paint_saves_v2` storage-key migration must be reconciled and tested.
4. **Presentation implementations differ.** Main's later `sceneProfiles`, weather intensity, foley additions and scene-art renderer changes are not represented by the candidate build tested here. Their combined behaviour remains unverified.
5. **Single scripted route.** The browser campaign covers one fixed-seed route and one ending. The automated rules suite broadens deterministic and outcome coverage but does not test every narrative branch, party combination, save timing or ending through the UI.
6. **Human review remains outstanding.** No uninterrupted human playthrough, physical-device testing, audio listening session, visual approval or narrative/pacing sign-off is claimed.
7. **Browser result pending.** Run #5 was still in the scripted campaign step when this report was recorded; encounter smokes, final console-error result, screenshot upload and overall workflow conclusion were not yet available.

### Phase 8 disposition

**Phase 8 engineering sign-off: NOT APPROVED / OPEN.**

The static source-branch checks passed. The full browser campaign and encounter suite must finish successfully, evidence artifacts must be inspected, and the source implementation must first be reconciled into `integration/studio-monorepo`. Then repeat the verification workflow against that integrated head, reconcile the current-main save and presentation behaviour, and complete the human-judgement rubric before claiming product sign-off.

No new art production is authorized by this report.
