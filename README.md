# অন্ধকারনামা Studio

A local web app for laying out the magazine: write, arrange pages, place and generate images, view it as a real
180 × 250 mm magazine, and export print-ready PDFs. Claude Code can edit the same files and the app updates live.

## Start

Double-click **`Start Studio.bat`**, or run:

```powershell
npm run studio
```

It opens http://localhost:4321. Requirements: Node.js 20+, Chrome or Edge (for PDF export), Python with
Pillow + NumPy (only for the Darkroom button).

## Using the studio

| Area | What you do there |
|---|---|
| **Left: Sections & pages** | `+ Section` adds a story, case file, flash fiction, comic… with its pages and a new story file. `+ Page` adds a page from a template after the current page. Hover a row for ↑ ↓ ⧉ ✕ |
| **Toolbar** | `+ Text`, `+ Story` (flowing text), `+ Image`, `+ Shape`, `+ Contents` add frames to the current page. Spreads/Single view, zoom, Guides/Bleed/Paper toggles, 📖 Read (flip through like a magazine), Export PDF |
| **Canvas** | Click to select; drag to move (snaps to margins, columns and other frames; hold Alt for free move); handles resize (Shift keeps proportions). Drag a frame onto another page to move it there. Double-click a story frame to edit its text |
| **Properties tab** | Exact position/size, columns, text, fonts, colours, image focus/zoom/filters, CSS class. With nothing selected: page, section and issue settings, "Save as template" |
| **Story tab** | Write the story (Markdown). Text flows through all frames of that story; a red **+** marks overflow, and "Add pages to fit" adds continuation pages |
| **Images tab** | Nano Banana generator (house style, aspect auto-matched to the selected frame, edit an existing image by using it as reference), asset library (drag onto pages), upload, Darkroom/Line-art passes |

Shortcuts: Ctrl+Z / Ctrl+Y undo/redo · Delete · Ctrl+D duplicate · Ctrl+C / Ctrl+V · arrows nudge 1 mm (Shift 5, Alt 0.1) ·
Ctrl + wheel zoom · Ctrl+0 fit · Esc deselect. Everything autosaves to `magazine/issues/<issue>/`.

## Working with Claude Code

Open Claude Code in this folder and ask for layout work in plain words, e.g.
"make the case-file page 3 columns and add a pull quote", "add a 2-page comic section after লিফট",
"restyle the stamps in theme.css", "check issue-00 for overflow". `CLAUDE.md` tells Claude the file format and
the check/snapshot workflow. Changes appear in the open studio within a second (Ctrl+Z undoes them).

## Command line

```powershell
npm run check -- issue-00
npm run snap -- issue-00 --pages 4-7
npm run pdf -- issue-00 --mode print
npm run gen -- issue-00 --prompt "a lantern on a wet ghat at night" --aspect 3:4 --size 2K
```

## Art briefs

Every image frame can carry an **art brief** (Properties → Art brief): the Nano Banana prompt for that frame.
Selecting the frame pre-fills the Images tab with it. To generate all briefed frames that still hold interim art in one go:

```powershell
npm run gen-briefs -- issue-00
```

## Nano Banana key

The key lives in `.env` (`GEMINI_API_KEY=…`), which is git-ignored and never sent to the browser.
Image models need **billing enabled** on the key's Google project (the free tier has no image quota).

## Version history (git)

The workspace is a git repository. The studio autosaves to files, so git is your long-term undo:

```powershell
git status
```

```powershell
git diff magazine/issues/issue-00/issue.json
```

```powershell
git add -A; git commit -m "Issue 01: cover story layout"
```

```powershell
git restore magazine/issues/issue-00/issue.json
```

The last command throws away uncommitted changes to that file. `.env` (your API key), `node_modules/` and `exports/` are never committed.
