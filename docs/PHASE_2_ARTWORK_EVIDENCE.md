# Phase 2 — Location artwork implementation and browser evidence

**Implementation commit:** `005c3c878ac47d86fa59c4c1f869d620f50daf17`  
**Review harness:** `artwork-review.html`  
**Automated browser check:** `scripts/phase2-artwork-visual.mjs`  
**Workflow:** `.github/workflows/phase2-artwork-review.yml`

## Scene mapping

| Canonical location | Art ID | Story node |
| --- | --- | --- |
| Mistral Orchard | `mistral_orchard` | `ch2_orchard_mushrooms` |
| Saltline Underdrains | `saltline_underdrains` | `ch2_grid_chase` |
| Nacre Civic Health Clinic | `nacre_clinic` | `ch3_clinic` |
| Serein Cinema | `serein_cinema` | `ch3_party_mdma` |
| Nacre Sluice Archive | `nacre_sluice_archive` | `ch4_sluice_archive` |
| Koru Bell Tower | `koru_bell_tower` | `ch5_final_fights` |

## Static implementation checks

- Six art IDs; six separate SVG components in `src/components/sceneArt/`.
- The six story nodes reference the corresponding dedicated art IDs.
- Existing art IDs and existing SVGs are retained in `LegacySceneArt.tsx`.
- The new `SceneArt.tsx` dispatcher is intentionally small.
- `src/types/game.ts` remains below the 500-line limit.
- New location art components and the location renderer are below 100 lines each.
- No runtime art generation or random architecture changes.

## Browser acceptance

<badge color="success">Verified</badge>

**Verification run:** GitHub Actions run #9, ID `52213960366`, commit `59a8e567c954407895c95c596945b118f9082535`. **Artifact:** `phase-2-artwork-review`, ID `18016459632` (seven PNG captures: desktop normal, four desktop max-bleed palettes, mobile normal and mobile max mushrooms).

Type-check, production build, six-panel desktop/mobile SVG render checks, full-frame bleed overlay checks, actual palette-pixel checks, browser error check and 390px mobile horizontal overflow check all passed. I inspected the downloaded desktop normal, desktop mushrooms, desktop DMT, mobile normal and mobile mushrooms captures. All six compositions remain distinct; the culvert residents and stair exit, archive clue focal point and tower route remain legible; night bleed is visible without hiding the authored composition.

The accepted automated review criteria were:

1. `npm run lint` succeeds.
2. `npm run build` succeeds.
3. Six cards each contain a visible, non-zero-size SVG and dither canvas; the dither canvas must cover the full SVG frame (not render at its intrinsic 180×108 size above the illustration).
4. Desktop captures include normal rendering and full-intensity mushrooms, MDMA, LSD and DMT bleed; each effect must emit its actual palette colour in the canvas, not merely change a selector.
5. A 390px mobile viewport renders all six panels without horizontal page overflow.
6. Browser console and page errors remain empty.
7. Desktop and mobile screenshots are uploaded as the `phase-2-artwork-review` workflow artifact.

The GitHub Actions workflow runs on pushes to `work/ch2-5-completion`. Phase 2 is complete. Later changes must keep this workflow green as a regression check.
