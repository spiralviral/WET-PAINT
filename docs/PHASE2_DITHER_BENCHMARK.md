# Phase 2 — Dither Benchmark Results

**Branch:** `work/gpt-visual-audio`  
**Benchmark commit:** `7f45439ef64fcd133240fb9d445d955cab6e22ad`  
**GitHub Actions run:** [#2 — successful](https://github.com/spiralviral/WET-PAINT/actions/runs/52370041238)  
**Artifact:** `wet-paint-phase2-dither-benchmark` (30-day retention; artifact ID `18080282955`)  
**Status:** historical first-pass comparison complete; the dither outputs are not part of the active art direction.

## Inputs

Three Gemini source illustrations were used without modifying the originals:

| Scene | Input file | Dimensions | SHA-256 |
|---|---|---:|---|
| Saltline Underdrains | `artifacts/phase2-gemini-source/saltline-underdrains.png` | 1344 × 756 | `62b855ba68e4817eb5377451d37b9a047a833650f124898dedcc583e95b095d4` |
| Nacre Sluice Archive | `artifacts/phase2-gemini-source/nacre-sluice-archive.png` | 1344 × 756 | `ccb03772370531393dda11ae2320f2a103ddd0b1aadad28f9403460421d76c85` |
| Koru Bell Tower | `artifacts/phase2-gemini-source/koru-bell-tower.png` | 1344 × 756 | `5703b4633467c9209d0f3bd29f87121c89967414a0ec98e4aa7870dbb3213d59` |

All three are native 16:9 images. The benchmark did not upscale or resize them.

## Reproducible preparation

Script: `scripts/phase2-artwork-benchmark.py`  
Workflow: `.github/workflows/phase2-gemini-benchmark.yml`

The runner uses Pillow 11.1.0 as an isolated authoring dependency. It is not in the application dependencies and is not bundled with the game.

Every source receives the same preparation:

1. Convert to grayscale.
2. Autocontrast with 0.5% cutoff at each end.
3. Apply 1.08 contrast.
4. Preserve native 1344 × 756 output dimensions.
5. Generate three strict black/white methods at threshold 128: Atkinson, Floyd–Steinberg and ordered Bayer 4×4.

The benchmark also exports a continuous-tone grayscale baseline. It is a reference only, not a proposed final game treatment.

## Findings

**Historical comparison result: Floyd–Steinberg retained the most photographic detail. It is not the active production choice.**

- **Floyd–Steinberg:** best balance of structural detail and tonal continuity in the tunnel, archive shelving, water reflections, bell, stairs and ironwork. Fine diffusion texture reads less mechanically than Bayer's repeated matrix.
- **Atkinson:** strongest poster-like breakup but it becomes too dark on these already shadow-heavy images. It loses useful midtone separation in the culvert, archive shelves and tower structure. Keep it available for selected illustrations where a deliberately coarse, high-contrast print treatment is wanted.
- **Bayer 4×4:** preserves broad tonal structure, but its regular repeated screen is visible over architecture and fine railings. It is not the default for these scene sources. It may still be useful for deliberately graphic overlays or uniform materials.

The measured black/white pixel ratios support the visual observation but do not determine quality:

| Scene | Atkinson black | Floyd–Steinberg black | Bayer 4×4 black |
|---|---:|---:|---:|
| Saltline Underdrains | 78.578% | 73.864% | 73.744% |
| Nacre Sluice Archive | 81.990% | 76.846% | 76.762% |
| Koru Bell Tower | 79.836% | 75.096% | 74.994% |

The Atkinson output is materially darker. Floyd–Steinberg and Bayer have nearly identical black coverage; their difference is the spatial distribution of white pixels, not overall brightness.

## Red policy

The source scenes do not establish a canon reason to introduce red into the environment. `#E01616` remains reserved for its story-significant uses: blood, magic, Aoife and lies. Therefore:

- No scene pixels were recoloured red.
- The red comparison sheet uses red only as an external review-panel frame.
- Any red inside a future scene must be justified by the actual narrative state, not added as decoration.

## Review files

The Actions artifact contains:

- `phase2-dither-contact-sheet.png` — grayscale baseline and three algorithms, all scenes.
- `phase2-red-frame-contact-sheet.png` — same comparisons with the separate red frame.
- Nine full-resolution black/white variants (three methods × three scenes).
- Three full-resolution grayscale baselines.
- `phase2-benchmark-report.json` — source hashes, settings, output hashes and pixel ratios.

## Decision and remaining work

Do not adopt Floyd–Steinberg as the current production treatment. It remains a historical comparator. The active direction uses a hard-threshold black/white woodcut base, separate architectural contours and selective shadow engraving; see `docs/PHASE2_CONTOUR_ENGRAVING_REVIEW.md`.

Still required before accepting these as final art:

- Inspect native-resolution images in the actual story panel on desktop and mobile.
- Test final image scaling at real viewport sizes; do not assume the benchmark contact-sheet scale represents browser rendering.
- Tune brightness/threshold per scene only after real-panel inspection.
- Add the restrained red accent only where a story-significant use is present.
- Review scene fidelity and character/evidence details against the story bible.
- Compare these processed illustrations with the existing SVG composition proofs.

This benchmark does **not** approve the three illustrations as final game art and does not authorize scaling the full asset library. The user has chosen to skip the dot-based dither treatment for now.
