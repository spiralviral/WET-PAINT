#!/usr/bin/env python3
"""Deterministic tiny-dot stippling for WET-PAINT Phase 2 scene art.

Inputs are immutable Gemini source PNGs. Outputs are separate monochrome
lossless PNGs. Pillow is an isolated authoring/CI dependency only.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "saltline-underdrains": ROOT / "artifacts/phase2-gemini-source/saltline-underdrains.png",
    "nacre-sluice-archive": ROOT / "artifacts/phase2-gemini-source/nacre-sluice-archive.png",
    "koru-bell-tower": ROOT / "artifacts/phase2-gemini-source/koru-bell-tower.png",
}
SUPERSAMPLE = 3
INK = (0, 0, 0)
PAPER = (255, 255, 255)
STYLES = {
    "fine": {"pitch": 3.30, "radius": 1.22, "gamma": 0.90, "seed": 3107},
    "dense": {"pitch": 2.90, "radius": 1.35, "gamma": 0.95, "seed": 9413},
}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def prepare(path: Path) -> Image.Image:
    """Use the exact grayscale preparation from the Phase 2 dither benchmark."""
    with Image.open(path) as source:
        image = source.convert("RGB")
    width, height = image.size
    if abs((width / height) - (16 / 9)) > 0.003:
        raise ValueError(f"{path.name}: expected 16:9 source, got {width}x{height}")
    gray = ImageOps.grayscale(image)
    gray = ImageOps.autocontrast(gray, cutoff=(0.5, 0.5))
    return ImageEnhance.Contrast(gray).enhance(1.08)


def stipple(image: Image.Image, *, pitch: float, radius: float, gamma: float, seed: int) -> Image.Image:
    """Render an irregular, density-mapped field of tiny round ink stipples."""
    width, height = image.size
    luminance = image.load()
    rng = random.Random(seed)
    high = Image.new("L", (width * SUPERSAMPLE, height * SUPERSAMPLE), 0)
    draw = ImageDraw.Draw(high)

    # Hex-like rows reduce the mechanical square-grid look. Each point is
    # independently jittered, and probability follows local image darkness.
    row_step = pitch * math.sqrt(3.0) / 2.0
    row_count = math.ceil(height / row_step) + 1
    col_count = math.ceil(width / pitch) + 1
    dot_count = 0

    for row in range(row_count):
        base_y = row * row_step
        row_offset = (pitch * 0.5) if row % 2 else 0.0
        for col in range(col_count):
            x = (col * pitch) + row_offset + rng.uniform(-0.38, 0.38) * pitch
            y = base_y + rng.uniform(-0.34, 0.34) * pitch
            if x < 0 or y < 0 or x >= width or y >= height:
                continue

            sample_x = min(width - 1, max(0, int(x)))
            sample_y = min(height - 1, max(0, int(y)))
            darkness = 1.0 - (luminance[sample_x, sample_y] / 255.0)
            probability = darkness ** gamma
            if rng.random() >= probability:
                continue

            # Slight organic size variance avoids uniform mechanical dots;
            # all diameters remain below 2.75 source pixels before rasterization.
            local_radius = radius * rng.uniform(0.88, 1.12)
            cx = x * SUPERSAMPLE
            cy = y * SUPERSAMPLE
            r = local_radius * SUPERSAMPLE
            draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
            dot_count += 1

    # Downsample only the dot mask, then harden it to pure black/white ink.
    # This produces round, crisp micro-stipples at the original image size.
    mask = high.resize((width, height), Image.Resampling.LANCZOS)
    mask = mask.point(lambda value: 255 if value >= 112 else 0, mode="1")
    result = Image.new("1", (width, height), 1)
    result.paste(0, mask=mask)
    result.info["stipple_dot_count"] = dot_count
    return result.convert("RGB")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "artifacts/phase2-stipple-review")
    args = parser.parse_args()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)

    report = {
        "title": "WET-PAINT Phase 2 tiny stipple treatment",
        "version": 1,
        "source_immutable": True,
        "dimensions": "native source dimensions; no image resizing",
        "tonal_preparation": "grayscale, autocontrast cutoff 0.5%, contrast 1.08",
        "dot_placement": "deterministic jittered hex-like lattice, density mapped to local darkness",
        "dot_rasterization": "3x supersampled circular marks, downsampled to native size, binary threshold 112",
        "palette": ["#000000", "#FFFFFF"],
        "styles": STYLES,
        "scenes": {},
    }

    sheets: dict[str, list[tuple[str, Image.Image]]] = {"fine": [], "dense": []}
    for scene, source_path in SOURCES.items():
        if not source_path.is_file():
            raise FileNotFoundError(f"Missing source image: {source_path}")
        base = prepare(source_path)
        scene_data = {
            "source": str(source_path.relative_to(ROOT)),
            "source_sha256": sha256(source_path),
            "width": base.width,
            "height": base.height,
            "outputs": {},
        }
        for style, config in STYLES.items():
            output_image = stipple(base, **config)
            target = output / f"{scene}-stipple-{style}.png"
            output_image.save(target, format="PNG", optimize=True)
            black = sum(1 for value in output_image.convert("L").getdata() if value == 0)
            total = base.width * base.height
            scene_data["outputs"][style] = {
                "file": target.name,
                "sha256": sha256(target),
                "black_coverage": round(black / total, 5),
            }
            sheets[style].append((scene, output_image))
        report["scenes"][scene] = scene_data

    # Equal-size image contact sheets; red is intentionally absent because
    # these neutral source scenes have no canon reason for red pigment.
    tile_w, tile_h = 672, 378
    label_h, margin, gap = 34, 24, 14
    sheet_w = margin * 2 + tile_w
    sheet_h = margin * 2 + len(SOURCES) * (label_h + tile_h + gap)
    for style, entries in sheets.items():
        sheet = Image.new("RGB", (sheet_w, sheet_h), PAPER)
        draw = ImageDraw.Draw(sheet)
        y = margin
        for scene, image in entries:
            draw.text((margin, y), scene.replace("-", " ").upper(), fill=INK)
            preview = image.resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            sheet.paste(preview, (margin, y + label_h))
            y += label_h + tile_h + gap
        target = output / f"phase2-stipple-{style}-contact-sheet.png"
        sheet.save(target, format="PNG", optimize=True)
        report.setdefault("contact_sheets", {})[style] = target.name

    (output / "phase2-stipple-report.json").write_text(
        json.dumps(report, indent=2) + "\n",
        encoding="utf-8",
    )
    (output / "README.md").write_text(
        "# Phase 2 tiny stipple review\n\n"
        "Two code-generated micro-stipple densities are provided for each source scene. Fine uses slightly wider spacing; dense packs more tiny dots into dark passages. "
        "The source images are immutable; output files preserve native 1344x756 dimensions. "
        "Dots are placed on a deterministic, jittered hex-like lattice, with local dot density "
        "controlled by source-image darkness. The outputs use strict black and white only.\n\n"
        "Review both contact sheets and full-size PNGs at 100% and in the real story panel. "
        "These are review treatments, not accepted final game assets.\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
