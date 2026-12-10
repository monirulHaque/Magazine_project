"""Finish a PDF written by Chrome: make Bangla text copy cleanly and make the file smaller.

    python scripts/pdf_finish.py in.pdf [out.pdf] [--dpi 200] [--quality 82] [--keep-images]

1. Copyable text. Chrome (Skia) tags every multi-glyph Bangla cluster (conjuncts, vowel signs,
   reph, ya-phala...) with its own /ActualText span. Chrome's own PDF viewer (pdfium) then puts a
   space between clusters ("কা র্তি কে র") and MuPDF doubles the া ("কুয়াাশা"). We rewrite each
   text run so that every *word* is one /ActualText span holding the exact Unicode of the word.
2. Size. Chrome stores every masked/blended picture (faded art, paper texture) as lossless
   PNG at ~290 dpi. Pictures are re-encoded as JPEG and downsampled to --dpi (transparency masks
   are kept, so fades still work).

Needs PyMuPDF (pip install pymupdf).
"""
import re
import sys
from pathlib import Path

import fitz  # PyMuPDF

HEX_TJ = re.compile(r"^(.*?)<([0-9A-Fa-f]*)>\s*Tj\s*$")
SPAN_BDC = re.compile(r"^/Span\s*<<\s*/ActualText\s*<([0-9A-Fa-f]*)>\s*>>\s*BDC\s*$")
TF = re.compile(r"/(\S+)\s+[-\d.]+\s+Tf")
SPACES = set("      ")


# ---------------------------------------------------------------- ToUnicode maps
def parse_tounicode(data: bytes) -> dict:
    """gid (int) -> unicode string, from a ToUnicode CMap."""
    text = data.decode("latin-1")
    m = {}

    def u16(h):
        b = bytes.fromhex(h)
        return b.decode("utf-16-be", errors="replace")

    for block in re.findall(r"beginbfchar(.*?)endbfchar", text, re.S):
        for src, dst in re.findall(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>", block):
            m[int(src, 16)] = u16(dst)
    for block in re.findall(r"beginbfrange(.*?)endbfrange", text, re.S):
        for a, b, rest in re.findall(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(\[.*?\]|<[0-9A-Fa-f]*>)", block, re.S):
            a, b = int(a, 16), int(b, 16)
            if rest.startswith("["):
                for i, h in enumerate(re.findall(r"<([0-9A-Fa-f]*)>", rest)):
                    m[a + i] = u16(h)
            else:
                base = bytes.fromhex(rest[1:-1])
                for i in range(b - a + 1):
                    v = int.from_bytes(base, "big") + i
                    m[a + i] = v.to_bytes(len(base), "big").decode("utf-16-be", errors="replace")
    return m


def font_maps(doc, owner_xref) -> dict:
    """Fonts of a page or Form XObject: resource name -> (gid->unicode map, bytes per code)."""
    out = {}
    kind, val = doc.xref_get_key(owner_xref, "Resources/Font")
    if kind == "xref":
        val = doc.xref_object(int(val.split()[0]))
    elif kind != "dict":
        return out
    for name, ref in re.findall(r"/([^\s/<>\[\]()]+)\s*(\d+)\s+0\s+R", val or ""):
        fx = int(ref)
        sub = doc.xref_get_key(fx, "Subtype")[1]
        tu = doc.xref_get_key(fx, "ToUnicode")
        cmap = parse_tounicode(doc.xref_stream(int(tu[1].split()[0]))) if tu[0] == "xref" else {}
        out[name] = (cmap, 2 if sub == "/Type0" else 1)
    return out


# ---------------------------------------------------------------- text rewrite
def to_hex_utf16(s: str) -> str:
    return "FEFF" + s.encode("utf-16-be").hex().upper()


def fix_text_block(lines, fonts):
    """lines: the lines strictly between BT and ET. Returns rewritten lines, or None to keep.

    Every glyph-showing line becomes a "glyph unit" with its own ToUnicode text (`uni`) and, if it
    sat inside one of Chrome's cluster spans, the span id. Units are grouped into words (split at
    space glyphs). For each word that had any cluster span, one span with the word's true text is
    written, but glyphs at the start/end of the word whose own ToUnicode text already matches the
    word's text are left outside it: MuPDF would otherwise print those glyphs twice.
    """
    font = None
    span_text = {}  # span id -> actual text
    span_id = None
    next_id = 0
    units = []  # dict(lines=[...], uni=str, span=id|None, space=bool)
    pending = []
    had_span = False
    for ln in lines:
        s = ln.strip()
        mf = TF.search(s)
        if mf:
            font = mf.group(1)
        ms = SPAN_BDC.match(s)
        if ms:
            had_span = True
            span_id = next_id
            next_id += 1
            span_text[span_id] = bytes.fromhex(ms.group(1)).decode("utf-16-be", errors="replace").lstrip("﻿")
            continue
        if s == "EMC" and span_id is not None:
            span_id = None
            continue
        mt = HEX_TJ.match(s)
        if mt and font not in fonts:
            return None  # can't decode this font: leave the block exactly as Chrome wrote it
        if mt:
            cmap, nb = fonts[font]
            h = mt.group(2)
            codes = [int(h[i:i + 2 * nb], 16) for i in range(0, len(h), 2 * nb)]
            uni = "".join(cmap.get(c, "") for c in codes)
            units.append(dict(lines=pending + [ln], uni=uni, span=span_id,
                              space=span_id is None and bool(uni) and all(ch in SPACES for ch in uni)))
            pending = []
            continue
        pending.append(ln)
    if span_id is not None or not had_span:
        return None  # unbalanced or nothing to do

    out = []
    word = []

    def word_text(us):
        t, seen = "", set()
        for u in us:
            if u["span"] is None:
                t += u["uni"]
            elif u["span"] not in seen:
                seen.add(u["span"])
                t += span_text[u["span"]]
        return t

    def flush():
        if not word:
            return
        if all(u["span"] is None for u in word):
            for u in word:
                out.extend(u["lines"])
            word.clear()
            return
        # One span per word with the word's true text: Chrome's viewer (pdfium) breaks words
        # at every span boundary, so the whole word must be a single span.
        text = word_text(word)
        first = word[0]["lines"]
        out.extend(first[:-1])  # state lines (Tf/Tm/colour) before the span
        out.append(f"/Span<</ActualText <{to_hex_utf16(text)}> >> BDC")
        out.append(first[-1])
        for u in word[1:]:
            out.extend(u["lines"])
        out.append("EMC")
        word.clear()

    for u in units:
        if u["space"]:
            flush()
            out.extend(u["lines"])
        else:
            word.append(u)
    flush()
    out.extend(pending)
    return out


def fix_stream(data: bytes, fonts) -> bytes:
    lines = data.decode("latin-1").split("\n")
    out = []
    i = 0
    changed = False
    while i < len(lines):
        if lines[i].strip() == "BT":
            j = i + 1
            while j < len(lines) and lines[j].strip() != "ET":
                j += 1
            block = lines[i + 1:j]
            new = fix_text_block(block, fonts) if j < len(lines) else None
            out.append(lines[i])
            if new is None:
                out.extend(block)
            else:
                out.extend(new)
                changed = True
            if j < len(lines):
                out.append(lines[j])
            i = j + 1
        else:
            out.append(lines[i])
            i += 1
    return ("\n".join(out)).encode("latin-1") if changed else data


def fix_text(doc):
    """Rewrite every page content stream and every Form XObject (Chrome wraps blended or
    masked content, often a whole page, in Form XObjects with their own fonts)."""
    n = 0
    targets = []
    for page in doc:
        targets += [(page.xref, x) for x in page.get_contents()]
    for x in range(1, doc.xref_length()):
        try:
            if doc.xref_get_key(x, "Subtype")[1] == "/Form" and doc.xref_is_stream(x):
                targets.append((x, x))
        except Exception:
            pass
    for owner, x in targets:
        fonts = font_maps(doc, owner)
        if not fonts:
            continue
        data = doc.xref_stream(x)
        new = fix_stream(data, fonts)
        if new is not data:
            doc.update_stream(x, new)
            n += 1
    return n


# ---------------------------------------------------------------- reading direction
def add_width_marker(doc):
    """Chrome's viewer (pdfium) guesses each page's line direction from how much of the text area
    is covered horizontally vs vertically. A narrow text column beside tall art (with the edge
    tab and folio far away) makes it guess *vertical*, and then every word is copied as its own
    line. An invisible (render mode 3) marker across the full page width, whose /ActualText is a
    single space, keeps the guess horizontal without adding visible or copied text."""
    for page in doc:
        r = page.rect
        page.wrap_contents()
        name = page.insert_font(fontname="helv")  # base-14 Helvetica, nothing embedded
        x0, x1, y = r.x0 + 1, r.x1 - 1, r.height / 2
        fs, w = 6, 0.333 * 6  # "-" is 333/1000 em wide in Helvetica
        tc = (x1 - x0) - 2 * w
        data = (f"q BT 3 Tr /helv {fs} Tf {tc:.2f} Tc 1 0 0 1 {x0:.2f} {y:.2f} Tm "
                f"/Span<</ActualText <FEFF0020> >> BDC (--) Tj EMC ET Q").encode()
        xref = doc.get_new_xref()
        doc.update_object(xref, "<<>>")
        doc.update_stream(xref, data)
        conts = page.get_contents() + [xref]
        doc.xref_set_key(page.xref, "Contents", "[" + " ".join(f"{c} 0 R" for c in conts) + "]")


# ---------------------------------------------------------------- images
def shrink_images(doc, dpi, quality):
    """Re-encode pictures as JPEG at about `dpi` (transparency masks stay lossless, downsampled
    alike). Done by hand: PyMuPDF's rewrite_images() breaks images that Chrome places inside
    patterns (the paper texture, CSS backgrounds)."""
    import zlib

    # how many pixels per inch each image gets where it is drawn directly on a page
    ppi = {}
    for page in doc:
        for info in page.get_image_info(xrefs=True):
            x = info.get("xref") or 0
            w_pt = info["bbox"][2] - info["bbox"][0]
            if x and w_pt > 1:
                ppi[x] = max(ppi.get(x, 0), info["width"] / (w_pt / 72))
    page_w_pt = max(p.rect.width for p in doc) if len(doc) else 600
    smasks = set()
    for x in range(1, doc.xref_length()):
        if doc.xref_get_key(x, "Subtype")[1] == "/Image":
            sm = doc.xref_get_key(x, "SMask")
            if sm[0] == "xref":
                smasks.add(int(sm[1].split()[0]))
    saved = 0
    for x in range(1, doc.xref_length()):
        if x in smasks or doc.xref_get_key(x, "Subtype")[1] != "/Image":
            continue
        if doc.xref_get_key(x, "ImageMask")[1] == "true":
            continue
        cs = doc.xref_get_key(x, "ColorSpace")[1]
        if cs not in ("/DeviceRGB", "/DeviceGray"):
            continue
        w = int(doc.xref_get_key(x, "Width")[1]); h = int(doc.xref_get_key(x, "Height")[1])
        # unknown placement (inside a pattern/form): assume at most full page width
        cur = ppi.get(x) or w / (page_w_pt / 72)
        scale = min(1.0, dpi / cur) if cur > dpi * 1.1 else 1.0
        flt = doc.xref_get_key(x, "Filter")[1]
        if scale == 1.0 and flt == "/DCTDecode":
            continue  # already a JPEG at a sensible size
        old = len(doc.xref_stream_raw(x))
        pix = fitz.Pixmap(doc, x)
        if pix.alpha:
            pix = fitz.Pixmap(pix, 0)
        if pix.n not in (1, 3):
            pix = fitz.Pixmap(fitz.csRGB, pix)
        nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
        if (nw, nh) != (pix.width, pix.height):
            pix = fitz.Pixmap(pix, nw, nh, None)
        data = pix.tobytes("jpeg", jpg_quality=quality)
        if len(data) >= old and scale == 1.0:
            continue
        doc.update_stream(x, data, compress=False)
        doc.xref_set_key(x, "Filter", "/DCTDecode")
        doc.xref_set_key(x, "DecodeParms", "null")
        doc.xref_set_key(x, "Width", str(pix.width)); doc.xref_set_key(x, "Height", str(pix.height))
        doc.xref_set_key(x, "BitsPerComponent", "8")
        doc.xref_set_key(x, "ColorSpace", "/DeviceGray" if pix.n == 1 else "/DeviceRGB")
        saved += old - len(data)
        sm = doc.xref_get_key(x, "SMask")
        if sm[0] == "xref" and scale < 1.0:
            sx = int(sm[1].split()[0])
            m = fitz.Pixmap(doc, sx)
            if m.alpha:
                m = fitz.Pixmap(m, 0)
            m = fitz.Pixmap(m, pix.width, pix.height, None)
            raw = zlib.compress(m.samples, 9)
            old_m = len(doc.xref_stream_raw(sx))
            doc.update_stream(sx, raw, compress=False)
            doc.xref_set_key(sx, "Filter", "/FlateDecode"); doc.xref_set_key(sx, "DecodeParms", "null")
            doc.xref_set_key(sx, "Width", str(m.width)); doc.xref_set_key(sx, "Height", str(m.height))
            doc.xref_set_key(sx, "BitsPerComponent", "8"); doc.xref_set_key(sx, "ColorSpace", "/DeviceGray")
            saved += old_m - len(raw)
    return saved


def main(argv):
    args, opts, i = [], {}, 0
    while i < len(argv):
        a = argv[i]
        if a in ("--dpi", "--quality") and i + 1 < len(argv):
            opts[a] = argv[i + 1]
            i += 2
            continue
        if not a.startswith("--"):
            args.append(a)
        i += 1
    if not args:
        print(__doc__)
        return 1
    src = Path(args[0])
    dst = Path(args[1]) if len(args) > 1 else src
    dpi = int(opts.get("--dpi", 200))
    quality = int(opts.get("--quality", 82))
    before = src.stat().st_size
    doc = fitz.open(src)
    n = fix_text(doc)
    add_width_marker(doc)
    if "--keep-images" not in argv:
        shrink_images(doc, dpi, quality)
    tmp = dst.with_suffix(".tmp.pdf")
    doc.save(tmp, garbage=3, deflate=True, deflate_images=True, deflate_fonts=True, clean=False)
    doc.close()
    tmp.replace(dst)
    after = dst.stat().st_size
    print(f"pdf_finish: text fixed on {n} content streams; {before/1e6:.1f} MB -> {after/1e6:.1f} MB  ({dst})")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
