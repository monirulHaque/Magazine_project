// Left panel: sections → pages, plus add/move/duplicate/delete and warnings.
import { S, on, emit, commit, select, setStory, toast } from "./core.js";
import { h, bn, uid, clone } from "./util.js";
import { allPages, sideOf, folioNumber, pageFromTemplate, findPage } from "./model.js";
import { dialog, field, textInput, selectInput } from "./ui.js";
import { scrollToPage } from "./canvas.js";

const box = document.getElementById("outline");
const warnBox = document.getElementById("warnings");

export function renderOutline() {
  if (!S.issue) return box.replaceChildren();
  const frag = document.createDocumentFragment();
  let index = 0;
  S.issue.sections.forEach((s, si) => {
    const secRow = h(
      `div.sec-row${S.curSection === s.id ? ".active" : ""}`,
      { onclick: () => selectSection(s.id) },
      h("span.sec-title", {}, s.title || "(untitled)"),
      h("span.badge", {}, s.kind || ""),
      h(
        "span.row-btns",
        {},
        iconBtn("↑", "Move section up", () => moveSection(si, -1)),
        iconBtn("↓", "Move section down", () => moveSection(si, 1)),
        iconBtn("✕", "Delete section", () => deleteSection(si))
      )
    );
    frag.append(secRow);
    s.pages.forEach((p, pi) => {
      const i = index++;
      const num = folioNumber(S.issue, i);
      const label = `${num >= 1 ? bn(num) : "–"}  ${sideOf(i) === "right" ? "ডান" : "বাম"}${p.template ? " · " + p.template : ""}`;
      frag.append(
        h(
          `div.page-row${S.curPage === p.id ? ".active" : ""}`,
          {
            onclick: () => {
              select([], p.id);
              scrollToPage(p.id);
            },
          },
          h("span", {}, label),
          h(
            "span.row-btns",
            {},
            iconBtn("↑", "Move page up", () => movePage(p.id, -1)),
            iconBtn("↓", "Move page down", () => movePage(p.id, 1)),
            iconBtn("⧉", "Duplicate page", () => duplicatePage(p.id)),
            iconBtn("✕", "Delete page", () => deletePage(p.id))
          )
        )
      );
    });
  });
  box.replaceChildren(frag);
  box.querySelector(".page-row.active, .sec-row.active")?.scrollIntoView({ block: "nearest" });
}

const iconBtn = (t, title, fn) =>
  h("button.icon", {
    type: "button",
    title,
    onclick: (e) => {
      e.stopPropagation();
      fn();
    },
  }, t);

function selectSection(id) {
  const s = S.issue.sections.find((x) => x.id === id);
  S.curSection = id;
  S.sel = [];
  if (s?.pages[0]) {
    S.curPage = s.pages[0].id;
    scrollToPage(s.pages[0].id);
  }
  emit("selection");
}

function moveSection(i, d) {
  const j = i + d;
  if (j < 0 || j >= S.issue.sections.length) return;
  commit((issue) => {
    const [s] = issue.sections.splice(i, 1);
    issue.sections.splice(j, 0, s);
  });
}

async function deleteSection(i) {
  const s = S.issue.sections[i];
  const ok = await dialog(`Delete section “${s.title}”?`, h("p", {}, `${s.pages.length} page(s) will be removed from the layout. Story files stay on disk. You can undo with Ctrl+Z.`), [
    { label: "Cancel", value: false },
    { label: "Delete", value: true, primary: true },
  ]);
  if (ok) commit((issue) => issue.sections.splice(i, 1));
}

function movePage(pid, d) {
  commit((issue) => {
    const r = findPage(issue, pid);
    const secs = issue.sections;
    const si = secs.indexOf(r.section);
    const pi = r.section.pages.indexOf(r.page);
    const j = pi + d;
    r.section.pages.splice(pi, 1);
    if (j >= 0 && j <= r.section.pages.length) r.section.pages.splice(j, 0, r.page);
    else if (d < 0 && si > 0) secs[si - 1].pages.push(r.page);
    else if (d > 0 && si < secs.length - 1) secs[si + 1].pages.unshift(r.page);
    else r.section.pages.splice(pi, 0, r.page);
  });
}

export function duplicatePage(pid) {
  const newId = uid("p");
  commit((issue) => {
    const r = findPage(issue, pid);
    const copy = clone(r.page);
    copy.id = newId;
    copy.frames = (copy.frames || []).map((f) => ({ ...f, id: uid("f") }));
    r.section.pages.splice(r.section.pages.indexOf(r.page) + 1, 0, copy);
  });
  select([], newId);
}

export async function deletePage(pid) {
  const r = findPage(S.issue, pid);
  if (!r) return;
  if ((r.page.frames || []).length) {
    const ok = await dialog("Delete this page?", h("p", {}, `It has ${r.page.frames.length} frame(s). You can undo with Ctrl+Z.`), [
      { label: "Cancel", value: false },
      { label: "Delete", value: true, primary: true },
    ]);
    if (!ok) return;
  }
  commit((issue) => {
    const x = findPage(issue, pid);
    x.section.pages.splice(x.section.pages.indexOf(x.page), 1);
  });
}

// ---------- template picker ----------
function templateGrid(onPick, selected) {
  const grid = h("div.tpl-grid");
  for (const t of S.templates) {
    const card = h(`div.tpl${t.id === selected ? ".active" : ""}`, { onclick: () => { grid.querySelectorAll(".tpl").forEach((c) => c.classList.remove("active")); card.classList.add("active"); onPick(t.id); } },
      tplThumb(t), h("div.tpl-name", {}, t.label || t.id), t.description ? h("div.tpl-desc", {}, t.description) : null);
    grid.append(card);
  }
  return grid;
}

function tplThumb(t) {
  const W = S.mag.trim.w;
  const H = S.mag.trim.h;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.classList.add("tpl-thumb");
  const bg = document.createElementNS(svg.namespaceURI, "rect");
  Object.entries({ x: 0, y: 0, width: W, height: H, fill: t.page?.bg || "#efe9dc" }).forEach(([k, v]) => bg.setAttribute(k, v));
  svg.append(bg);
  for (const f of t.page?.frames || []) {
    const r = document.createElementNS(svg.namespaceURI, "rect");
    const fill = f.type === "image" ? "#6f6e6b" : f.type === "shape" ? "#6E1518" : f.story ? "#b9b4a8" : "#2a2a2e";
    Object.entries({ x: f.x, y: f.y, width: f.w, height: f.h, fill, opacity: f.type === "text" && !f.story ? 0.8 : 0.9 }).forEach(([k, v]) => r.setAttribute(k, v));
    svg.append(r);
  }
  return svg;
}

export async function addPageDialog() {
  let tid = S.templates[0]?.id;
  const ok = await dialog("Add a page", h("div", {}, h("p.hint", {}, "The page is inserted after the current page. Left-hand pages are mirrored automatically."), templateGrid((id) => (tid = id), tid)), [
    { label: "Cancel", value: false },
    { label: "Add page", value: true, primary: true },
  ]);
  if (!ok) return;
  addPage(tid);
}

export function addPage(tid, afterPageId = S.curPage) {
  const tpl = S.templates.find((t) => t.id === tid);
  let newId = null;
  commit((issue) => {
    const r = afterPageId ? findPage(issue, afterPageId) : null;
    const section = r?.section || issue.sections.find((s) => s.id === S.curSection) || issue.sections[issue.sections.length - 1];
    if (!section) return;
    const insertAt = r ? section.pages.indexOf(r.page) + 1 : section.pages.length;
    const globalIndex = allPages(issue).findIndex((e) => e.page === r?.page) + 1;
    const page = pageFromTemplate(tpl, { section, side: sideOf(r ? globalIndex : 0), trimW: S.mag.trim.w });
    section.pages.splice(insertAt, 0, page);
    newId = page.id;
  });
  if (newId) {
    select([], newId);
    setTimeout(() => scrollToPage(newId), 150);
  }
}

export async function addSectionDialog() {
  const presets = S.presets.length ? S.presets : [{ id: "blank", label: "Blank", templates: ["blank"] }];
  const v = { title: "", preset: presets[0].id, label: "", author: "", story: "" };
  const body = h(
    "div.form",
    {},
    field("Title (শিরোনাম)", textInput("", (x) => (v.title = x), { live: true, placeholder: "e.g. শেষ খেয়ার যাত্রী" }), true),
    field("Type", selectInput(v.preset, presets.map((p) => [p.id, p.label]), (x) => (v.preset = x)), true),
    field("Label / stamp", textInput("", (x) => (v.label = x), { live: true, placeholder: "গল্প · লোকজ হরর" }), true),
    field("Author", textInput("", (x) => (v.author = x), { live: true }), true),
    field("Story file id (optional)", textInput("", (x) => (v.story = x), { live: true, placeholder: "auto: story-xxxx" }), true)
  );
  const ok = await dialog("Add a section", body, [
    { label: "Cancel", value: false },
    { label: "Add section", value: true, primary: true },
  ]);
  if (!ok) return;
  const preset = presets.find((p) => p.id === v.preset) || presets[0];
  const sid = uid("s");
  const storyId = preset.story ? (v.story.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || uid("story")) : "";
  if (storyId && S.stories[storyId] === undefined) setStory(storyId, `---\ndropcap: true\n---\n\nএখানে লেখা শুরু করুন…\n`);
  let firstPage = null;
  commit((issue) => {
    const section = { id: sid, title: v.title || "নতুন বিভাগ", kind: preset.kind || "other", label: v.label, author: v.author, toc: preset.toc !== false, pages: [] };
    if (storyId) section.story = storyId;
    const curIdx = issue.sections.findIndex((s) => s.id === S.curSection);
    issue.sections.splice(curIdx >= 0 ? curIdx + 1 : issue.sections.length, 0, section);
    let gi = allPages(issue).filter((e) => issue.sections.indexOf(e.section) < issue.sections.indexOf(section)).length;
    for (const tid of preset.templates || []) {
      const tpl = S.templates.find((t) => t.id === tid);
      section.pages.push(pageFromTemplate(tpl, { section, side: sideOf(gi++), trimW: S.mag.trim.w }));
    }
    firstPage = section.pages[0]?.id;
  });
  S.curSection = sid;
  if (storyId) S.storyId = storyId; // the Story tab now shows the new section's story
  if (firstPage) {
    select([], firstPage);
    setTimeout(() => scrollToPage(firstPage), 150);
  }
  if (storyId) toast(`Story file created: stories/${storyId}.md`);
}

// ---------- warnings ----------
export function renderWarnings() {
  const r = S.report;
  warnBox.replaceChildren();
  if (!r) return;
  const items = [];
  for (const [id, st] of Object.entries(r.stories || {}))
    if (st.overflow) items.push(h("div.warn", { onclick: () => emit("open-story", id) }, `⚠ ${id}: ${bn(st.remainingWords)} words don't fit`));
  for (const id of r.missingStories || []) items.push(h("div.warn", {}, `⚠ missing story file: ${id}.md`));
  for (const fid of r.inlineOverflow || [])
    items.push(h("div.warn", { onclick: () => { const e = allPages(S.issue).find((x) => x.page.frames.some((f) => f.id === fid)); if (e) { select([fid], e.page.id); scrollToPage(e.page.id); } } }, `⚠ text box overflows (${fid})`));
  if (items.length) warnBox.append(h("div.group-title", {}, "Warnings"), ...items);
}

on("report", renderWarnings);
