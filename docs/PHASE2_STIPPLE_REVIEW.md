# Phase 2 — Tiny Stipple Review

**Branch:** `work/gpt-visual-audio`  
**Renderer:** `scripts/phase2-stipple-artwork.py`  
**Workflow:** `.github/workflows/phase2-stipple-artwork.yml`  
**Latest review run:** [GitHub Actions run #3](https://github.com/spiralviral/WET-PAINT/actions/runs/52371810767)  
**Status:** SHELVED at the user's direction (December 29, 2026). Do not refine, rerun automatically or integrate these treatments unless the user explicitly reopens stipple.

## Source preservation

The three original Gemini source PNGs remain unchanged in `artifacts/phase2-gemini-source/`. The script reads each source, applies the same grayscale preparation as the earlier dither benchmark (grayscale, 0.5% autocontrast cutoff, contrast 1.08), and writes new images under `artifacts/phase2-stipple-review/`.

All outputs preserve the source's native 1344 × 756 dimensions. The output palette is strict black and white. No red is inserted into these neutral environments.

## Algorithm

The renderer creates a deterministic jittered hex-like lattice of candidate dot centres. Each candidate's probability of being printed is driven by the darkness of the corresponding source pixel. A per-scene fixed seed keeps outputs reproducible.

Dots are rendered as circles at 3× supersampling, resized to native dimensions with Lanczos, then thresholded to binary ink. Each dot has a small, bounded size variation, preventing the texture from looking like a mechanically repeated screen. This is a density-mapped stipple process, not a blur, noise overlay or standard ordered dither.

## Two variants

| Variant | Lattice pitch | Base radius | Density curve | Black coverage — Saltline | Nacre | Koru |
|---|---:|---:|---:|---:|---:|---:|
| Fine | 3.30 px | 1.22 px | 0.90 | 47.04% | 48.69% | 47.61% |
| Dense | 2.90 px | 1.35 px | 0.95 | 63.80% | 66.13% | 64.59% |

Fine preserves more open paper and makes stipple separation clearer. Dense gives heavier black mass and can be considered for especially shadow-heavy passages. Neither is a universal final setting.

## Review output

GitHub Actions artifact: `wet-paint-phase2-tiny-stipple-review` (artifact ID `18081147936`; 30-day retention).

Contains:
- `phase2-stipple-fine-contact-sheet.png`
- `phase2-stipple-dense-contact-sheet.png`
- One full-resolution PNG per scene for each variant (six images total).
- `phase2-stipple-report.json` with source hashes, settings, output hashes and coverage.
- This review README.

## Assessment

The code now generates distinct, small round stipple marks with stable placement. The fine treatment is the better starting point for the current three environments; dense is useful as a heavier alternate. At reduced preview sizes the dots merge into a grain-like field, so review must include 100% crops as well as the actual in-game panel size.

The source images themselves remain compositionally detailed and photographic. Stippling changes their surface language but does not by itself create hand-drawn contours, selective engraving, clean focal hierarchy or an original illustration style. The final art direction may need a second authored line/contour pass and local density masks to keep faces, evidence, routes and machinery readable.

## Still required

- Review at 100% and at the real desktop/mobile story-panel display sizes.
- Select a per-scene density setting; do not force one shared threshold.
- Decide whether a contour/engraving layer improves readability without flattening the stipple field.
- Review canon fidelity and scene focal points.
- Keep all current outputs in the review-artifact area until approved; do not wire them into runtime `SceneArt` yet.


## Current disposition

This document is retained as a historical record of the experiment only. The active Phase 2 direction is documented in `docs/PHASE2_VISUAL_DIRECTION.md` and `docs/PHASE2_CONTOUR_ENGRAVING_REVIEW.md`. The stipple workflow is manual-dispatch only.
