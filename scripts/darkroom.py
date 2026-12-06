#!/usr/bin/env python3
"""darkroom.py - give any render the house look: monochrome, crushed blacks,
grain, scratches, dust, vignette, optional paper texture, or 1-bit line art.

Usage:
  python darkroom.py in.png out.tif
  python darkroom.py in.png out.tif --grain 0.06 --scratches 30 --vignette 0.35 --paper paper.jpg --seed 7
  python darkroom.py in.png out.tif --bitmap 128     # 1-bit line art (etching/woodcut), 4x resolution
"""
import argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def to_array(img):
    return np.asarray(img, dtype=np.float32) / 255.0


def to_image(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def curves(a, black=0.07, white=0.93, gamma=1.15):
    a = np.clip((a - black) / (white - black), 0, 1)
    return a ** gamma                                   # gamma > 1 deepens shadows


def grain(a, amount, rng):
    weight = np.clip(1.0 - np.abs(a - 0.5) * 1.6, 0.2, 1.0)   # strongest in midtones
    return a + rng.normal(0.0, amount, a.shape) * weight


def scratches(a, count, rng):
    h, w = a.shape
    layer = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(layer)
    for _ in range(count):                              # long, slightly drifting scratches
        x = int(rng.integers(0, w))
        y0 = int(rng.integers(0, h // 2))
        y1 = y0 + int(rng.integers(h // 8, h))
        dx = int(rng.integers(-(w // 80), w // 80 + 1))
        d.line([(x, y0), (x + dx, y1)], fill=int(rng.integers(60, 200)), width=int(rng.integers(1, 3)))
    for _ in range(count * 8):                          # dust specks
        x, y, r = int(rng.integers(0, w)), int(rng.integers(0, h)), int(rng.integers(1, 4))
        d.ellipse([x, y, x + r, y + r], fill=int(rng.integers(80, 255)))
    s = to_array(layer.filter(ImageFilter.GaussianBlur(0.6)))
    return 1 - (1 - a) * (1 - s)                        # screen blend = light marks


def vignette(a, strength):
    h, w = a.shape
    y, x = np.ogrid[-1:1:h * 1j, -1:1:w * 1j]
    r = np.sqrt(x ** 2 + y ** 2) / np.sqrt(2)
    return a * (1 - strength * r ** 2)


def paper(a, path, strength):
    tex = Image.open(path).convert("L").resize((a.shape[1], a.shape[0]))
    return a * (1 - strength + strength * to_array(tex))   # multiply blend


def main():
    p = argparse.ArgumentParser()
    p.add_argument("src")
    p.add_argument("dst")
    p.add_argument("--grain", type=float, default=0.05)
    p.add_argument("--scratches", type=int, default=25)
    p.add_argument("--vignette", type=float, default=0.35)
    p.add_argument("--paper", help="scan of old paper to multiply over the image")
    p.add_argument("--paper-strength", type=float, default=0.25)
    p.add_argument("--bitmap", type=int, help="threshold 0-255: export 1-bit line art")
    p.add_argument("--dpi", type=int, default=300)
    p.add_argument("--seed", type=int, default=13)
    args = p.parse_args()
    rng = np.random.default_rng(args.seed)

    a = curves(to_array(Image.open(args.src).convert("L")))

    if args.bitmap is not None:                         # line-art route
        img = to_image(a)
        img = img.resize((img.width * 4, img.height * 4), Image.LANCZOS)
        img = img.point(lambda v: 255 if v > args.bitmap else 0).convert("1")
        img.save(args.dst, dpi=(args.dpi * 4, args.dpi * 4))
        return

    a = grain(a, args.grain, rng)
    a = scratches(np.clip(a, 0, 1), args.scratches, rng)
    a = vignette(a, args.vignette)
    if args.paper:
        a = paper(a, args.paper, args.paper_strength)
    to_image(a).save(args.dst, dpi=(args.dpi, args.dpi))


if __name__ == "__main__":
    main()
