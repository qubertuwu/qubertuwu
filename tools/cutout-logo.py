#!/usr/bin/env python3
"""Cut the Telegram festive logo out of its white background.

Reads assets/telegram-logo-src.jpg, flood-fills the near-white backdrop from
the borders (keeping the white paper plane and antlers intact), crops to the
artwork and writes a square transparent WebP used by tools/build-socials.mjs.
"""
from __future__ import annotations

import os
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets/telegram-logo-src.jpg")
OUT = os.path.join(ROOT, "assets/telegram-logo.webp")
SIZE = 128
QUALITY = 70
FIT_PAD = 0.04  # transparent margin around the artwork inside the square


def main() -> int:
    im = Image.open(SRC).convert("RGB")
    rgb = np.array(im)
    a = rgb.astype(np.int16)
    h, w, _ = a.shape
    # Distance from white; near-white pixels connected to the border are backdrop.
    d = 255 - a.min(axis=2)
    near = d <= 20
    outside = np.zeros((h, w), bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        for y in (0, h - 1):
            if near[y, x] and not outside[y, x]:
                outside[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if near[y, x] and not outside[y, x]:
                outside[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and near[ny, nx] and not outside[ny, nx]:
                outside[ny, nx] = True
                q.append((ny, nx))
    fg = ~outside
    alpha = np.where(fg, 255, 0).astype(np.uint8)
    # Antialias the 2 px ring just inside the cut edge against the old white bg.
    dil = np.array(Image.fromarray((outside * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    edge = dil & fg
    alpha[edge] = np.clip(d[edge] * 255 / 40, 0, 255).astype(np.uint8)
    rgba = np.dstack([rgb, alpha])
    ys, xs = np.where(fg)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    art = Image.fromarray(rgba[y0:y1, x0:x1], "RGBA")
    # Fit into a square canvas with a small breathing margin.
    inner = round(SIZE * (1 - 2 * FIT_PAD))
    scale = min(inner / art.width, inner / art.height)
    resized = art.resize((max(1, round(art.width * scale)), max(1, round(art.height * scale))), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    canvas.alpha_composite(resized, ((SIZE - resized.width) // 2, (SIZE - resized.height) // 2))
    canvas.save(OUT, "WEBP", quality=QUALITY, method=6)
    print(f"telegram logo: {art.size} -> {resized.size} in {SIZE}px, {os.path.getsize(OUT)} bytes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
