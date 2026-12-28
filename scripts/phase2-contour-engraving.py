#!/usr/bin/env python3
"""WET-PAINT Phase 2 architectural contour and engraving renderer.

Creates strict black/white woodcut treatments from immutable Gemini PNG sources.
No stipple, halftone, ordered dither, error diffusion, or runtime dependency.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "saltline-underdrains": ROOT / "artifacts/phase2-gemini-source/saltline-underdrains.png",
    "nacre-sluice-archive": ROOT / "artifacts/phase2-gemini-source/nacre-sluice-archive.png",
    "koru-bell-tower": ROOT / "artifacts/phase2-gemini-source/koru-bell-tower.png",
}

# Per-scene thresholds keep the amount of black ink in a comparable range.
# Values were tuned against the current three source illustrations; they are
# intentionally explicit rather than hidden behind an unpredictable auto mode.
SCENE_THRESHOLDS = {
    "saltline-underdrains": 74,
    "nacre-sluice-archive": 68,
    "koru-bell-tower": 70,
}
CONTRAST = 1.22
CONTOUR_BLUR = 1.45
CONTOUR_THRESHOLD = 62
CONTOUR_WIDTH = 3
SHADOW_BLUR = 2.6
HATCH_PITCH = 21
CROSSHATCH_PITCH = 31


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def prepare(path: Path) -> Image.Image:
    """Prepare neutral high-contrast grayscale without resizing or dithering."""
    with Image.open(path) as source:
        image = source.convert("RGB")
    width, height = image.size
    if abs((width / height) - (16 / 9)) > 0.003:
        raise ValueError(f"{path.name}: expected a 16:9 source, received {width}x{height}")
    gray = ImageOps.grayscale(image)
    # Remove isolated photographic grain before creating binary ink; contour
    # extraction is performed separately so architectural edges are retained.
    gray = gray.filter(ImageFilter.MedianFilter(3))
    gray = ImageOps.autocontrast(gray, cutoff=(0.5, 0.5))
    return ImageEnhance.Contrast(gray).enhance(CONTRAST)


def hard_threshold(gray: Image.Image, threshold: int) -> Image.Image:
    """Create a clean binary woodcut base; no dots or grey pixels."""
    return gray.point(lambda value: 255 if value >= threshold else 0, mode="1").convert("RGB")


def architectural_contours(gray: Image.Image) -> Image.Image:
    """Extract stable edges from softened source detail and widen to ink strokes."""
    edges = gray.filter(ImageFilter.GaussianBlur(CONTOUR_BLUR))
    edges = edges.filter(ImageFilter.FIND_EDGES)
    edges = edges.point(
        lambda value: 255 if value >= CONTOUR_THRESHOLD else 0,
        mode="L",
    )
    return edges.filter(ImageFilter.MaxFilter(CONTOUR_WIDTH))


def selective_hatching(gray: Image.Image, threshold: int) -> Image.Image:
    """Draw sparse diagonal engraving only through selected mid-shadow planes."""
    width, height = gray.size
    shadow = gray.filter(ImageFilter.GaussianBlur(SHADOW_BLUR)).load()
    mask = Image.new("L", (width, height), 0)
    pixels = mask.load()

    for y in range(height):
        for x in range(width):
            value = shadow[x, y]
            # Single-angle engraving in mid-shadow values.
            if threshold <= value <= threshold + 58 and (x + y) % HATCH_PITCH == 0:
                pixels[x, y] = 255
            # Cross-hatching only in the darker portion of that band.
            if threshold <= value <= threshold + 28 and (x - y) % CROSSHATCH_PITCH == 0:
                pixels[x, y] = 255
    return mask


def ink_overlay(base: Image.Image, mask: Image.Image) -> Image.Image:
    result = base.copy()
    result.paste((0, 0, 0), (0, 0), mask)
    return result


def transparent_ink_layer(mask: Image.Image) -> Image.Image:
    layer = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    layer.putalpha(mask)
    return layer


def black_coverage(image: Image.Image) -> float:
    gray = image.convert("L")
    histogram = gray.histogram()
    total = sum(histogram)
    return round(histogram[0] / total, 5)


def make_contact_sheet(
    scenes: list[tuple[str, dict[str, Image.Image]]],
    output: Path,
) -> None:
    tile_width, tile_height = 448, 252
    label_height, margin, gap = 34, 22, 12
    columns = ("woodcut-base", "architectural-contours", "engraved")
    sheet_width = margin * 2 + len(columns) * tile_width + (len(columns) - 1) * gap
    row_height = tile_height + label_height
    sheet_height = margin * 2 + len(scenes) * row_height + (len(scenes) - 1) * gap
    sheet = Image.new("RGB", (sheet_width, sheet_height), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)

    for row, (scene, variants) in enumerate(scenes):
        y = margin + row * (row_height + gap)
        for column, name in enumerate(columns):
            x = margin + column * (tile_width + gap)
            draw.text((x, y), f"{scene} — {name}", fill=(0, 0, 0))
            preview = variants[name].resize(
                (tile_width, tile_height),
                Image.Resampling.LANCZOS,
            )
            sheet.paste(preview, (x, y + label_height))
    sheet.save(output, format="PNG", optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "artifacts/phase2-contour-engraving-review",
    )
    args = parser.parse_args()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)

    report: dict[str, Any] = {
        "title": "WET-PAINT Phase 2 architectural contour and engraving review",
        "version": 1,
        "source_immutable": True,
        "dimensions": "native source dimensions; no resizing",
        "palette": ["#000000", "#FFFFFF"],
        "explicitly_not_used": [
            "stipple",
            "halftone",
            "ordered_dither",
            "error_diffusion",
            "grayscale_runtime_asset",
        ],
        "preparation": {
            "grayscale": True,
            "autocontrast_cutoff_percent": 0.5,
            "contrast": CONTRAST,
            "thresholds": SCENE_THRESHOLDS,
        },
        "contours": {
            "method": "Gaussian blur followed by FIND_EDGES and hard edge threshold",
            "blur_radius": CONTOUR_BLUR,
            "edge_threshold": CONTOUR_THRESHOLD,
            "stroke_width": CONTOUR_WIDTH,
        },
        "engraving": {
            "method": "sparse diagonal line masks restricted to source mid-shadow values",
            "shadow_blur_radius": SHADOW_BLUR,
            "primary_pitch": HATCH_PITCH,
            "crosshatch_pitch": CROSSHATCH_PITCH,
            "crosshatch": "restricted to the darker part of the shadow band",
        },
        "scenes": {},
    }
    contact_scenes: list[tuple[str, dict[str, Image.Image]]] = []

    for scene, source_path in SOURCES.items():
        if not source_path.is_file():
            raise FileNotFoundError(f"Missing source artwork: {source_path}")
        gray = prepare(source_path)
        threshold = SCENE_THRESHOLDS[scene]
        base = hard_threshold(gray, threshold)
        contour_mask = architectural_contours(gray)
        contour_image = ink_overlay(base, contour_mask)
        hatch_mask = selective_hatching(gray, threshold)
        combined_mask = Image.new("L", gray.size, 0)
        combined_mask = Image.frombytes(
            "L",
            gray.size,
            bytes(
                max(a, b)
                for a, b in zip(contour_mask.tobytes(), hatch_mask.tobytes())
            ),
        )
        engraved_image = ink_overlay(base, combined_mask)

        outputs = {
            "woodcut-base": base,
            "architectural-contours": contour_image,
            "engraved": engraved_image,
        }
        for name, image in outputs.items():
            image.save(output / f"{scene}-{name}.png", format="PNG", optimize=True)

        transparent_ink_layer(contour_mask).save(
            output / f"{scene}-contour-layer.png",
            format="PNG",
            optimize=True,
        )
        transparent_ink_layer(hatch_mask).save(
            output / f"{scene}-engraving-layer.png",
            format="PNG",
            optimize=True,
        )

        report["scenes"][scene] = {
            "source": str(source_path.relative_to(ROOT)),
            "source_sha256": sha256(source_path),
            "width": gray.width,
            "height": gray.height,
            "threshold": threshold,
            "outputs": {
                name: {
                    "file": f"{scene}-{name}.png",
                    "black_coverage": black_coverage(image),
                    "sha256": sha256(output / f"{scene}-{name}.png"),
                }
                for name, image in outputs.items()
            },
            "transparent_layers": [
                f"{scene}-contour-layer.png",
                f"{scene}-engraving-layer.png",
            ],
        }
        contact_scenes.append((scene, outputs))

    contact = output / "phase2-contour-engraving-contact-sheet.png"
    make_contact_sheet(contact_scenes, contact)
    report["contact_sheet"] = contact.name
    (output / "phase2-contour-engraving-report.json").write_text(
        json.dumps(report, indent=2) + "\n",
        encoding="utf-8",
    )
    (output / "README.md").write_text(
        "# Phase 2 contour and engraving review\n\n"
        "Code-generated black/white woodcut treatments for the three Gemini source scenes. "
        "The source PNGs remain immutable. Outputs preserve native dimensions. This pass "
        "uses hard tonal thresholds, architectural edge contours and sparse line hatching "
        "restricted to mid-shadow planes. It does not use stipple, halftone or any dither.\n\n"
        "Review the contact sheet, every full-size PNG and the separate transparent ink layers. "
        "These are visual-direction proofs only; do not move them into runtime assets until "
        "composition, canon, readability and desktop/mobile crops are approved.\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
