#!/usr/bin/env python3
"""Fetch the current GitHub profile avatar and store it as assets/avatar.webp.

The banner embeds the avatar as a data URI, so SVGs rendered inside README
<img> tags cannot load it from github.com at runtime. This script refreshes
the local 176px WebP; tools/build-hero.mjs then re-embeds it. Run by the
.github/workflows/avatar.yml schedule so avatar changes show up automatically.
"""
from __future__ import annotations

import io
import os
import sys
import urllib.request

from PIL import Image, ImageOps

USER = "qubertuwu"
URL = f"https://github.com/{USER}.png?size=460"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "avatar.webp")
SIZE = 176
SIZES = (176, 168, 160, 152)
QUALITIES = tuple(range(58, 19, -1))
# hero-*.svg must stay <= 100,000 bytes including the base64 avatar; the rest
# of the banner is ~94.7 KB, so the WebP itself must stay under this cap.
MAX_AVATAR_BYTES = 3950


def render(raw: bytes) -> bytes:
    src = Image.open(io.BytesIO(raw))
    src = ImageOps.exif_transpose(src).convert("RGB")
    best = None
    limit = MAX_AVATAR_BYTES
    for size in SIZES:
        # GitHub avatars are square; fit handles any unexpected aspect ratio.
        im = ImageOps.fit(src, (size, size), method=Image.Resampling.LANCZOS)
        for quality in QUALITIES:
            buf = io.BytesIO()
            im.save(buf, "WEBP", quality=quality, method=6)
            webp = buf.getvalue()
            best = webp
            if len(webp) <= limit:
                print(f"avatar fit: {size}px q{quality} -> {len(webp)} bytes")
                return webp
    print(f"warning: avatar still {len(best)} bytes (budget {limit})")
    return best


def main() -> int:
    req = urllib.request.Request(URL, headers={"User-Agent": f"{USER}-banner-avatar-refresh"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()
    webp = render(raw)
    if os.path.exists(OUT):
        with open(OUT, "rb") as f:
            if f.read() == webp:
                print(f"avatar unchanged ({len(webp)} bytes)")
                return 0
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "wb") as f:
        f.write(webp)
    print(f"avatar updated ({len(webp)} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
