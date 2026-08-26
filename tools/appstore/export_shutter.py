"""Recolor the approved shutter artwork and export reusable transparent assets."""

from __future__ import annotations

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOURCE = os.path.join(
    ROOT,
    "attached_assets",
    "ChatGPT_Image_Aug_25,_2026,_08_51_49_PM_1787720273426.png",
)
ATTACHED_OUT = os.path.join(ROOT, "attached_assets", "dog-shutter-icon.png")
MOBILE_OUT = os.path.join(ROOT, "artifacts", "mobile", "assets", "images", "dog-shutter-icon.png")


def export_shutter() -> tuple[str, str]:
    """Keep the user-approved aperture mark intact while changing mint to yellow."""
    source = np.asarray(Image.open(SOURCE).convert("RGB")).astype(np.int16)
    red, green, blue = (source[..., index] for index in range(3))

    # The largest mint component is the enclosing aperture ring. Filling it
    # retains the enclosed white aperture gaps while dropping the white canvas.
    green_mask = (green > red + 8) & (green > blue + 5)
    labels, count = ndimage.label(green_mask, structure=np.ones((3, 3), dtype=int))
    if count == 0:
        raise RuntimeError("Could not locate the green aperture in the approved shutter artwork.")

    areas = np.bincount(labels.ravel())
    main_label = int(np.argmax(areas[1:]) + 1)
    aperture = ndimage.binary_fill_holes(labels == main_label)
    foreground = aperture | green_mask

    # The supplied artwork uses two greens. Its lighter mint becomes the
    # product accent; the dark heart-and-leash mark becomes the product navy.
    contrast = green - np.maximum(red, blue)
    strength = np.clip(contrast / 55.0, 0.0, 1.0)[..., None]
    light_target = np.array([255, 203, 5], dtype=np.float32)
    dark_target = np.array([10, 37, 64], dtype=np.float32)
    target = np.where((green[..., None] < 145), dark_target, light_target)
    recolored = source.astype(np.float32)
    recolored = recolored * (1.0 - strength) + target * strength

    rgba = np.zeros((*source.shape[:2], 4), dtype=np.uint8)
    rgba[..., :3] = np.clip(recolored, 0, 255).astype(np.uint8)
    rgba[..., 3] = (foreground * 255).astype(np.uint8)

    ys, xs = np.where(foreground)
    padding = 12
    x0, x1 = max(0, xs.min() - padding), min(source.shape[1], xs.max() + padding + 1)
    y0, y1 = max(0, ys.min() - padding), min(source.shape[0], ys.max() + padding + 1)
    side = max(x1 - x0, y1 - y0)
    center_x, center_y = (x0 + x1) // 2, (y0 + y1) // 2
    x0 = max(0, min(source.shape[1] - side, center_x - side // 2))
    y0 = max(0, min(source.shape[0] - side, center_y - side // 2))
    crop = Image.fromarray(rgba[y0:y0 + side, x0:x0 + side], "RGBA").resize((1024, 1024), Image.LANCZOS)

    for output in (ATTACHED_OUT, MOBILE_OUT):
        os.makedirs(os.path.dirname(output), exist_ok=True)
        crop.save(output)
    return ATTACHED_OUT, MOBILE_OUT


if __name__ == "__main__":
    print("\n".join(export_shutter()))