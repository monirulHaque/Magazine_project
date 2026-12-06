#!/usr/bin/env python3
"""pdf_story_extract.py - pull the running story text out of a laid-out Bangla magazine PDF.

Keeps only body-text spans (by font size), ignores headers, captions, pull quotes and side boxes,
orders the two columns, rebuilds paragraphs across columns/pages and repairs doubled vowel signs
(a common artefact of PDF text extraction for Bangla).

Usage:
  python scripts/pdf_story_extract.py magazine.pdf 26-29 out.md [--size 14.2] [--debug]
Needs PyMuPDF (pip install pymupdf).
"""
import argparse
import re
import sys

import fitz  # PyMuPDF

DOUBLED = re.compile(r"([ঁ-ঃ়া-ৌৗ])\1+")
TERMINAL = tuple("।!?”’\"'…:")


def clean(t):
    t = DOUBLED.sub(r"\1", t)
    t = t.replace(" ", " ")
    return re.sub(r"[ \t]+", " ", t)


def join(a, b):
    if not a:
        return b
    if a.endswith("—") or b.startswith("—") or a.endswith("-"):
        return a + b
    return a + " " + b


def page_lines(page, size, tol, debug, heading_sizes=()):
    """Body-text lines on a page as (column, y, text). Heading lines are returned as '## …'."""
    mid = page.rect.width / 2
    out = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            spans = [s for s in l["spans"] if s["text"].strip()]
            heading = [s for s in spans if any(abs(s["size"] - hs) <= 0.2 for hs in heading_sizes) and "Baloo" in s["font"]]
            if heading and len(heading) == len(spans):
                x0, y0 = l["bbox"][0], l["bbox"][1]
                out.append((0 if x0 < mid - 10 else 1, y0, "## " + clean("".join(s["text"] for s in heading)).strip()))
                continue
            body = [s for s in spans if abs(s["size"] - size) <= tol]
            if debug:
                for s in spans:
                    if abs(s["size"] - size) > tol:
                        print(f"  skip p{page.number + 1} {s['font']} {s['size']:.1f}: {s['text'][:50]}", file=sys.stderr)
            if not body:
                continue
            parts = []
            for s in body:
                txt = s["text"]
                red = (s["color"] >> 16) > 150 and (s["color"] & 0xFF) < 100
                bold = "Bold" in s["font"] or "ExtraBo" in s["font"] or "Baloo" in s["font"]
                parts.append(f"**{txt.strip()}** " if (red or bold) and txt.strip() else txt)
            x0, y0 = l["bbox"][0], l["bbox"][1]
            out.append((0 if x0 < mid - 10 else 1, y0, clean("".join(parts)).strip()))
    return order_bands(out)


def order_bands(lines, gap=38):
    """Reading order for pages built from stacked two-column bands.

    A new band starts where BOTH columns resume at (almost) the same height after a gap,
    e.g. a full-width image or box that splits the page. Order = band, column, y.
    """
    left = sorted(y for c, y, _ in lines if c == 0)
    right = sorted(y for c, y, _ in lines if c == 1)
    starts = []
    for y in left:
        prev_l = max((v for v in left if v < y - 1), default=None)
        if prev_l is None or y - prev_l <= gap:
            continue
        match = [v for v in right if abs(v - y) < 6]
        if not match:
            continue
        prev_r = max((v for v in right if v < match[0] - 1), default=None)
        if prev_r is not None and match[0] - prev_r > gap:
            starts.append(min(y, match[0]) - 3)
    band = lambda y: sum(1 for s in starts if y >= s)
    return sorted(lines, key=lambda r: (band(r[1]), r[0], r[1]))


def extract(pdf, first, last, size, tol=0.6, gap=26.5, debug=False, heading_sizes=()):
    doc = fitz.open(pdf)
    paras, cur, prev_y, prev_col = [], "", None, None
    for pno in range(first - 1, last):
        for col, y, text in page_lines(doc[pno], size, tol, debug, heading_sizes):
            if text.startswith("## "):
                if cur:
                    paras.append(cur.strip())
                    cur = ""
                if paras and paras[-1].startswith("## ") and prev_col == col and y - prev_y < 30:
                    a, b = paras[-1][3:], text[3:]  # chapter label + chapter title
                    if re.match(r"(অধ্যায়|পর্ব|Chapter)", b):
                        a, b = b, a
                    paras[-1] = f"## {a} · {b}"
                else:
                    paras.append(text)
                prev_y, prev_col = y, col
                continue
            new_para = False
            if prev_y is None:
                new_para = False
            elif col == prev_col and y - prev_y > gap:
                new_para = True
            elif col != prev_col or y < prev_y:
                # moved to the next column/page: continue unless the last line ended a sentence
                new_para = cur.rstrip().endswith(TERMINAL)
            if new_para and cur:
                paras.append(cur.strip())
                cur = ""
            cur = join(cur, text)
            prev_y, prev_col = y, col
        prev_y = -1  # force a "new column" decision at the next page
    if cur:
        paras.append(cur.strip())
    # merge "**a** **b**" runs and tidy emphasis spacing
    out = []
    for p in paras:
        p = re.sub(r"\*\*\s*\*\*", " ", p)
        p = re.sub(r"\*\*(\S[^*]*?)\s+\*\*", r"**\1**", p)
        out.append(re.sub(r"\s{2,}", " ", p))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("pages", help="e.g. 26-29")
    ap.add_argument("out")
    ap.add_argument("--size", type=float, default=14.2, help="body text font size in the PDF")
    ap.add_argument("--headings", default="", help="font sizes of chapter-heading lines, e.g. 10.5,13.5")
    ap.add_argument("--debug", action="store_true")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    first, _, last = a.pages.partition("-")
    hs = tuple(float(x) for x in a.headings.split(",") if x.strip())
    paras = extract(a.pdf, int(first), int(last or first), a.size, debug=a.debug, heading_sizes=hs)
    with open(a.out, "w", encoding="utf-8", newline="\n") as f:  # LF, also on Windows
        f.write("\n\n".join(paras) + "\n")
    print(f"{len(paras)} paragraphs, {sum(len(p.split()) for p in paras)} words -> {a.out}")


if __name__ == "__main__":
    main()
