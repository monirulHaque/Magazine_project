// Helpers for the issue data model (see CLAUDE.md for the schema).
import { uid, clone, bn } from "./util.js";

/** Flat list of pages in reading order: [{page, section, index}] (index 0 = page 1 = right-hand page) */
export function allPages(issue) {
  const out = [];
  for (const section of issue.sections || []) for (const page of section.pages || []) out.push({ page, section, index: out.length });
  return out;
}

export const sideOf = (index) => (index % 2 === 0 ? "right" : "left");

export function folioNumber(issue, index) {
  return index + 1 - (issue.folio?.offset || 0);
}

export function findPage(issue, pageId) {
  let index = 0;
  for (const section of issue.sections) {
    for (const page of section.pages) {
      if (page.id === pageId) return { page, section, index };
      index++;
    }
  }
  return null;
}

export function findFrame(issue, frameId) {
  let index = 0;
  for (const section of issue.sections) {
    for (const page of section.pages) {
      const frame = (page.frames || []).find((f) => f.id === frameId);
      if (frame) return { frame, page, section, index };
      index++;
    }
  }
  return null;
}

export function sectionStartIndex(issue) {
  const map = {};
  let i = 0;
  for (const s of issue.sections) {
    map[s.id] = s.pages.length ? i : null;
    i += s.pages.length;
  }
  return map;
}

/** Replace {{section.title}}, {{issue.date}}, {{magazine.name}}, {{page.number}} … */
export function substitute(text, ctx) {
  return String(text ?? "").replace(/\{\{\s*([a-z]+)\.([a-zA-Z0-9_]+)\s*\}\}/g, (_, obj, key) => {
    const v = ctx?.[obj]?.[key];
    return v === undefined || v === null ? "" : String(v);
  });
}

export function pageContext(issue, mag, section, index) {
  const num = folioNumber(issue, index);
  return { section, issue, magazine: mag, page: { number: bn(num), side: sideOf(index), n: num } };
}

/** Story ids referenced by frames, in reading order */
export function storiesInUse(issue) {
  const seen = new Set();
  for (const { page } of allPages(issue)) for (const f of page.frames || []) if (f.type === "text" && f.story) seen.add(f.story);
  return [...seen];
}

export function mirrorFrames(frames, trimW) {
  for (const f of frames) f.x = Math.round((trimW - f.x - f.w) * 10) / 10;
}

/** Make a fresh page from a template. Left-hand pages are mirrored unless template.mirror === false. */
export function pageFromTemplate(tpl, { section, side, trimW }) {
  const page = clone(tpl?.page || { frames: [] });
  page.id = uid("p");
  page.frames = (page.frames || []).map((f) => {
    const nf = { ...f, id: uid("f") };
    if (nf.story === "$story") nf.story = section?.story || "";
    return nf;
  });
  if (side === "left" && tpl?.mirror !== false) mirrorFrames(page.frames, trimW);
  delete page.template;
  if (tpl?.id) page.template = tpl.id;
  return page;
}

export const FRAME_DEFAULTS = {
  text: { w: 80, h: 30, text: "নতুন লেখা", columns: 1 },
  story: { w: 148, h: 100, columns: 2, gutter: 6 },
  image: { w: 80, h: 60, src: "", fit: "cover" },
  shape: { w: 40, h: 12, style: { fill: "#6E1518" } },
  toc: { w: 148, h: 160 },
};

/** Margin box of a page (mm) taking left/right mirroring into account */
export function marginBox(mag, side) {
  const m = mag.margins;
  const left = side === "right" ? m.inside : m.outside;
  const right = side === "right" ? m.outside : m.inside;
  return { x: left, y: m.top, w: mag.trim.w - left - right, h: mag.trim.h - m.top - m.bottom };
}

/** Vertical/horizontal guide lines in mm used for snapping and drawing */
export function guideLines(mag, side) {
  const box = marginBox(mag, side);
  const xs = [0, mag.trim.w, mag.trim.w / 2, box.x, box.x + box.w];
  const ys = [0, mag.trim.h, mag.trim.h / 2, box.y, box.y + box.h];
  const n = mag.columns?.count || 1;
  const g = mag.columns?.gutter || 0;
  const cw = (box.w - g * (n - 1)) / n;
  for (let i = 1; i < n; i++) {
    xs.push(box.x + i * cw + (i - 1) * g, box.x + i * (cw + g));
  }
  return { xs, ys, box, colWidth: cw };
}

export const ASPECTS = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9", "1:4", "4:1"];
export function nearestAspect(w, h) {
  const r = w / h;
  let best = "1:1";
  let bd = Infinity;
  for (const a of ASPECTS) {
    const [x, y] = a.split(":").map(Number);
    const d = Math.abs(Math.log(x / y) - Math.log(r));
    if (d < bd) {
      bd = d;
      best = a;
    }
  }
  return best;
}
