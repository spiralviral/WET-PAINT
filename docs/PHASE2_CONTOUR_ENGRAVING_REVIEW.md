# Phase 2 — Architectural Contour and Engraving Review

**Branch:** `work/gpt-visual-audio`  
**Renderer:** `scripts/phase2-contour-engraving.py` (269 lines)  
**Workflow:** `.github/workflows/phase2-contour-engraving.yml`  
**GitHub Actions:** [review run #2 — successful](https://github.com/spiralviral/WET-PAINT/actions/runs/52373933661)  
**Artifact:** `wet-paint-phase2-contour-engraving-review` (artifact ID `18082612511`; 30-day retention)  
**Status:** generated review treatments; not approved for runtime use.

## Direction

This pass deliberately avoids stipple, halftone, ordered dithering and error diffusion. The goal is to move the photographic Gemini sources toward a black/white woodcut or engraved architectural plate without adding dot fields.

Each scene gets three composites:
1. **Woodcut base:** high-contrast grayscale, a 3×3 median cleanup to suppress photographic grain, then a per-scene hard black/white threshold.
2. **Architectural contours:** the base plus structural edges extracted after light Gaussian smoothing and widened to a three-pixel black ink stroke.
3. **Engraved:** the base plus contour lines and sparse diagonal hatch marks restricted to a narrow mid-shadow band. A second hatch direction is used only in the darker part of that band.

The script also emits transparent PNG contour and engraving masks, so the layers can be recombined or tuned independently later.

## Fixed settings

| Setting | Value |
|---|---:|
| Source dimensions | 1344 × 756 |
| Grayscale preparation | 3×3 median cleanup, then autocontrast with 0.5% cutoff |
| Contrast | 1.22 |
| Saltline threshold | 74 |
| Nacre threshold | 68 |
| Koru threshold | 70 |
| Contour blur | 1.45 px |
| Contour edge threshold | 62 |
| Contour stroke width | 3 px |
| Shadow mask blur | 2.6 px |
| Primary hatch pitch | 21 px |
| Cross-hatch pitch | 31 px |
| Palette | pure #000000 and #FFFFFF |

Thresholds are explicit per scene, not auto-selected at runtime. They were tuned to keep ink coverage in a comparable range while preserving each illustration's focal hierarchy.

## Measured black coverage

| Scene | Woodcut base | With contours | Contour + engraving |
|---|---:|---:|---:|
| Saltline Underdrains | 64.53% | 65.23% | 66.53% |
| Nacre Sluice Archive | 66.84% | 67.82% | 69.18% |
| Koru Bell Tower | 67.34% | 68.07% | 69.13% |

The contours add roughly one percentage point of black ink. The engraving adds a further one to 1.4 points. This is a controlled increase rather than a full-frame hatch or texture layer.

## Review contents

The Actions artifact contains:
- `phase2-contour-engraving-contact-sheet.png` — all scenes, base/contours/engraved.
- Three full-resolution woodcut bases.
- Three full-resolution contour composites.
- Three full-resolution engraving composites.
- Six transparent PNG layers (three contour masks and three engraving masks).
- `phase2-contour-engraving-report.json` with source hashes, settings, output hashes and black coverage.

The original Gemini source PNGs remain unchanged in `artifacts/phase2-gemini-source/`. All outputs retain native dimensions. The output palette is strict black and white; the scenes are not tinted red because none of them establishes a canon reason for it.

## Assessment

The hard threshold produces the strongest change in style: broad black masses and cut white highlights read closer to woodcut or photocopied print than the previous photographic dither. Architectural contours strengthen the bell, stair edges, arches, railings, shelving and pipes. Shadow engraving adds direction without placing a repeated texture over every surface.

The three treatments are still fairly close because the source illustrations already contain considerable structural detail. The engraved version shows the clearest printmaking direction, but it also needs review at full resolution to ensure the hatch lines do not compete with important evidence or route readability. Saltline's water and Nacre's archive floor are especially sensitive areas.

This result is a conversion proof, not a finished illustration. The code cannot correct inaccurate architecture, generic people, missing story-specific evidence, weak focal hierarchy or bad composition. The median cleanup reduces isolated source grain, but a few tiny marks remain where they are part of the underlying image detail; there is no deliberately generated stipple pattern.

## Next review

- Inspect every full-size output at 100%.
- Inspect the actual story panel at desktop and mobile viewport sizes.
- Check the rescue route, gate-order focal object and bell/rope route for loss of readability.
- Tune thresholds and hatch masks per scene where needed; do not force all three to identical settings.
- Compare the best treatment with the existing SVG proofs.
- Keep all outputs in the review-artifact area until accepted. Do not wire them into runtime `SceneArt` yet.
