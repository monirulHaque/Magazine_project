// The page canvas: renders spreads, runs text flow, handles selection,
// dragging, resizing (with snapping) and dropping images onto pages.
import { S, on, emit, commit, select, issueBase, uploadFile, toast } from "./core.js";
import { MM, h, round, bn, uid } from "./util.js";
import { allPages, sideOf, guideLines, findFrame, findPage, folioNumber } from "./model.js";
import { renderPage, pageSignature } from "./render.js";
import { flowAll } from "./flow.js";

const canvas = document.getElementById("canvas");
const wrap = document.getElementById("canvas-wrap");
const cache = new Map(); // pageId -> {sig, el}
let queued = null;
let flowToken = 0;
let flowPromise = Promise.resolve();

export const frameEl = (id) => canvas.querySelector(`.frame[data-frame="${CSS.escape(id)}"]`);
export const pageEl = (id) => canvas.querySelector(`.page[data-page="${CSS.escape(id)}"]`);

/** Schedule a render on the next frame. opts.flow=false skips text flow (e.g. zoom). */
export function requestRender(opts = {}) {
  const flow = opts.flow !== false;
  if (queued) {
    queued.flow ||= flow;
    return;
  }
  queued = { flow };
  requestAnimationFrame(() => {
    const q = queued;
    queued = null;
    renderCanvas(q);
  });
}

/** Render now and resolve after text flow has finished. */
export async function renderNow() {
  renderCanvas({ flow: true });
  await flowPromise;
}

function spreadsOf(entries) {
  if (S.view === "single") return entries.map((e) => [e]);
  const out = [];
  if (entries.length) out.push([null, entries[0]]); // page 1 sits alone on the right
  for (let i = 1; i < entries.length; i += 2) out.push([entries[i], entries[i + 1] || null]);
  return out;
}

function renderCanvas({ flow = true } = {}) {
  if (!S.issue) return;
  const ctx = { issue: S.issue, mag: S.mag, base: issueBase(), mode: "edit", magVersion: S.magVersion, assetsVersion: S.assetsVersion };
  const W = S.mag.trim.w;
  const H = S.mag.trim.h;
  const z = S.zoom;
  const seen = new Set();
  const frag = document.createDocumentFragment();
  for (const spread of spreadsOf(allPages(S.issue))) {
    const n = spread.length;
    const sp = h("div.spread", { style: { transform: `scale(${z})`, width: `${n * W}mm`, height: `${H}mm` } });
    for (const e of spread) {
      if (!e) {
        sp.append(h("div.page-placeholder", { style: { width: `${W}mm`, height: `${H}mm` } }));
        continue;
      }
      const sig = pageSignature(e, ctx);
      let c = cache.get(e.page.id);
      if (!c || c.sig !== sig) {
        c = { sig, el: renderPage(e, ctx) };
        cache.set(e.page.id, c);
        flow = true;
      }
      seen.add(e.page.id);
      sp.append(c.el);
    }
    const slot = h("div.spread-slot", { style: { width: `${n * W * MM * z}px`, height: `${H * MM * z}px` } }, sp);
    const labels = h(
      "div.spread-labels",
      {},
      ...spread.map((e) =>
        h("div.page-label", { style: { width: `${W * MM * z}px` } }, e ? `${bn(folioNumber(S.issue, e.index))} · ${e.section.title || ""}` : "")
      )
    );
    frag.append(h("div.spread-row", {}, slot, labels));
  }
  for (const id of [...cache.keys()]) if (!seen.has(id)) cache.delete(id);
  canvas.style.setProperty("--inv", String(1 / z));
  canvas.replaceChildren(frag);
  canvas.classList.toggle("hide-guides", !S.show.guides);
  canvas.classList.toggle("show-bleed", !!S.show.bleed);
  canvas.classList.toggle("paper", !!S.show.paper);
  applySelection();
  if (flow) runFlow();
}

function runFlow() {
  const token = ++flowToken;
  flowPromise = (async () => {
    const report = await flowAll(canvas, S.stories, issueBase(), () => token !== flowToken);
    if (!report || token !== flowToken) return;
    S.report = report;
    emit("report", report);
  })().catch((e) => console.error("flow failed", e));
  return flowPromise;
}
export const reflow = () => runFlow();

export function applySelection() {
  canvas.querySelectorAll(".frame.selected").forEach((e) => e.classList.remove("selected"));
  canvas.querySelectorAll(".handles").forEach((e) => e.remove());
  canvas.querySelectorAll(".page.current").forEach((e) => e.classList.remove("current"));
  if (S.curPage) pageEl(S.curPage)?.classList.add("current");
  for (const id of S.sel) frameEl(id)?.classList.add("selected");
  if (S.sel.length === 1) {
    const el = frameEl(S.sel[0]);
    const f = findFrame(S.issue, S.sel[0])?.frame;
    if (el && f && !f.locked) el.append(h("div.handles", {}, ...["nw", "n", "ne", "e", "se", "s", "sw", "w"].map((d) => h("div.handle", { dataset: { h: d } }))));
  }
}

export function scrollToPage(id, smooth = true) {
  pageEl(id)?.scrollIntoView({ block: "center", inline: "center", behavior: smooth ? "smooth" : "auto" });
}

// ---------- snapping ----------
function snapTargets(page, index, exclude) {
  const g = guideLines(S.mag, sideOf(index));
  const b = S.mag.bleed ?? 3;
  const xs = [...g.xs, -b, S.mag.trim.w + b];
  const ys = [...g.ys, -b, S.mag.trim.h + b];
  for (const f of page.frames || []) {
    if (exclude.has(f.id)) continue;
    xs.push(f.x, f.x + f.w, f.x + f.w / 2);
    ys.push(f.y, f.y + f.h, f.y + f.h / 2);
  }
  return { xs, ys };
}
const tolerance = () => 7 / (MM * S.zoom);
function snapEdges(edges, targets, tol) {
  let best = null;
  for (const [v, off] of edges)
    for (const t of targets) {
      const d = Math.abs(v - t);
      if (d < tol && (!best || d < best.d)) best = { d, pos: t - off, line: t };
    }
  return best;
}
function snapValue(v, targets, tol, free) {
  if (free) return round(v, 1);
  const s = snapEdges([[v, 0]], targets, tol);
  return s ? s.pos : round(v, 1);
}

function showSnapLines(page, xs, ys) {
  const el = pageEl(page);
  if (!el) return;
  el.querySelectorAll(".snapline").forEach((s) => s.remove());
  for (const x of xs) el.append(h("div.snapline.v", { style: { left: `${x}mm` } }));
  for (const y of ys) el.append(h("div.snapline.hz", { style: { top: `${y}mm` } }));
}
const clearSnapLines = () => canvas.querySelectorAll(".snapline").forEach((s) => s.remove());

function pageAtPoint(x, y) {
  for (const p of canvas.querySelectorAll(".page")) {
    const r = p.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return p;
  }
  return null;
}

// ---------- move ----------
function startMove(e, fEl, pEl) {
  const scale = MM * S.zoom;
  const items = S.sel
    .map((id) => {
      const r = findFrame(S.issue, id);
      return r && !r.frame.locked && { id, f: r.frame, page: r.page, el: frameEl(id), x: r.frame.x, y: r.frame.y };
    })
    .filter(Boolean);
  const primary = items.find((i) => i.id === fEl.dataset.frame);
  if (!primary) return;
  const index = Number(pEl.dataset.index);
  const T = snapTargets(primary.page, index, new Set(S.sel));
  const sx = e.clientX;
  const sy = e.clientY;
  const fr = fEl.getBoundingClientRect();
  const grabX = (sx - fr.left) / scale;
  const grabY = (sy - fr.top) / scale;
  let moved = false;
  let ddx = 0;
  let ddy = 0;

  const onMove = (ev) => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return;
    if (!moved) {
      moved = true;
      pEl.classList.add("drag-origin");
    }
    let nx = primary.x + (ev.clientX - sx) / scale;
    let ny = primary.y + (ev.clientY - sy) / scale;
    const lx = [];
    const ly = [];
    if (!ev.altKey) {
      const tol = tolerance();
      const bx = snapEdges([[nx, 0], [nx + primary.f.w / 2, primary.f.w / 2], [nx + primary.f.w, primary.f.w]], T.xs, tol);
      const by = snapEdges([[ny, 0], [ny + primary.f.h / 2, primary.f.h / 2], [ny + primary.f.h, primary.f.h]], T.ys, tol);
      nx = bx ? bx.pos : round(nx, 1);
      ny = by ? by.pos : round(ny, 1);
      if (bx) lx.push(bx.line);
      if (by) ly.push(by.line);
    }
    ddx = nx - primary.x;
    ddy = ny - primary.y;
    for (const it of items) {
      it.el.style.left = `${it.x + ddx}mm`;
      it.el.style.top = `${it.y + ddy}mm`;
    }
    showSnapLines(primary.page.id, lx, ly);
    emit("drag", { x: nx, y: ny, w: primary.f.w, h: primary.f.h });
  };
  const onUp = (ev) => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    pEl.classList.remove("drag-origin");
    clearSnapLines();
    if (!moved) return;
    const target = pageAtPoint(ev.clientX, ev.clientY);
    const targetId = target?.dataset.page;
    commit((issue) => {
      for (const it of items) {
        const r = findFrame(issue, it.id);
        r.frame.x = round(it.x + ddx, 2);
        r.frame.y = round(it.y + ddy, 2);
      }
      if (targetId && targetId !== primary.page.id) {
        const tr = target.getBoundingClientRect();
        const tx = (ev.clientX - tr.left) / scale - grabX;
        const ty = (ev.clientY - tr.top) / scale - grabY;
        const offX = tx - (primary.x + ddx);
        const offY = ty - (primary.y + ddy);
        const tp = findPage(issue, targetId).page;
        for (const it of items) {
          const r = findFrame(issue, it.id);
          r.page.frames.splice(r.page.frames.indexOf(r.frame), 1);
          r.frame.x = round(r.frame.x + offX, 1);
          r.frame.y = round(r.frame.y + offY, 1);
          tp.frames.push(r.frame);
        }
        S.curPage = targetId;
      }
    });
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
}

// ---------- resize ----------
function startResize(e, fEl, dir) {
  const id = fEl.dataset.frame;
  const r = findFrame(S.issue, id);
  if (!r) return;
  const f = r.frame;
  const scale = MM * S.zoom;
  const start = { x: f.x, y: f.y, w: f.w, h: f.h };
  const aspect = f.w / f.h;
  const T = snapTargets(r.page, r.index, new Set([id]));
  const sx = e.clientX;
  const sy = e.clientY;
  let cur = { ...start };
  const onMove = (ev) => {
    const dx = (ev.clientX - sx) / scale;
    const dy = (ev.clientY - sy) / scale;
    const tol = tolerance();
    const free = ev.altKey;
    let { x, y, w, h: hh } = start;
    if (dir.includes("e")) w = snapValue(start.x + start.w + dx, T.xs, tol, free) - x;
    if (dir.includes("w")) {
      x = snapValue(start.x + dx, T.xs, tol, free);
      w = start.x + start.w - x;
    }
    if (dir.includes("s")) hh = snapValue(start.y + start.h + dy, T.ys, tol, free) - y;
    if (dir.includes("n")) {
      y = snapValue(start.y + dy, T.ys, tol, free);
      hh = start.y + start.h - y;
    }
    if (ev.shiftKey && dir.length === 2) {
      const nh = w / aspect;
      if (dir.includes("n")) y = start.y + start.h - nh;
      hh = nh;
    }
    if (w < 2) {
      if (dir.includes("w")) x = start.x + start.w - 2;
      w = 2;
    }
    if (hh < 2) {
      if (dir.includes("n")) y = start.y + start.h - 2;
      hh = 2;
    }
    cur = { x, y, w, h: hh };
    Object.assign(fEl.style, { left: `${x}mm`, top: `${y}mm`, width: `${w}mm`, height: `${hh}mm` });
    emit("drag", cur);
  };
  const onUp = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    commit((issue) => {
      const fr = findFrame(issue, id).frame;
      fr.x = round(cur.x, 2);
      fr.y = round(cur.y, 2);
      fr.w = round(cur.w, 2);
      fr.h = round(cur.h, 2);
    });
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
}

// ---------- pointer wiring ----------
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  const handle = e.target.closest(".handle");
  const fEl = e.target.closest(".frame");
  const pEl = e.target.closest(".page");
  if (handle && fEl) {
    e.preventDefault();
    return startResize(e, fEl, handle.dataset.h);
  }
  if (fEl && pEl) {
    e.preventDefault();
    const id = fEl.dataset.frame;
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      const sel = S.sel.includes(id) ? S.sel.filter((x) => x !== id) : [...S.sel, id];
      select(sel, pEl.dataset.page);
      return;
    }
    if (!S.sel.includes(id)) select([id], pEl.dataset.page);
    else if (S.curPage !== pEl.dataset.page) select(S.sel, pEl.dataset.page);
    return startMove(e, fEl, pEl);
  }
  if (pEl) return select([], pEl.dataset.page);
  if (!e.target.closest(".spread")) select([]);
});

canvas.addEventListener("dblclick", (e) => {
  const fEl = e.target.closest(".frame");
  if (!fEl) return;
  const f = findFrame(S.issue, fEl.dataset.frame)?.frame;
  if (!f) return;
  if (f.type === "text" && f.story) emit("open-story", f.story);
  else if (f.type === "image") emit("open-tab", "images");
  else emit("focus-text");
});

wrap.addEventListener(
  "wheel",
  (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    setZoom(S.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
  },
  { passive: false }
);

export function setZoom(z) {
  S.zoom = Math.min(3, Math.max(0.15, Math.round(z * 100) / 100));
  emit("zoom");
  requestRender({ flow: false });
}
export function fitZoom() {
  const n = S.view === "single" ? 1 : 2;
  setZoom((wrap.clientWidth - 80) / (n * S.mag.trim.w * MM));
}

// ---------- drop images ----------
const imgSize = (src) =>
  new Promise((res) => {
    const i = new Image();
    i.onload = () => res({ w: i.naturalWidth, h: i.naturalHeight });
    i.onerror = () => res({ w: 4, h: 3 });
    i.src = src;
  });

wrap.addEventListener("dragover", (e) => {
  const t = e.dataTransfer.types;
  if (t.includes("text/x-asset") || t.includes("Files")) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }
});
wrap.addEventListener("drop", async (e) => {
  e.preventDefault();
  const pEl = pageAtPoint(e.clientX, e.clientY);
  if (!pEl) return toast("Drop the image onto a page");
  const fEl = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.classList?.contains("frame-image"));
  let paths = [];
  const asset = e.dataTransfer.getData("text/x-asset");
  if (asset) paths = [asset];
  else {
    for (const file of e.dataTransfer.files) {
      if (!file.type.startsWith("image/")) continue;
      const t = toast(`Uploading ${file.name}…`);
      try {
        paths.push(await uploadFile(file));
      } catch (err) {
        toast(err.message, "error");
      }
      t.remove();
    }
  }
  if (!paths.length) return;
  if (fEl && paths.length === 1) {
    const id = fEl.dataset.frame;
    commit((issue) => {
      findFrame(issue, id).frame.src = paths[0];
    });
    return select([id], pEl.dataset.page);
  }
  const rect = pEl.getBoundingClientRect();
  const scale = MM * S.zoom;
  let x = (e.clientX - rect.left) / scale;
  let y = (e.clientY - rect.top) / scale;
  const ids = [];
  const dims = [];
  for (const p of paths) dims.push(await imgSize(issueBase() + p));
  commit((issue) => {
    const page = findPage(issue, pEl.dataset.page).page;
    paths.forEach((p, i) => {
      const w = 70;
      const hh = round((w * dims[i].h) / dims[i].w, 1);
      const id = uid("f");
      ids.push(id);
      page.frames.push({ id, type: "image", x: round(x - w / 2, 1), y: round(y - hh / 2, 1), w, h: hh, src: p, fit: "cover" });
      x += 8;
      y += 8;
    });
  });
  select(ids, pEl.dataset.page);
});

on("selection", applySelection);
