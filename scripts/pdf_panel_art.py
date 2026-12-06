#!/usr/bin/env python3
"""pdf_panel_art.py - render the largest illustration panel on a PDF page as a PNG.

Finds the biggest framed drawing on the page (comic panel), removes caption/sound-effect text
inside it (except words you keep), optionally trims the top strip where caption labels sit,
and renders it at print resolution.

Usage:
  python scripts/pdf_panel_art.py magazine.pdf 26 out.png [--dpi 300] [--trim-top 0.12] [--trim-bottom 0.2] [--keep RACHE] [--min-size 120]
Needs PyMuPDF (pip install pymupdf).
"""
import argparse

import fitz


def find_panel(page, min_w=200, min_h=120):
    best = None
    for d in page.get_drawings():
        r = d["rect"]
        if r.width < min_w or r.height < min_h or r.width > page.rect.width * 0.98:
            continue
        if best is None or r.width * r.height > best.width * best.height:
            best = r
    if best is None:
        raise SystemExit(f"No panel found on page {page.number + 1}")
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("page", type=int)
    ap.add_argument("out")
    ap.add_argument("--dpi", type=int, default=300)
    ap.add_argument("--trim-top", type=float, default=0.0, help="fraction of the panel height to drop at the top")
    ap.add_argument("--trim-bottom", type=float, default=0.0, help="fraction of the panel height to drop at the bottom")
    ap.add_argument("--inset", type=float, default=3.0, help="points to trim inside the panel border")
    ap.add_argument("--keep", default="", help="comma-separated words to keep (e.g. RACHE)")
    ap.add_argument("--min-size", type=float, default=200, help="smallest panel width (points) to accept")
    a = ap.parse_args()

    doc = fitz.open(a.pdf)
    page = doc[a.page - 1]
    panel = find_panel(page, min_w=a.min_size, min_h=a.min_size * 0.5)
    keep = {w.strip() for w in a.keep.split(",") if w.strip()}
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                r = fitz.Rect(s["bbox"])
                if r.intersects(panel) and s["text"].strip() and s["text"].strip() not in keep:
                    page.add_redact_annot(r)
    page.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_NONE)

    clip = fitz.Rect(panel.x0 + a.inset, panel.y0 + a.inset + panel.height * a.trim_top, panel.x1 - a.inset, panel.y1 - a.inset - panel.height * a.trim_bottom)
    page.get_pixmap(clip=clip, dpi=a.dpi).save(a.out)
    print(f"page {a.page}: panel {tuple(round(v) for v in panel)} -> {a.out}")


if __name__ == "__main__":
    main()
