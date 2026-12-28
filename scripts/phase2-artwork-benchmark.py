#!/usr/bin/env python3
"""Offline Phase 2 source-art dither benchmark. Uses Pillow only; never changes inputs."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
from typing import Callable

from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "saltline-underdrains": ROOT / "artifacts/phase2-gemini-source/saltline-underdrains.png",
    "nacre-sluice-archive": ROOT / "artifacts/phase2-gemini-source/nacre-sluice-archive.png",
    "koru-bell-tower": ROOT / "artifacts/phase2-gemini-source/koru-bell-tower.png",
}
BAYER_4 = (
    (0, 8, 2, 10),
    (12, 4, 14, 6),
    (3, 11, 1, 9),
    (15, 7, 13, 5),
)
RED = (224, 22, 22)
BLACK = (0, 0, 0)
WHITE = (255, 255, 255)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def prepare(path: Path) -> Image.Image:
    """Apply one fixed tonal prep to every image; preserve native 16:9 pixels."""
    with Image.open(path) as source:
        image = source.convert("RGB")
    width, height = image.size
    ratio_error = abs((width / height) - (16 / 9))
    if ratio_error > 0.003:
        raise ValueError(f"{path.name}: expected 16:9 source, got {width}x{height}")
    gray = ImageOps.grayscale(image)
    gray = ImageOps.autocontrast(gray, cutoff=(0.5, 0.5))
    return ImageEnhance.Contrast(gray).enhance(1.08)


def to_rgb_bw(values: list[list[int]]) -> Image.Image:
    height = len(values)
    width = len(values[0])
    output = Image.new("RGB", (width, height), BLACK)
    pixels = output.load()
    for y, row in enumerate(values):
        for x, value in enumerate(row):
            colour = WHITE if value else BLACK
            pixels[x, y] = colour
    return output


def error_diffusion(image: Image.Image, method: str) -> Image.Image:
    """Deterministic Atkinson or Floyd-Steinberg error diffusion."""
    if method == "atkinson":
        neighbours = (
            (1, 0, 1 / 8), (2, 0, 1 / 8),
            (-1, 1, 1 / 8), (0, 1, 1 / 8), (1, 1, 1 / 8),
            (0, 2, 1 / 8),
        )
    elif method == "floyd-steinberg":
        neighbours = (
            (1, 0, 7 / 16), (-1, 1, 3 / 16),
            (0, 1, 5 / 16), (1, 1, 1 / 16),
        )
    else:
        raise ValueError(f"Unknown diffusion method: {method}")

    width, height = image.size
    source = image.load()
    work = [[float(source[x, y]) for x in range(width)] for y in range(height)]
    result = [[0 for _ in range(width)] for _ in range(height)]

    for y in range(height):
        for x in range(width):
            old = max(0.0, min(255.0, work[y][x]))
            new = 255 if old >= 128 else 0
            result[y][x] = new
            error = old - new
            for dx, dy, weight in neighbours:
                nx, ny = x + dx, y + dy
                if 0 <= nx < width and 0 <= ny < height:
                    work[ny][nx] += error * weight
    return to_rgb_bw(result)


def bayer_4x4(image: Image.Image) -> Image.Image:
    width, height = image.size
    source = image.load()
    output = Image.new("RGB", (width, height), BLACK)
    target = output.load()
    for y in range(height):
        for x in range(width):
            threshold = ((BAYER_4[y % 4][x % 4] + 0.5) / 16) * 255
            target[x, y] = WHITE if source[x, y] >= threshold else BLACK
    return output


def font(size: int) -> ImageFont.ImageFont:
    try:
        return ImageFont.truetype("DejaVuSans.ttf", size)
    except OSError:
        return ImageFont.load_default()


def contact_sheet(
    rows: list[tuple[str, list[tuple[str, Image.Image]]]],
    output: Path,
    red_frame: bool,
) -> None:
    tile_width = 480
    image_height = 270
    label_height = 42
    row_height = image_height + label_height + 18
    columns = len(rows[0][1])
    margin = 24
    gap = 14
    sheet_width = margin * 2 + columns * tile_width + (columns - 1) * gap
    sheet_height = margin * 2 + len(rows) * row_height + (len(rows) - 1) * gap
    sheet = Image.new("RGB", (sheet_width, sheet_height), WHITE)
    draw = ImageDraw.Draw(sheet)
    title_font = font(22)
    label_font = font(18)

    for row_index, (scene, variants) in enumerate(rows):
        y0 = margin + row_index * (row_height + gap)
        draw.text((margin, y0), scene.replace("-", " ").upper(), fill=BLACK, font=title_font)
        for col_index, (label, image) in enumerate(variants):
            x0 = margin + col_index * (tile_width + gap)
            label_y = y0 + 34
            draw.text((x0, label_y), label, fill=BLACK, font=label_font)
            preview = image.resize((tile_width, image_height), Image.Resampling.LANCZOS)
            image_y = label_y + label_height - 4
            sheet.paste(preview, (x0, image_y))
            if red_frame:
                draw.rectangle(
                    (x0 - 2, image_y - 2, x0 + tile_width + 1, image_y + image_height + 1),
                    outline=RED,
                    width=3,
                )
    sheet.save(output, format="PNG", optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "artifacts/phase2-gemini-benchmark",
    )
    args = parser.parse_args()
    output_dir = args.output.resolve()
    output_dir.mkdir(parents=True, exist_ok=True)

    rows = []
    report = {
        "title": "WET-PAINT Phase 2 source-art dither benchmark",
        "version": 1,
        "processing": {
            "resize": "none; retain source dimensions",
            "tonal_prep": "grayscale, autocontrast cutoff 0.5%, contrast 1.08",
            "binary_threshold": 128,
            "bayer": "ordered 4x4 Bayer matrix",
            "palette": ["#000000", "#FFFFFF"],
            "red_accent": "#E01616",
            "red_policy": "external review-panel frame only; no red inserted into neutral scene pixels",
        },
        "scenes": {},
    }

    for scene, source_path in SOURCES.items():
        if not source_path.is_file():
            raise FileNotFoundError(f"Missing source artwork: {source_path}")
        prepared = prepare(source_path)
        variants: list[tuple[str, Image.Image]] = [("Tonal baseline", prepared.convert("RGB"))]
        outputs = {
            "atkinson": error_diffusion(prepared, "atkinson"),
            "floyd-steinberg": error_diffusion(prepared, "floyd-steinberg"),
            "bayer-4x4": bayer_4x4(prepared),
        }
        scene_data = {
            "source": str(source_path.relative_to(ROOT)),
            "source_sha256": sha256(source_path),
            "width": prepared.width,
            "height": prepared.height,
            "variants": {},
        }
        baseline_path = output_dir / f"{scene}-tonal-baseline.png"
        prepared.save(baseline_path, format="PNG", optimize=True)

        for method, image in outputs.items():
            target = output_dir / f"{scene}-{method}.png"
            image.save(target, format="PNG", optimize=True)
            raw = image.convert("RGB").tobytes()
            black = sum(1 for value in raw[0::3] if value == 0)
            white = sum(1 for value in raw[0::3] if value == 255)
            total = prepared.width * prepared.height
            scene_data["variants"][method] = {
                "file": target.name,
                "sha256": sha256(target),
                "black_ratio": round(black / total, 5),
                "white_ratio": round(white / total, 5),
                "colours": len(image.getcolors(maxcolors=3) or []),
            }
            variants.append((method.replace("-", " ").title(), image))
        scene_data["tonal_baseline"] = {
            "file": baseline_path.name,
            "sha256": sha256(baseline_path),
        }
        report["scenes"][scene] = scene_data
        rows.append((scene, variants))

    contact = output_dir / "phase2-dither-contact-sheet.png"
    red_contact = output_dir / "phase2-red-frame-contact-sheet.png"
    contact_sheet(rows, contact, red_frame=False)
    contact_sheet(rows, red_contact, red_frame=True)

    report["contact_sheets"] = [contact.name, red_contact.name]
    (output_dir / "phase2-benchmark-report.json").write_text(
        json.dumps(report, indent=2) + "\n",
        encoding="utf-8",
    )
    (output_dir / "README.md").write_text(
        "# Phase 2 dither benchmark\n\n"
        "Generated from the three original Gemini scene sources. Source files are not modified. "
        "All outputs preserve native 1344x756 dimensions; no enlargement or resampling was applied.\n\n"
        "The contact sheet compares a tonal baseline with Atkinson, Floyd-Steinberg and ordered "
        "Bayer 4x4. The second sheet adds the canon red as an external review-panel frame only. "
        "No neutral scene content was recoloured red: the canon reserves red for blood, magic, "
        "Aoife and lies.\n\n"
        "This is a comparison artifact, not an approved final-art selection. Inspect both "
        "contact sheets and all full-size PNGs before accepting an algorithm or asset.\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
