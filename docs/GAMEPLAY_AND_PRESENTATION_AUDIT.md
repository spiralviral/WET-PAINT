# WET-PAINT — Gameplay Integrity, Offline Verification & Presentation Overhaul

**Status:** Audit plan and initial static findings. This is not a release sign-off.
**Branch:** `work/ch2-5-completion`
**Baseline reviewed:** `4a007f79fd1e02c62ef9d30563836510b040113f` (28 December 2026)
**Scope:** Runtime integrity, all chapter routes, combat solvability, save/resume, deterministic seeds, offline operation, tutorial/testing tools, visual presentation, audio and weather.

## 1. Purpose

This document is the working specification for the next quality pass on WET-PAINT. The immediate objective is to make the existing game reliably playable from the opening through each ending, not to add new story canon or expand the Procedural Director.

The work has two distinct tracks:

1. **Gameplay integrity:** discover and fix dead ends, unreachable authored endings, unfinishable fights, invalid transitions, save/load corruption, seed divergence and hidden runtime network/API dependencies.
2. **Presentation overhaul:** give each chapter a more legible and distinctive visual, sound and weather identity while preserving the established noir / 1-bit / black-white-red visual language.

Every claim in the final audit must be labelled as one of:
- **Verified:** reproduced by a test, browser run, or direct inspection with recorded evidence.
- **Fixed:** changed in code and covered by a regression test or repeatable manual procedure.
- **Open:** suspected or confirmed, but not yet fixed or fully verified.
- **Deferred:** deliberately excluded from this release pass.

Do not call a feature complete because a unit test passes if the player-facing route has not also been exercised where practical.

## 2. Operating constraints

- Keep work on `work/ch2-5-completion`; do not commit to `main`.
- Keep this PR draft and unmerged until the user separately approves release readiness and merge.
- Preserve Version 3.3 story-bible canon, visible character names, stable story-choice IDs, combat rules and established ending priority.
- Do not add factions, replace the antagonist, change the opening incident, or silently rewrite character histories as part of a technical audit.
- Keep each new source file at or below 500 lines. Split existing overlong modules before extending them.
- No new network/API requirement, API key, downloaded runtime asset, analytics, cloud save or external audio dependency.
- No dependency or lockfile change without a stated reason and explicit review.
- Preserve the live RNG on save/load. Audio ambience randomness must remain isolated from gameplay RNG.
- Keep test shortcuts separate from ordinary campaign progression and avoid silently changing a player's normal save.

## 3. Initial repository observations

These are inspection findings, not a declaration that the full audit is complete.

### 3.1 Existing tutorial and chapter-select UI

The repository already has:
- `src/components/TutorialModal.tsx`, opened from the title screen and in-game Help.
- `src/components/ChapterSelectModal.tsx`, opened from the title screen.
- Three standalone combat test launchers for menu combat, the 8×8 gallery grid and the Better Milo card duel.

The tutorial already explains the core roll, pockets/scars, broad combat modes, Trust and keyboard shortcuts. The chapter selector already lists chapter checkpoints and ending scenes. The next task is therefore to correct and improve these tools, not build duplicate modals.

### 3.2 Confirmed chapter-select limitation

The current chapter jump handler creates a new game and moves directly to the selected node. It sets only a small number of flags for selected checkpoints, sets the entire node text as already seen, and does not consistently prepare the evidence, traits, companion Trust/status, party, rescue history or other state required by that scene.

The Chapter 5 jump sets `proof_order` and `register: whole`, but leaves the five starting lies unconfessed. Under the existing ending rules, that makes the jump enter the forced Better Man path rather than providing a clean test state for all five endings. The selector's description promises broad playable access, but its fixtures are not yet complete enough to test every listed route independently.

**Required correction:** replace ad hoc flag setup with explicit, typed chapter/checkpoint fixtures. Each fixture must state which prerequisites it intentionally grants, which remain absent, which companions are active, what the party contains, and which ending/combat rules it is designed to exercise. A test jump must be visibly marked as a test run.

### 3.3 Determinism

The game uses a seed-string hash and an immutable Mulberry32-style RNG in `src/game/rng.ts`. The existing automated suite checks 120-seed variation reproducibility and contains a fixed-seed cross-system integration fixture.

The current evidence does not yet prove that a complete player-choice script produces exactly the same state, roll log, encounter intents and ending after:
- a fresh run;
- a replay of the same seed and choices;
- save, reload and continuation at the same decision point.

The sound engine intentionally uses `Math.random` for procedural noise, reverb and drip timing. This must remain separate from gameplay randomness; the requirement is deterministic game outcomes, not bit-identical ambient noise.

### 3.4 Save and load

The current save system uses three browser-local `localStorage` slots under `wet_paint_saves_v1`. Loading applies the v1-to-v2 migration and restores combat state with the normal combat busy flag cleared.

The audit still needs to prove round trips at every meaningful screen and after every persistent queue/encounter type. It must also exercise malformed JSON, incomplete or older save objects, unavailable storage and storage quota failures. A save must not partially overwrite a good slot if serialization or storage fails.

### 3.5 Offline and API independence

The app's audio system is synthesized with the browser Web Audio API and does not require downloaded sound files. An initial inspection of the app entry, game engine, seeded RNG, chapter data and sound engine found no Google GenAI client call or browser network request in those inspected runtime files.

However, `package.json` still lists `@google/genai`, and `.env.example` still documents `GEMINI_API_KEY`. This is not proof of a live dependency, but it does mean the no-key/no-network condition must be demonstrated rather than assumed. The audit must scan every runtime import path and run the actual game with outbound requests blocked and no API key set.

### 3.6 Visual and sound baseline

- The established art direction is hard-edged 1-bit noir with black, white and red, bespoke location illustrations, ordered dithering and occasional authored colour-bleed sequences.
- The current sound engine is offline/procedural and exposes four broad music moods: jazz, investigation, magic and dread.
- Rain is currently a continuous global ambient bed; scene mood selection is broad and mostly keyed from a short list of node IDs.
- There is no complete data-driven chapter/weather profile connecting a scene's location, time, weather, visual environment, music, ambience and one-shot foley.

The next presentation pass should deepen this system, not replace the visual identity with generic gradients, stock ambience or unrelated colour palettes.

## 4. Gameplay integrity audit

### 4.1 Story graph and dead-end audit

Build a complete inventory of:
- all static story nodes and their authored choices;
- all dynamic nodes returned by the seeded resolver;
- choices that are hidden, gated by flags, gated by evidence or gated by party membership;
- transitions into and out of combat, warning scenes, betrayal vignettes, summaries and endings;
- every terminal path and every intentional return to an earlier node.

Check for:
- a choice pointing to a missing node;
- a node with no valid choice after conditions are applied;
- a dynamic choice that points to a missing node;
- an inspect action that cannot be completed or repeated safely;
- a requirement that cannot be satisfied on the route where it appears;
- a combat or warning return that strands the player on the wrong node;
- an ending node whose final action does not reach the completion screen.

Static next-node integrity is necessary but not sufficient. The audit must evaluate runtime-resolved choices and the flags created by their parent routes.

**Acceptance criteria**
- Every authored branch is either reachable from a normal new game or explicitly labelled as test-only/deprecated.
- Every non-terminal reachable node has at least one valid continuation in the state that reaches it.
- Every terminal ending reaches the Lodger scene and then the completion summary, unless the story bible specifies otherwise.
- No required clue or evidence item can be permanently missed by a mandatory route.

### 4.2 Five endings and Line 30

Test each ending in a separate valid progression, not only by constructing an artificial state and calling `evaluateEndings`.

| Ending | Required evidence to exercise |
| --- | --- |
| Names Read | Gate order, whole or damaged register, 20+ witnesses, Honesty 3+, Mercy 2+, fewer than 3 effective lies |
| Official Truth | Gate order, whole or damaged register, Law 2+, fewer than 3 effective lies |
| Broken Bell | Fewer than 3 effective lies; always available when not forced into The Better Man |
| New Registrar | Whole or damaged register, Greed 3+, fewer than 3 effective lies |
| The Better Man | 3+ effective lies, including the Debt ≥5 penalty |

Also test:
- every ending's authored scene and its continuation to the Lodger;
- the Line 30 requirement and its one-time reward;
- Line 30's exclusion from The Better Man;
- the Lodger's three answers and the resulting completion summary;
- replaying after completion and loading a save made immediately before the final choice.

The ending evaluator's priority must remain exactly as authored. Fix access and setup defects without weakening the established conditions.

### 4.3 Combat solvability

Audit each combat mode independently:

**Menu combat — Chapter 1**
- Verify all legal actions have a useful result or a clear refusal reason.
- Check enemy nerve, health, bargains, scene tricks, items, running, companion turns and rescue paths.
- Confirm no state can wait forever on an AI turn, lose its only valid action, or remain in combat after the encounter has already ended.

**8×8 encounters — Chapter 2 drain and Chapter 4 gallery**
- Check movement boundaries, occupied tiles, cover, reach, action economy, target selection, rescue eligibility and exit conditions.
- Check every telegraphed enemy intent after movement, save/load and companion actions.
- Check a player can still win or escape after a poor but legal turn sequence and at low Composure.
- Confirm the drain can be completed with different resident outcomes, that tide pressure never creates an unavoidable immediate loss before a fair response, and that the Chapter 4 grid has no unwinnable enemy arrangement.

**Card duels — Chapter 3 Better Milo and Chapter 5 Okoye**
- Check every card at minimum/maximum Resolve, zero Composure, missing proof and present proof.
- Check enemy response, healing, Lie/Debt effects, Truth damage, scenery, companion orders and rescue.
- Prove that a valid winning sequence exists for each intended difficulty and that the AI cannot create a no-action loop.
- Confirm duel exits return to the correct authored scene for every outcome.

**Acceptance criteria**
- Each encounter has at least one verified successful route and one verified non-violent/alternate route where authored.
- No legal state causes an infinite turn, permanently disabled controls or an encounter with no achievable exit.
- Test seeds include adverse rolls, low Trust, low Composure, low Witnesses and missing optional evidence.
- A fight is not declared solvable solely because a test directly calls its finish function.

### 4.4 Save integrity matrix

Save and reload at these checkpoints:
1. Story panel before and after a choice is revealed.
2. After an inspect action and after its clue is added.
3. Menu combat on Milo's turn, on an ally turn, on an enemy turn, and with a bargain open.
4. Chapter 2 drain after sluice action, after one or more rescues, and immediately before/after a tide advance.
5. Chapter 4 grid after an enemy intent is telegraphed and after Milo moves off the target tile.
6. Card duel on player turn, enemy turn and with a pending rescue/return.
7. Active warning and non-empty warning queue.
8. Chapter 5 betrayal modal before and after a response.
9. Ending selection, ending scene and Lodger answer.
10. Completion summary and replay.

For each checkpoint compare the loaded state to the saved state, ignoring only intentionally transient UI/animation fields. Then apply the same next action to both states and compare the complete resulting game state and roll log.

Also verify:
- all three slots remain independent;
- failed writes leave the previous slot recoverable;
- corrupt slot data does not corrupt other slots;
- v1 and v2 saves load without consuming or replacing the stored live RNG;
- an unknown node or invalid encounter state fails safely with a visible recovery path rather than silently restarting an unrelated chapter.

### 4.5 Seed replay matrix

Use a named fixed seed and a recorded choice script. Compare:
- initial state and all derived chapter variations;
- each roll and roll-log entry;
- procedural Director answers and saved location snapshots;
- guard conditions and enemy intents;
- resident identities and rescue outcomes;
- Chapter 5 betrayal order and responses;
- ending eligibility and selected ending;
- state after each save/load checkpoint.

Run the same script at least twice from a clean start, then once with a save/load interruption. The resulting gameplay state and outcome must match exactly.

Random seed generation may use system randomness. Ambient audio noise may use its own randomness. Neither may consume or mutate the gameplay RNG.

### 4.6 No-key / no-internet verification

Run these checks with `GEMINI_API_KEY` absent and with the browser context configured to reject external network requests:
- load the title screen;
- start a fixed-seed campaign;
- open the tutorial and chapter selector;
- play story choices and inspect clues;
- complete a representative fight in each combat mode;
- save, reload and continue;
- reach an ending and replay.

Record all attempted requests and distinguish local Vite/dev-server requests from external destinations. Any third-party request, remote font, remote image, remote sound, authentication call or API requirement is a failure unless explicitly approved.

Review whether `@google/genai` and the example API-key configuration are genuinely unused. Remove them only in a separate, justified dependency change with lockfile review; do not silently alter dependencies during a gameplay fix.

## 5. Tutorial and chapter-select redesign

### 5.1 Tutorial: short, actionable and contextual

Retain the current modal but restructure it into a compact quick-start with progressive detail.

**Proposed first-pass content**
1. **What you do:** read the scene, inspect what matters, choose an action; the danger note tells you the risk before committing.
2. **Risky rolls:** visible d20 + skill against 8 / 12 / 16; the seed fixes gameplay randomness.
3. **Survival:** ten pocket slots, burdens, Composure and Scars; zero Composure is dangerous but not an immediate game over.
4. **Fights:** menu combat, 8×8 grid encounters and card duels have different controls and objectives.
5. **People:** Trust affects help and party orders; warning scenes appear before betrayal.
6. **Save and replay:** three local slots; same seed plus same choices reproduces the same gameplay result.

Add small contextual hints on first entry to each combat type, with a permanent Help link. Avoid repeating the whole rules text in every encounter.

**Acceptance criteria**
- A first-time player can identify the next action and its consequence without reading a wall of text.
- Controls are labelled on touch and desktop.
- The tutorial accurately matches current implementation and does not describe an unimplemented mechanic.
- It is dismissible, reopenable and usable at mobile widths.

### 5.2 Chapter select: reliable test fixtures

The chapter selector is a developer/testing tool, not an alternate campaign mode. Keep it visibly labelled **Testing**.

Replace the current ad hoc state priming with named fixture definitions, for example:
- Chapter 1 opening and police encounter;
- Chapter 2 opening, drain entry, refuge with all saved, refuge with one lost;
- Chapter 3 clinic, Better Milo duel;
- Chapter 4 entry, gallery with each guard condition, Okoye offer;
- Chapter 5 betrayal queue, Okoye duel, ending gate with each ending fixture, Line 30, Lodger.

Each fixture must explicitly document:
- seed and replay mode;
- chapter/day/time and current story node;
- party mode, members, companion statuses and Trust;
- flags, evidence, pockets, traits, witnesses, Debt and Composure;
- rescue and betrayal state;
- whether the fixture is intended to unlock a specific ending or demonstrate a lock.

For ending tests, provide one isolated preset per ending. Do not unlock all endings in one state or weaken their real eligibility rules.

Test jumps must:
- create a fresh test state;
- never mutate an existing save slot or last-run metadata;
- display a visible test-run marker;
- set the intended line reveal state;
- allow the player to return to the test menu/title without leaving stale encounter state;
- use the normal gameplay engine after setup, not a parallel simplified rules implementation.

## 6. Visual overhaul plan

### 6.1 Preserve the established identity

Keep the graphic novel / printed-noir language: black, white and red; sharp silhouettes; hard panel borders; ordered dithering; bespoke location art; restrained colour bleed where story events justify it.

The overhaul is about stronger composition, scene-specific atmosphere, readable state and continuity. Do not turn the game into a generic fantasy dashboard or replace the authored 1-bit scenes with generated gradients.

### 6.2 First: global interface pass

Review and standardize:
- story panel hierarchy, speaker names, caption rhythm and choice grouping;
- distinction between safe, risky, gated and inspect choices;
- combat board contrast, reachable-tile feedback, telegraphed attacks and action state;
- card duel readability and proof-backed Truth feedback;
- status strip density, journal, save slots and modal dimensions;
- mobile tap targets, scrolling, keyboard focus, contrast and reduced-motion behaviour.

Use a small set of shared layout tokens and reusable primitives. Keep each new component focused and under the source-file line limit.

### 6.3 Chapter-specific visual language

| Chapter | Visual identity | Environment and motion |
| --- | --- | --- |
| 1 — Room 19 | Close, cramped, overheated monochrome; red only where the lie or danger presses into the frame | Ceiling fan shadow, wet window trails, stairwell bulb flicker, paper and door lettering in hard side-light |
| 2 — He Looked Fine | Public surveillance and flooded infrastructure; larger negative spaces and reflective surfaces | Loop Line movement, camera glint, rain-smeared platform, rising underdrain waterline, pump vibration, refuge lantern stillness |
| 3 — Ninety Days | Two versions of Milo: clean, calm symmetry against Milo's damaged, uneven edges | Clinic fluorescent hum, cinema speaker vibration, orchard water reflections; rose bleed only for the authored MDMA sequence |
| 4 — Underpainting | Records, layers, frames and institutional geometry; precise light and hard architectural perspective | Sluice reflections and drifting paper, archive tube flicker, gallery security scan, mural layers revealed by a moving light |
| 5 — Roll Call | Crowd, witness, bell and public memory; compositions widen toward dawn | Bell vibration, rain thinning, crowd silhouettes, wet stone reflections, final seawall horizon |

Every effect must preserve legible text and choices. Motion should be subtle, optional and performant on mobile.

### 6.4 Weather system

Introduce a small data-driven scene atmosphere profile rather than a random weather simulator.

A scene profile should describe:
- weather type and intensity;
- wind, fog/haze and water state;
- ambient visual effect;
- ambient audio bed and optional one-shot cues;
- transition duration;
- whether the effect is suppressed for accessibility/performance.

Weather changes should follow the chapter's time and place, not roll independently on every React render. If weather is seed-dependent, derive it through an isolated deterministic stream and persist any choice that must survive save/load.

**Proposed chapter progression**
- Chapter 1: warm monsoon morning, intermittent stairwell draft, rain tracks and indoor fan movement.
- Chapter 2: wet transit air, heavier runoff, rising drain water and then muffled cistern calm.
- Chapter 3: brief weather lull outside; enclosed clinic/cinema acoustics; orchard humidity and reflected light.
- Chapter 4: renewed rain over the sluice, water echo inside the archive and sharp, dry gallery lighting.
- Chapter 5: night rain and wind on the bellhouse steps gradually thin into first-light drizzle at the seawall.

Do not add weather that contradicts authored dialogue or established scene time. Chapter weather must be reviewed against the story bible before implementation.

## 7. Audio overhaul plan

### 7.1 Keep the procedural/offline audio engine

Continue using Web Audio synthesis with no required audio downloads. Improve musical phrasing, acoustic space and scene context before adding more sounds.

The four existing music moods are useful global categories but too broad to describe every scene. Add data-driven scene profiles on top of them; do not hard-code a growing chain of node IDs into the App component.

### 7.2 Chapter and location sound palette

| Chapter / place | Ambient bed | Event-specific sound |
| --- | --- | --- |
| 1 — flat / Room 19 / stairs | Ceiling fan, distant tram, humid room tone, rain on sill | Phone vibration, latch, paper receipt, footsteps changing from room wood to wet stair metal |
| 1 — Lattice Room / rooftop | Low room murmur, fan, distant brass and rooftop rain | Glass set down, chair drag, trumpet case latch |
| 2 — station / arcade | Rail hum, PA filtered into distance, crowd wash | Train brake, camera shutter, platform footfall |
| 2 — underdrains / refuge | Water pressure, drips, pump and concrete resonance | Sluice release, plank set down, each rescue, tide surge, lantern chain |
| 3 — clinic / cinema / orchard | Ventilation and clock; muffled bass; wet leaves and insects | Kettle, paper chart, speaker thump, water ripple |
| 4 — archive / gallery | Submerged low-pass water, fluorescent electrical buzz, long institutional reverb | Gate order lifted, paper separated, security scan, guard telegraph, gallery glass |
| 5 — bellhouse / seawall | Crowd at distance, wind through stone, bell harmonics, rain receding | Bell strike, warning hush, betrayal beat, final question and dawn transition |

### 7.3 Adaptive music and foley

- Preserve the four core moods as broad harmonic/texture families.
- Give each chapter a restrained motif or instrumentation variation.
- Use location profiles to change room tone, reverb, filtering and distance.
- Tie one-shots to meaningful actions: clue inspection, truthful confession, lie, tide movement, resident rescue, telegraphed enemy attack, warning, betrayal, proof-backed Truth and ending selection.
- Avoid playing a loud confirmation sound for every ordinary click.
- Use ducking around dialogue, warnings and major reveal lines.
- Add distinct wet/dry footsteps per surface, not a single repeated footstep texture.
- Add volume controls for new ambience only if the mixer remains understandable.

Audio randomness must never touch the gameplay RNG. Repeated seeds must reproduce game mechanics even if the ambient noise buffer is synthesized differently.

### 7.4 Audio acceptance criteria

- No external audio files, API calls or remote services are required.
- Audio starts only after a user gesture and fails gracefully when Web Audio is unavailable.
- Mute, master volume and channel volumes work across all scene profiles.
- Chapter changes crossfade without clicks, runaway timers or duplicate audio loops.
- Dialogue and important UI feedback remain audible over the ambience.
- Every sound cue has a clear gameplay event trigger and can be auditioned in the mixer.

## 8. Implementation order and release gates

Keep this work incremental. Do not combine broad UI restyling with combat-rule changes in one large commit.

| Order | Work package | Required output / gate |
| --- | --- | --- |
| A | Baseline and state inventory | Node/choice graph, state dependencies, source/network scan, current CI snapshot |
| B | Dead ends and ending reachability | Regression tests for dynamic routes and all five legal endings; normal progression evidence |
| C | Combat solvability | Encounter test matrix, adverse-seed results, no stuck turns, browser smoke |
| D | Save/load integrity | Round-trip tests for all screens and queues; migration and failed-storage tests |
| E | Seed and offline verification | Same-script deterministic comparison; no-key and network-blocked browser run |
| F | Tutorial and test fixtures | Correct short tutorial; chapter selector with typed, isolated scenario presets |
| G | Visual system pass | Shared story/combat/modal hierarchy; desktop/mobile evidence |
| H | Weather and audio scene profiles | Five chapter ambience profiles, weather transitions, foley matrix and mixer checks |
| I | Full campaign re-run | Fixed-seed title-to-Lodger normal-UI playthrough; save/reload interruption; all key screenshots/logs |
| J | Audit close-out | Fixed/open/deferred register, CI links, evidence and user review before release approval |

### Commit strategy

Prefer one focused commit per work package. Keep regression tests beside the logic they protect. If a shared type or save shape must change, add a migration and round-trip tests in the same work package. Avoid unrelated README, art and gameplay changes in a single commit.

## 9. Evidence register

Update this section as tests are run. Attach concrete commit IDs, run IDs, artifact names or exact manual steps.

| Check | Current status | Evidence / next action |
| --- | --- | --- |
| Existing TypeScript check | Passed in current CI run at baseline | Preserve CI run link when complete |
| Existing automated game rules suite | Passed in current CI run at baseline | Record exact count and run ID after completion |
| Existing production build | Passed in current CI run at baseline | Record run ID |
| Full five-chapter normal-UI campaign | In progress at baseline | Must complete without timeout or browser error |
| Existing Chapter 2/4/5 browser smoke jobs | Pending behind full-campaign step in baseline workflow | Record each desktop/mobile result |
| Fixed-seed variation matrix | Existing 120-seed reproducibility coverage | Expand to same-choice full-run comparison |
| All five ending conditions | Existing evaluator tests | Add separate normal-progression routes |
| Save/load across every screen | Open | Add round-trip matrix |
| No API key / no internet | Open | Full source/import scan plus network-blocked browser run |
| Chapter select state completeness | Confirmed limitation | Implement typed fixtures and test all listed targets |
| Tutorial accuracy and mobile usability | Open | Rewrite as quick-start and contextual hints |
| Visual system overhaul | Planned | Global interface pass, then chapter-specific effects |
| Chapter weather and ambience | Planned | Data-driven scene profiles and acceptance tests |

## 10. Final audit report format

The close-out report must contain:

1. **Fixed:** exact bug, root cause, changed files, regression test and commit.
2. **Verified:** seed(s), scenario, browser/device and result.
3. **Still unfinished:** confirmed gaps and unverified acceptance criteria.
4. **Deferred:** work intentionally excluded from this pass.
5. **Release blockers:** anything that can still strand a player, lose progress, make an ending unreachable or require a network/API key.
6. **Presentation decisions:** agreed visual direction, chapter palettes/motion, weather states, ambience and music motifs.
7. **CI evidence:** exact final-head workflow run, jobs, artifacts and the full uninterrupted campaign result.

Phase 7's previous automated state-transition matrix and the earlier chapter-specific browser smokes are useful evidence, but they do not substitute for the required uninterrupted normal-UI campaign. Keep that distinction explicit.
