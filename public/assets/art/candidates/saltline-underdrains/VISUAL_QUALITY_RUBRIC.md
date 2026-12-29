# Saltline Underdrains — Visual Quality Rubric

Score each criterion from 1 (fails) to 5 (production-ready). A scene can be accepted only when every criterion is at least 4/5, the exact art target/ArtId is verified, and desktop/mobile game-scale review passes.

| Criterion | 1 — Fail | 3 — Needs revision | 5 — Strong | Current score |
| --- | --- | --- | --- | --- |
| Composition | No clear focal point or spatial read. | Culvert, sluice or exit hierarchy is uneven. | Rescue action, sluice, waterline and escape route read immediately in a coherent 16:9 composition. | NOT SCORED — no illustration |
| Readability | Major forms collapse at game size. | Some actors or structures merge at thumbnail size. | All critical silhouettes and the three-resident rescue read at 320×180 and 640×360. | NOT SCORED — no illustration |
| Palette consistency | Breaks the established WET-PAINT language. | Contrast is uneven or red is overused. | Black/white carry the image; red remains a restrained established accent. | NOT SCORED — no illustration |
| Environmental coherence | Setting contradicts Chapter 2 canon or map. | Several materials or routes are unclear. | Underdrain, rusted sluice, flood marks, plank and exits agree with source documents and 8×8 geometry. | NOT SCORED — no illustration |
| In-game fit | Distorted, cropped incorrectly or visually detached. | Scale/crop needs revision. | Correct aspect, no stretch, deliberate crop, crisp at the actual game display sizes and both viewport classes. | NOT SCORED — no illustration |

## Acceptance gate

- Minimum 4/5 in every criterion; no averaging away a failed criterion.
- Validate 16:9 dimensions and renderer fit without non-uniform scaling.
- Inspect at actual game display size, 1920×1080 and mobile viewport; record the exact dimensions and evidence.
- Check exact IDs: target `saltline-underdrains`, ArtId `saltline_underdrains`, encounter `ch2_drain_rescue`.
- Ensure no art change modifies the rescue engine, RNG, save shape, encounter logic or migrations.
- Human review must explicitly approve the final export before changing the root art manifest from `unproduced`.

Current gate result: **BLOCKED / NOT ACCEPTED**. The scene-art document is an empty, editable scaffold because image creation was explicitly excluded from this task. No visual scores, renderer screenshots or visual acceptance are claimed.
