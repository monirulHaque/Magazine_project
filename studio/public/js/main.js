// Studio entry point: loads state, wires the toolbar, shortcuts, live reload, reader and export.
import { S, on, emit, commit, select, loadIssue, refreshAssets, undo, redo, flushSave, toast, persist, currentPage, replaceIssueFromDisk, issueBase } from "./core.js";
import { api, h, uid, round, MM, clone } from "./util.js";
import { allPages, findFrame, findPage, marginBox, sideOf, FRAME_DEFAULTS } from "./model.js";
import { loadFonts } from "./flow.js";
import { requestRender, setZoom, fitZoom, scrollToPage, renderNow } from "./canvas.js";
import { renderOutline, addPageDialog, addSectionDialog, renderWarnings } from "./outline.js";
import { renderProps, deleteFrames, duplicateFrames } from "./props.js";
import { renderStoryTab, storyChangedOnDisk } from "./story.js";
import { renderImagesTab } from "./images.js";
import { dialog, field, textInput } from "./ui.js";

const $ = (id) => document.getElementById(id);

// ---------- tabs ----------
function setTab(tab) {
  S.tab = tab;
  for (const b of document.querySelectorAll("#tabs button")) b.classList.toggle("active", b.dataset.tab === tab);
  for (const p of document.querySelectorAll(".tab")) p.hidden = p.id !== "tab-" + tab;
  if (tab === "props") renderProps(true);
  if (tab === "story") renderStoryTab();
  if (tab === "images") renderImagesTab();
}
document.querySelectorAll("#tabs button").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
on("open-tab", setTab);

// ---------- rendering on state changes ----------
function refreshAll() {
  requestRender();
  renderOutline();
  if (S.tab === "props") renderProps();
  if (S.tab === "images") renderImagesTab();
  updateToolbar();
}
on("loaded", () => {
  requestRender();
  renderOutline();
  setTab(S.tab);
  updateToolbar();
  $("issue-select").value = S.issueId;
});
on("change", refreshAll);
on("selection", () => {
  renderOutline();
  if (S.tab === "props") renderProps(true);
  if (S.tab === "images") renderImagesTab();
});
on("zoom", () => {
  $("zoom-label").textContent = `${Math.round(S.zoom * 100)}%`;
  persist();
});
on("status", (kind, msg) => {
  const el = $("status");
  el.className = "status " + kind;
  el.textContent = kind === "saving" ? "Saving…" : kind === "saved" ? "Saved ✓" : kind === "error" ? "⚠ " + msg : msg || "";
});
on("templates-changed", async () => {
  const st = await api("/api/state");
  S.templates = st.templates;
  S.presets = st.sectionPresets;
});

function updateToolbar() {
  $("zoom-label").textContent = `${Math.round(S.zoom * 100)}%`;
  for (const b of document.querySelectorAll("[data-view]")) b.classList.toggle("active", b.dataset.view === S.view);
  for (const b of document.querySelectorAll("[data-toggle]")) b.classList.toggle("active", !!S.show[b.dataset.toggle]);
}

// ---------- issue picker ----------
function fillIssues() {
  const sel = $("issue-select");
  sel.replaceChildren(...S.issues.map((i) => h("option", { value: i.id }, `${i.title}`)));
  sel.value = S.issueId || "";
}
$("issue-select").addEventListener("change", (e) => loadIssue(e.target.value));
$("btn-new-issue").addEventListener("click", async () => {
  let id = "";
  let title = "";
  const ok = await dialog(
    "New issue",
    h("div.form", {}, field("Folder id (a-z, 0-9, -)", textInput("", (v) => (id = v), { live: true, placeholder: "issue-01" }), true), field("Title", textInput("", (v) => (title = v), { live: true, placeholder: "সংখ্যা ০১ · বৈশাখ ১৪৩৪" }), true)),
    [{ label: "Cancel", value: false }, { label: "Create", value: true, primary: true }]
  );
  if (!ok || !id) return;
  try {
    await api("/api/issues", { method: "POST", json: { id, title } });
    S.issues = await api("/api/issues");
    fillIssues();
    await loadIssue(id);
  } catch (e) {
    toast(e.message, "error");
  }
});

// ---------- add frames ----------
function addFrame(kind) {
  const cur = currentPage();
  if (!cur) return toast("Add a page first", "error");
  const m = marginBox(S.mag, sideOf(cur.index));
  const d = clone(FRAME_DEFAULTS[kind]);
  const id = uid("f");
  const f = { id, type: kind === "story" ? "text" : kind, ...d };
  if (kind === "story") {
    f.story = cur.section.story || S.storyId || Object.keys(S.stories)[0] || "";
    if (!f.story) return toast("Create a story first (Story tab → + New)", "error");
    f.w = m.w;
    f.h = Math.min(120, m.h);
  }
  if (kind === "toc") f.w = m.w;
  f.x = round(m.x + (m.w - f.w) / 2, 1);
  f.y = round(m.y + (m.h - f.h) / 2, 1);
  commit((issue) => findPage(issue, cur.page.id).page.frames.push(f));
  select([id], cur.page.id);
}
document.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => addFrame(b.dataset.add)));
$("btn-add-page").addEventListener("click", addPageDialog);
$("btn-add-section").addEventListener("click", addSectionDialog);

// ---------- view controls ----------
$("btn-undo").addEventListener("click", undo);
$("btn-redo").addEventListener("click", redo);
$("zoom-in").addEventListener("click", () => setZoom(S.zoom * 1.15));
$("zoom-out").addEventListener("click", () => setZoom(S.zoom / 1.15));
$("zoom-fit").addEventListener("click", fitZoom);
$("zoom-100").addEventListener("click", () => setZoom(1));
document.querySelectorAll("[data-view]").forEach((b) =>
  b.addEventListener("click", () => {
    S.view = b.dataset.view;
    persist();
    updateToolbar();
    requestRender({ flow: false });
  })
);
document.querySelectorAll("[data-toggle]").forEach((b) =>
  b.addEventListener("click", () => {
    const k = b.dataset.toggle;
    S.show[k] = !S.show[k];
    persist();
    updateToolbar();
    requestRender({ flow: false });
  })
);

// ---------- export ----------
const exportMenu = $("export-menu");
$("btn-export").addEventListener("click", (e) => {
  e.stopPropagation();
  const r = e.currentTarget.getBoundingClientRect();
  exportMenu.style.top = `${r.bottom + 6}px`;
  exportMenu.style.right = `${Math.max(8, innerWidth - r.right)}px`;
  exportMenu.hidden = !exportMenu.hidden;
});
document.addEventListener("click", () => (exportMenu.hidden = true));
exportMenu.querySelectorAll("button").forEach((b) =>
  b.addEventListener("click", async () => {
    exportMenu.hidden = true;
    await flushSave();
    const t = toast("Exporting PDF… (rendering every page in Chrome)", "info", 120000);
    try {
      const r = await api(`/api/issues/${encodeURIComponent(S.issueId)}/export`, { method: "POST", json: { mode: b.dataset.mode } });
      t.remove();
      const probs = Object.entries(r.report.stories || {}).filter(([, s]) => s.overflow).map(([id]) => id);
      const body = h(
        "div",
        {},
        h("p", {}, `${r.report.pageCount} pages → `, h("a", { href: r.url, target: "_blank" }, "open the PDF")),
        h("p.hint", {}, r.file),
        probs.length ? h("p.warn-inline", {}, `⚠ Overflowing stories: ${probs.join(", ")}`) : null,
        r.report.problems?.length ? h("p.warn-inline", {}, `⚠ ${r.report.problems.length} layout note(s), e.g. ${r.report.problems[0].problem} (page ${r.report.problems[0].page})`) : null
      );
      window.open(r.url, "_blank");
      dialog("PDF exported", body, [{ label: "Close", value: true, primary: true }]);
    } catch (e) {
      t.remove();
      toast(e.message, "error", 10000);
    }
  })
);

// ---------- reader (flip through spreads) ----------
const reader = $("reader");
let readerIdx = 0;
function readerSpreads() {
  const pages = allPages(S.issue);
  const out = [[null, pages[0]]];
  for (let i = 1; i < pages.length; i += 2) out.push([pages[i], pages[i + 1] || null]);
  return out;
}
function showReader() {
  const spreads = readerSpreads();
  readerIdx = Math.max(0, Math.min(spreads.length - 1, readerIdx));
  const W = S.mag.trim.w * MM;
  const H = S.mag.trim.h * MM;
  const scale = Math.min((innerWidth - 120) / (2 * W), (innerHeight - 100) / H);
  const stage = h("div.reader-spread", { style: { width: `${2 * W}px`, height: `${H}px`, transform: `scale(${scale})` } });
  for (const e of spreads[readerIdx]) {
    if (!e) {
      stage.append(h("div.reader-blank", { style: { width: `${W}px`, height: `${H}px` } }));
      continue;
    }
    const src = document.querySelector(`#canvas .page[data-page="${CSS.escape(e.page.id)}"]`);
    const c = src ? src.cloneNode(true) : h("div");
    c.classList.remove("current");
    c.querySelectorAll(".handles,.snapline").forEach((x) => x.remove());
    c.querySelectorAll(".selected").forEach((x) => x.classList.remove("selected"));
    stage.append(c);
  }
  $("reader-stage").replaceChildren(stage);
  $("reader-count").textContent = `${readerIdx + 1} / ${spreads.length}`;
}
async function openReader() {
  await renderNow();
  const cur = currentPage();
  readerIdx = cur ? Math.ceil(cur.index / 2) : 0;
  reader.hidden = false;
  showReader();
}
$("btn-reader").addEventListener("click", openReader);
$("reader-close").addEventListener("click", () => (reader.hidden = true));
$("reader-prev").addEventListener("click", () => { readerIdx--; showReader(); });
$("reader-next").addEventListener("click", () => { readerIdx++; showReader(); });
addEventListener("resize", () => !reader.hidden && showReader());

// ---------- keyboard ----------
let clipboard = [];
document.addEventListener("keydown", (e) => {
  if (!reader.hidden) {
    if (e.key === "Escape") reader.hidden = true;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { readerIdx++; showReader(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { readerIdx--; showReader(); }
    e.preventDefault();
    return;
  }
  const typing = e.target.closest("input,textarea,select,[contenteditable]");
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === "s") {
    e.preventDefault();
    flushSave();
    return;
  }
  if (typing) return;
  if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
  if (mod && e.key.toLowerCase() === "d" && S.sel.length) { e.preventDefault(); duplicateFrames(S.sel); return; }
  if (mod && e.key.toLowerCase() === "c" && S.sel.length) {
    clipboard = S.sel.map((id) => clone(findFrame(S.issue, id)?.frame)).filter(Boolean);
    toast(`Copied ${clipboard.length} frame(s)`);
    return;
  }
  if (mod && e.key.toLowerCase() === "v" && clipboard.length) {
    const cur = currentPage();
    if (!cur) return;
    const ids = [];
    commit((issue) => {
      const p = findPage(issue, cur.page.id).page;
      for (const f of clipboard) {
        const c = { ...clone(f), id: uid("f") };
        if (p.frames.some((x) => x.x === c.x && x.y === c.y)) { c.x += 5; c.y += 5; }
        p.frames.push(c);
        ids.push(c.id);
      }
    });
    select(ids, cur.page.id);
    return;
  }
  if ((e.key === "Delete" || e.key === "Backspace") && S.sel.length) { e.preventDefault(); deleteFrames(S.sel); return; }
  if (e.key === "Escape") { select([]); return; }
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (arrows[e.key] && S.sel.length) {
    e.preventDefault();
    const step = e.shiftKey ? 5 : e.altKey ? 0.1 : 1;
    const [dx, dy] = arrows[e.key];
    commit((issue) => S.sel.forEach((id) => { const r = findFrame(issue, id); if (r && !r.frame.locked) { r.frame.x = round(r.frame.x + dx * step, 2); r.frame.y = round(r.frame.y + dy * step, 2); } }), "nudge");
    return;
  }
  if (mod && (e.key === "=" || e.key === "+")) { e.preventDefault(); setZoom(S.zoom * 1.15); }
  if (mod && e.key === "-") { e.preventDefault(); setZoom(S.zoom / 1.15); }
  if (mod && e.key === "0") { e.preventDefault(); fitZoom(); }
});

// ---------- live reload from disk (Claude Code / other editors) ----------
let assetsTimer;
function connectEvents() {
  const es = new EventSource("/api/events");
  es.onmessage = async (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.type !== "change" || !S.issueId) return;
    const p = msg.path;
    const prefix = `issues/${S.issueId}/`;
    try {
      if (p === `${prefix}issue.json`) {
        const data = await api(`/api/issues/${encodeURIComponent(S.issueId)}`);
        if (replaceIssueFromDisk(data.issue)) toast("↻ Layout updated from disk (Ctrl+Z to undo)");
      } else if (p.startsWith(`${prefix}stories/`) && p.endsWith(".md")) {
        const id = p.slice(prefix.length + 8, -3);
        const text = await fetch(`/magazine/${p}?t=${Date.now()}`).then((r) => (r.ok ? r.text() : null));
        if (text !== null && storyChangedOnDisk(id, text)) {
          requestRender();
          if (S.tab === "story") renderStoryTab();
          toast(`↻ Story “${id}” updated from disk`);
        }
      } else if (p.startsWith(`${prefix}assets/`)) {
        clearTimeout(assetsTimer);
        assetsTimer = setTimeout(refreshAssets, 300);
      } else if (p === "theme.css" || p === "fonts.css") {
        const link = $("theme-css");
        await new Promise((r) => { link.onload = r; link.href = `/magazine/theme.css?t=${Date.now()}`; setTimeout(r, 2000); });
        S.magVersion++;
        await loadFonts(S.mag.fonts || []);
        requestRender();
        toast("↻ Theme updated");
      } else if (p === "magazine.json" || p.startsWith("templates/") || p === "style-prompt.txt") {
        const st = await api("/api/state");
        S.mag = st.magazine;
        S.templates = st.templates;
        S.presets = st.sectionPresets;
        S.stylePrompt = st.stylePrompt;
        S.magVersion++;
        requestRender();
        toast(`↻ ${p} updated`);
      }
    } catch (e) {
      console.warn("live reload failed", e);
    }
  };
  es.onerror = () => emit("status", "error", "Lost connection to the studio server");
  es.onopen = () => emit("status", "", "");
}

// ---------- boot ----------
async function boot() {
  try {
    const st = await api("/api/state");
    Object.assign(S, { mag: st.magazine, issues: st.issues, templates: st.templates, presets: st.sectionPresets, stylePrompt: st.stylePrompt, hasKey: st.hasKey });
    await loadFonts(S.mag.fonts || []);
    fillIssues();
    const want = localStorage.getItem("studio.issue");
    const id = S.issues.find((i) => i.id === want)?.id || S.issues[0]?.id;
    connectEvents();
    if (id) await loadIssue(id);
    else toast("No issues yet: click “+ Issue”");
    if (!localStorage.getItem("studio.zoom")) fitZoom();
    document.fonts.addEventListener("loadingdone", () => requestRender());
  } catch (e) {
    document.body.prepend(h("div.fatal", {}, "Could not start the studio: " + e.message));
    console.error(e);
  }
}
boot();
