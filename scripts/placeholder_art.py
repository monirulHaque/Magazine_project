#!/usr/bin/env python3
"""placeholder_art.py - make moody monochrome placeholder images (fog, water, a lantern glow)
so layouts can be judged before the real art exists. Clearly marked as placeholders.

Usage: python scripts/placeholder_art.py OUT.png --size 1536x2048 [--horizon 0.55] [--glow 0.5,0.7] [--seed 3]
"""
import argparse
import json
import os

import numpy as np
from PIL import Image, ImageFilter


def fog(h, w, rng, scale):
    small = rng.random((max(2, h // scale), max(2, w // scale))).astype(np.float32)
    img = Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(img.filter(ImageFilter.GaussianBlur(scale / 3)), dtype=np.float32) / 255.0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("out")
    p.add_argument("--size", default="1536x2048")
    p.add_argument("--horizon", type=float, default=0.55, help="0-1, water line (1 = no water)")
    p.add_argument("--glow", default="0.5,0.62", help="x,y of the lantern glow (0-1), or 'none'")
    p.add_argument("--seed", type=int, default=3)
    a = p.parse_args()
    w, h = map(int, a.size.lower().split("x"))
    rng = np.random.default_rng(a.seed)
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    x = np.linspace(0, 1, w, dtype=np.float32)[None, :]

    sky = 0.05 + 0.22 * np.exp(-((y - a.horizon) ** 2) / 0.02)  # pale band of mist at the horizon
    img = np.broadcast_to(sky, (h, w)).copy()
    img += 0.18 * fog(h, w, rng, 220) * np.exp(-((y - a.horizon) ** 2) / 0.05)
    img += 0.06 * fog(h, w, rng, 60)
    if a.horizon < 1:  # water: darker, with horizontal streaks
        water = y > a.horizon
        streaks = fog(h, w, rng, 12)[:, :1].repeat(w, 1) * 0.08
        img = np.where(water, img * 0.55 + streaks * (1 - (y - a.horizon)), img)
    if a.glow != "none":
        gx, gy = map(float, a.glow.split(","))
        d = np.sqrt(((x - gx) * w / h) ** 2 + (y - gy) ** 2)
        img += 0.75 * np.exp(-(d ** 2) / 0.0009) + 0.18 * np.exp(-(d ** 2) / 0.02)
        if a.horizon < 1 and gy < a.horizon:  # reflection
            dr = np.sqrt(((x - gx) * w / h * 4) ** 2 + (y - (2 * a.horizon - gy)) ** 2)
            img += 0.12 * np.exp(-(dr ** 2) / 0.01) * (y > a.horizon)
    img *= 1 - 0.6 * (np.sqrt((x - 0.5) ** 2 + (y - 0.5) ** 2) / 0.7071) ** 2  # vignette
    img += rng.normal(0, 0.025, img.shape)  # grain
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    out.save(a.out)
    with open(os.path.splitext(a.out)[0] + ".json", "w", encoding="utf-8") as f:
        json.dump({"placeholder": True, "process": "placeholder_art.py", "note": "Replace with real art"}, f, indent=2)
    print(a.out)


if __name__ == "__main__":
    main()
