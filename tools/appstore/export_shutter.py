"""Export the production dog shutter as a reusable transparent asset."""

from __future__ import annotations

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from render_lib import dog_shutter_icon

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "attached_assets", "dog-shutter-icon.png")


if __name__ == "__main__":
    dog_shutter_icon(1024).save(OUT)
    print(OUT)