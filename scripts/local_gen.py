#!/usr/bin/env python3
"""local_gen.py - generate magazine art locally on the GPU with stable-diffusion.cpp + Z-Image Turbo.

Uses the owner's existing stable-diffusion.cpp install (E:\\llm\\sd\\sd-cli.exe) and models in
E:\\llm\\models\\image (Z-Image Turbo Q4_K, Qwen3-4B text encoder, Flux ae VAE).

Each image frame in magazine/issues/<issue>/issue.json supplies its art brief in `prompt` (natural language,
faceless); the house style from magazine/style-prompt.txt is appended. Output size follows the frame's aspect
ratio (~1 MP), then a 1.5x Lanczos upscale + light sharpening for print, saved as grayscale JPEG.

  python scripts/local_gen.py issue-00 --frames f-kalo-art,f-fita-art --variants 3
  python scripts/local_gen.py issue-00 --all --variants 2      # frames whose picture is empty/placeholder/interim
  python scripts/local_gen.py issue-00 --place f-kalo-art=assets/gen/f-kalo-art-s123.jpg

Outputs: assets/gen/<frame>-s<seed>.jpg + sidecar .json (AI-credit record) + a line in magazine/ai-log.csv.
Runs with any Python that has Pillow (the base install is fine).
"""
import argparse
import csv
import datetime
import json
import os
import random
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SD = Path(os.environ.get("MAG_SD_CLI", r"E:\llm\sd\sd-cli.exe"))
M = Path(os.environ.get("MAG_SD_MODELS", r"E:\llm\models\image"))
MODEL_NAME = "Z-Image Turbo Q4_K (stable-diffusion.cpp, local)"
BASE = ["--diffusion-model", M / "z_image_turbo-Q4_K.gguf", "--llm", M / "Qwen3-4B-Instruct-2507-Q4_K_M.gguf",
        "--vae", M / "ae.safetensors", "--cfg-scale", "1.0", "--steps", "8", "--vae-tiling"]

# ~1 MP sizes (multiples of 64) by aspect ratio
BUCKETS = [(1024, 1024), (896, 1152), (832, 1216), (768, 1344), (640, 1536),
           (1152, 896), (1216, 832), (1344, 768), (1536, 640)]


def bucket_for(w_mm, h_mm):
    r = w_mm / h_mm
    return min(BUCKETS, key=lambda b: abs((b[0] / b[1]) / r - 1))


def load_issue(issue_id):
    path = ROOT / "magazine" / "issues" / issue_id / "issue.json"
    return path, json.loads(path.read_text(encoding="utf-8"))


def frames_of(issue):
    for s in issue["sections"]:
        for p in s["pages"]:
            for f in p.get("frames", []):
                if f.get("type") == "image":
                    yield s, f


def is_interim(issue_dir, src):
    if not src:
        return True
    try:
        m = json.loads((issue_dir / src).with_suffix(".json").read_text(encoding="utf-8"))
        return bool(m.get("placeholder") or m.get("interim"))
    except Exception:
        return False


def place(issue_id, assignments):
    path, issue = load_issue(issue_id)
    done = set()
    for _, f in frames_of(issue):
        if f["id"] in assignments:
            f["src"] = assignments[f["id"]]
            done.add(f["id"])
    path.write_text(json.dumps(issue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    for fid in assignments:
        print(("placed " if fid in done else "NOT FOUND ") + fid)


def generate(issue_id, frame_ids, variants, seed0, upscale):
    for p in [SD, *[x for x in BASE if isinstance(x, Path)]]:
        if not Path(p).exists():
            sys.exit(f"Missing: {p}")
    style = (ROOT / "magazine" / "style-prompt.txt").read_text(encoding="utf-8").strip()
    path, issue = load_issue(issue_id)
    out_dir = path.parent / "assets" / "gen"
    out_dir.mkdir(parents=True, exist_ok=True)
    todo = [f for _, f in frames_of(issue) if f["id"] in frame_ids]
    if missing := [f["id"] for f in todo if not f.get("prompt")]:
        sys.exit("No art brief (prompt) on: " + ", ".join(missing))
    log_path = ROOT / "magazine" / "ai-log.csv"
    new_log = not log_path.exists()
    with open(log_path, "a", encoding="utf-8", newline="") as logf:
        log = csv.writer(logf)
        if new_log:
            log.writerow(["date", "issue", "file", "model", "aspect", "size", "prompt"])
        for f in todo:
            W, H = bucket_for(f["w"], f["h"])
            prompt = f"{f['prompt']}\n\n{style}"
            for v in range(variants):
                seed = (seed0 + v) if seed0 is not None else random.randint(1, 2**31 - 1)
                raw = out_dir / f"_{f['id']}-s{seed}.png"
                cmd = [str(SD), *map(str, BASE), "-p", prompt, "-W", str(W), "-H", str(H), "-s", str(seed), "-o", str(raw)]
                t = time.time()
                r = subprocess.run(cmd, capture_output=True, text=True, errors="replace")
                if r.returncode or not raw.exists():
                    print(r.stdout[-2000:], r.stderr[-2000:], sep="\n")
                    sys.exit(f"sd-cli failed on {f['id']}")
                img = Image.open(raw).convert("L")
                if upscale and upscale > 1:
                    img = img.resize((round(img.width * upscale), round(img.height * upscale)), Image.LANCZOS)
                    img = img.filter(ImageFilter.UnsharpMask(radius=1.4, percent=45, threshold=2))
                name = f"{f['id']}-s{seed}.jpg"
                img.save(out_dir / name, quality=92, optimize=True)
                raw.unlink()
                rel = f"assets/gen/{name}"
                now = datetime.datetime.now(datetime.timezone.utc).isoformat()
                meta = {"ai": True, "tool": "stable-diffusion.cpp (local)", "model": MODEL_NAME, "prompt": f["prompt"],
                        "style": style, "seed": seed, "steps": 8, "size": list(img.size), "frame": f["id"], "created": now}
                (out_dir / f"{f['id']}-s{seed}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
                log.writerow([now, issue_id, rel, MODEL_NAME, f"{W}x{H}", f"{img.width}x{img.height}", f["prompt"]])
                logf.flush()
                print(f"{f['id']}  seed {seed}  {img.width}x{img.height}  {time.time() - t:.0f}s  -> {rel}", flush=True)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("issue")
    ap.add_argument("--frames", default="", help="comma-separated frame ids")
    ap.add_argument("--all", action="store_true", help="every briefed image frame whose picture is empty/placeholder/interim")
    ap.add_argument("--variants", type=int, default=2)
    ap.add_argument("--seed", type=int, default=None, help="first seed (variants use seed, seed+1, …)")
    ap.add_argument("--upscale", type=float, default=1.5)
    ap.add_argument("--place", nargs="*", default=None, help="frame=assets/gen/file.jpg … (no generation)")
    a = ap.parse_args()
    if a.place is not None:
        return place(a.issue, dict(x.split("=", 1) for x in a.place))
    path, issue = load_issue(a.issue)
    if a.all:
        ids = [f["id"] for _, f in frames_of(issue) if f.get("prompt") and is_interim(path.parent, f.get("src"))]
    else:
        ids = [x.strip() for x in a.frames.split(",") if x.strip()]
    if not ids:
        sys.exit("No frames selected (use --frames or --all)")
    generate(a.issue, set(ids), a.variants, a.seed, a.upscale)


if __name__ == "__main__":
    main()
