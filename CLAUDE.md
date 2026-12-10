# ছায়াপথ — magazine workspace (guide for Claude Code)

This folder is a Bangla dark-horror/mystery monthly magazine **and** the local layout studio used to build it.
The full editorial plan is in `Magazine_Master_Plan.md`. The owner writes text with Claude and makes images with
Nano Banana (Gemini image models). Translations and audio are out of scope for now.

## How the pieces fit

```
magazine/                    ← THE MAGAZINE (data; edit these)
  magazine.json              trim size, margins, columns, fonts, image models
  theme.css                  the magazine's look: frame/page classes (title, stamp, byline, dark, case-box…)
  fonts.css                  Bangla fonts (local, from node_modules/@fontsource)
  style-prompt.txt           house style appended to Nano Banana prompts
  templates/*.json           page templates (+ _sections.json = section presets)
  issues/<issue-id>/
    issue.json               layout: sections → pages → frames
    stories/<story-id>.md    flowing text (Markdown, Bangla)
    assets/                  images (gen/ = Nano Banana, uploads/, placeholders/) + sidecar .json metadata
  ai-log.csv                 log of every generated image (AI credit record)
studio/                      ← THE APP (node server + vanilla JS front end; no build step)
scripts/                     ← CLI tools (below)
exports/                     ← PDFs and page snapshots (git-ignored)
.env                         ← GEMINI_API_KEY (secret: never print, commit or copy it)
```

The studio (`npm run studio`, http://localhost:4321) watches `magazine/` and **live-reloads** any change you make
to these files, so editing JSON/Markdown/CSS here updates the open app within a second. The user can undo your
layout change in the app with Ctrl+Z.

## Commands

| Command | What it does |
|---|---|
| `npm run studio` | Start the layout app and open the browser |
| http://localhost:4321/flip.html?issue=<issue>#p=12 | **Flipbook preview** (paper-fold page turns: drag a page or its corner, hover a corner to peel it; synthesised page-turn sound; zoom, thumbnails, page box, search, full screen; live-reloads). In the studio: **📖 Preview** button |
| `npm run check -- <issue>` | Lay out the issue in headless Chrome; report overflowing stories, missing images, frames outside bleed. Exit code 2 if something is wrong |
| `npm run snap -- <issue> --pages 4-7` | Render pages to PNG in `exports/snaps/` — **Read these images to see your layout** |
| `npm run pdf -- <issue> --mode digital\|print\|marks [--out f.pdf] [--dpi 200] [--raw]` | Export PDF (digital = trim size; print = +3 mm bleed; marks = bleed + crop marks). Then runs `scripts/pdf_finish.py` (PyMuPDF): one /ActualText per word so Bangla copies cleanly in Chrome/Edge, an invisible full-width marker so Chrome's viewer reads narrow-column pages as horizontal lines, and pictures re-encoded as JPEG at `--dpi` (200 digital / 300 print). `--raw` skips it |
| `npm run gen -- <issue> --prompt "…" --aspect 3:4 --size 2K [--frame f-id] [--ref assets/x.png]` | Generate an image with Nano Banana; `--frame` puts it into that image frame |
| `python scripts/local_gen.py <issue> --frames f-a,f-b --variants 3` (or `--all`; `--place f-a=assets/gen/x.jpg`) | **Local GPU art** (stable-diffusion.cpp + Z-Image Turbo) from each frame's `prompt` + `style-prompt.txt`; writes `assets/gen/<frame>-s<seed>.jpg` + sidecar; review variants, then `--place` the best |
| `npm run gen-briefs -- <issue> [--dry] [--all]` | Generate Nano Banana art for every image frame that has an art brief (`prompt`) and whose picture is empty/placeholder/interim; places it in the frame |
| `npm run extract-story -- file.pdf 26-29 out.md [--headings 10.5,13.5]` | Pull the running story text out of a laid-out Bangla PDF (fixes doubled vowel signs, column/band order, paragraphs) |
| `npm run panel-art -- file.pdf 26 out.png [--trim-top 0.13] [--trim-bottom 0.2] [--min-size 120]` | Render a PDF page's comic panel as a PNG (caption text removed) |
| `npm run darkroom -- in.png out.png` | Monochrome grain/scratch pass (Python) |
| `npm run lint -- "magazine/issues/**/*.md"` | Bangla house-style checker (Python) |
| `python scripts/placeholder_art.py out.png --size 1536x2048` | Moody placeholder image |

On Windows, `npm run` splits arguments at commas; the scripts re-join `--pages 1,4-5,7`, so that form is fine.

**Workflow for layout requests:** edit `issue.json` / stories / `theme.css` → `npm run check -- <issue>` →
`npm run snap -- <issue> --pages <the pages you touched>` → Read the PNGs → fix → repeat. Don't claim a layout
works until you have looked at the snapshot.

## issue.json schema

```jsonc
{
  "id": "issue-00", "title": "সংখ্যা ০ · নমুনা", "number": 0, "date": "ফাল্গুন ১৪৩৩",
  "folio": { "offset": 0 },              // page-number offset (0 → cover is page 1)
  "sections": [{
    "id": "s-kheya",                     // unique
    "title": "শেষ খেয়ার যাত্রী", "label": "গল্প · লোকজ হরর", "author": "…", "artist": "…", "hook": "…",
    "kind": "cover|front|fiction|nonfiction|comic|community|back|other",
    "story": "shesh-kheyar-jatri",       // default story for new story frames in this section
    "toc": false,                        // omit/true = listed in the auto contents
    "runningTitle": "…", "className": "…",
    "pages": [{
      "id": "p-kheya-open", "template": "opener-text",   // template = informational
      "className": "dark", "bg": "#0B0B0C", "bgImage": "assets/…", "folio": false,
      "frames": [ /* see below; array order = stacking order (last is on top) */ ]
    }]
  }]
}
```

Page order = sections in order, pages in order. Page 1 (index 0) is a **right-hand** page; even page numbers are
left-hand. Spreads are (2,3), (4,5)…

### Frames (all units are millimetres from the top-left of the TRIM; trim = 180 × 250 mm)

Common: `id` (unique, e.g. `f-xxxx`), `type`, `x`, `y`, `w`, `h`, optional `rotate`, `locked`, `name`,
`className` (space-separated theme classes), `css` (extra inline CSS), and
`style: { fill, color, stroke, strokeWidth (pt), radius (mm), opacity, blend, padding (mm), fontSize (pt), lineHeight, align, vAlign, font }`.

| type | fields |
|---|---|
| `text` + `story` | Flowing story text from `stories/<story>.md`. **All frames with the same `story` are threaded in page order** (then array order); text continues from one to the next. `columns`, `gutter` (mm) |
| `text` + `text` | Inline Markdown in the box. Placeholders: `{{section.title}}`, `{{section.label}}`, `{{section.author}}`, `{{section.artist}}`, `{{section.hook}}`, `{{issue.title}}`, `{{issue.date}}`, `{{magazine.name}}`, `{{magazine.tagline}}`, `{{page.number}}` |
| `image` | `prompt` = art brief for Nano Banana (used by the Images tab and `gen-briefs`), `src` (relative to the issue folder, e.g. `assets/gen/x.png`), `fit` cover/contain/fill, `posX`/`posY` (focus %), `scale` (≥1 zoom), `filter: {grayscale 0-1, contrast, brightness}`, `caption` (markdown), `alt` |
| `shape` | A block (fill/stroke/css gradient), optional `text` |
| `toc` | Auto contents list built from sections (`toc !== false`) |

Geometry helpers (default `magazine.json`): margins top 18, bottom 20, inside 18, outside 14.
- Right-hand page margin box: x 18 → 166 (w 148), y 18 → 230 (h 212).
- Left-hand page margin box: x 14 → 162 (w 148).
- Full bleed: x −3, y −3, w 186, h 256. Six columns, 4 mm gutter.
- Template coordinates are for right-hand pages and are mirrored for left pages (`x' = 180 − x − w`).

### Stories (stories/<id>.md)

Markdown with optional front matter (`dropcap: true`). Blank line = new paragraph. `## ` heading, `> ` quote,
`---` scene break, `![caption](assets/x.png)` figure, raw HTML allowed:
`<div class="pullquote">…</div>` (kept whole), `<!-- next-frame -->`, `<!-- next-column -->`.
Long stories: add pages with a 2-column body frame using the same `story` until `npm run check` says it fits.

### House style (theme.css) — modelled on Anyadin-style Bangla periodicals

- Pages are **aged paper** (texture in `.page-bg`); `dark` pages (cover, classics divider, back cover) stay black.
- **Story opener** (template `opener-fade`): art across the top with `className: "inked fade-b"` so it dissolves into the
  paper; `art-credit` ("অলংকরণ **{{section.artist}}**") at the art's bottom corner; `label-tab` (red tab, `**bold**` part
  becomes a dark badge, e.g. `ধারাবাহিক **পর্ব ৬**`); `headline` (heavy red, outlined; `small`/`big` variants);
  `author-line` (`small` for long credits); body text **3 columns**, justified, gutter 4.5 mm.
- Body pages: `body-3col`; `body-3col-art` = text on top + art rising from the bottom (`fade-t`). Tall art at the outer
  edge: `fade-l`/`fade-r` (mirror them on left pages). `fade-all` = soft vignette. `photo` = white-bordered photo.
- Automatic on every fiction/non-fiction page: **edge tab** with the section label on the outer edge (`magazine.json`
  `edgeLabel`; a page/section can set `edgeLabel` text or `false`), and folio = page number + magazine name (`folio.label: "magazine"`).
- Other classes: `standfirst`, `credits-box` (editorial masthead column, `#### role` + name), `case-box`, `dossier-tag`,
  `caption`, `stamp`, `masthead`, `tagline`, `issue-line`, `coverline` (`##` = main cover story, `###` = others),
  `age-badge`, `editorial`, `teaser`, `big-number`, `dark-box`, `grain`, `light`, `center`; older `title`/`byline`/`hook` still work.
- Palette vars: `--ink --soot --charcoal --ash --fog --bone --paper --oxblood --blood --lantern` (reds are deliberately muted).
  Body text **Noto Serif Bengali Text** (`magazine/fonts/noto-serif-bengali-text-400/700.woff2`, SIL OFL): Noto Serif Bengali
  pinned at 88 % width with fontTools, static 400/700 (variable fonts become uncopyable Type3 in Chrome PDFs). Body
  9.3 pt / 1.46, justified, word-spacing −.03em. Headlines and heavy text: "Noto Serif Bengali Heavy" (`noto-serif-bengali-heavy-600…900.woff2`, full width); small labels,
  captions, folio text: Hind Siliguri. Display Galada (masthead, folio). Paper texture = `magazine/paper.jpg`.
  Add new classes to `theme.css` rather than long inline `css`.
- **PDF-safe CSS (copyable text):** no `text-shadow`, `-webkit-text-stroke`, `mix-blend-mode`, or `transform` on text, and no
  synthesized bold (`font-synthesis: none`): Chrome turns them into duplicated text, outlines, or transparency groups that
  Chrome's PDF viewer can't copy from. Art that should sink into the paper uses `filter: url(#ink)` (`.inked`), not multiply.

## Rules

- Keep `issue.json` valid JSON with unique ids; never remove frames or sections the user didn't ask to remove.
- Ids: frames `f-…`, pages `p-…`, sections `s-…`; story ids are file names (a-z, 0-9, -).
- Bangla text: Unicode only, Bangla Academy spelling, Bangla numerals in body text. Never let an image model render Bangla text: titles are always typeset.
- Images: **the local model**: `scripts/local_gen.py` drives the owner's stable-diffusion.cpp (`E:\llm\sd\sd-cli.exe`) with Z-Image Turbo (`E:\llm\models\image`) on the RTX 3050. No Canva. Nano Banana only if its key ever gets billing. Dark, uncanny, gritty, painterly near-monochrome (`style-prompt.txt`).
  **The environment is the subject; people appear only as shadows** (cast shadows on walls/floors, or small distant black silhouettes). **Never show human faces.** Write every art brief (`prompt`, natural language) this way.  Prompts in English work best. Keep the sidecar `.json` (it is the AI-credit record). In non-fiction, AI images must be captioned as reconstructions (পুনর্নির্মিত চিত্র).
- Image generation costs money: don't generate images unless the user asks. Give every new image frame a `prompt` (art brief) so `gen-briefs` can fill it later.
- Asset sidecars with `"interim": true` or `"placeholder": true` mark stand-in art that `gen-briefs` will replace.
- `assets/rohossholok/` holds panels taken from the owner's own রহস্যলোক PDF (Dec 2026), darkroomed as interim art.
- Never read aloud, log or commit `.env`.
- The studio code is vanilla ES modules (`studio/public/js`): `render.js` (page renderer shared with PDF and the flipbook),
  `flow.js` (text threading), `canvas.js` (editor interactions), `print.js` (PDF/snapshot view), `flip.js` + `flip.html` + `css/flip.css` (flipbook preview),
  `studio/server.mjs` (API + file watcher), `studio/lib/gemini.mjs` (Nano Banana).

## Git

The folder is a git repository (branch `main`). Before a large layout change, check `git status`; if there are
uncommitted changes, mention them so the user can commit first. Only commit when the user asks. Never stage `.env`.
Use `git diff` to show the user what you changed in `issue.json` / stories / `theme.css`.
