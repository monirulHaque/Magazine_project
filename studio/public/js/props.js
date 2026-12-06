// Right panel → Properties: frame / page / section / issue settings.
import { S, on, emit, commit, select, toast } from "./core.js";
import { h, uid, round, clone, api } from "./util.js";
import { findFrame, findPage, marginBox, sideOf, mirrorFrames } from "./model.js";
import { field, numInput, textInput, textArea, selectInput, checkInput, rangeInput, colorInput, btn, group, row, dialog } from "./ui.js";
import { duplicatePage, deletePage } from "./outline.js";

const panel = document.getElementById("tab-props");
const THEME_CLASSES = [
  "title", "subtitle", "byline", "hook", "stamp", "label", "caption", "masthead", "tagline", "coverline", "issue-line",
  "editorial", "case-box", "pullquote-box", "flash", "credits", "teaser", "big-number", "light", "center", "dark-box", "redacted",
];

const setFrame = (id, fn, key) => commit((issue) => fn(findFrame(issue, id).frame), key);
const setStyle = (id, k, v, key) => setFrame(id, (f) => {
  f.style ||= {};
  if (v === undefined || v === "") delete f.style[k];
  else f.style[k] = v;
}, key);

export function renderProps(force = false) {
  if (!force && panel.contains(document.activeElement) && document.activeElement.matches("input[type=text],textarea,input[type=number]")) return;
  const scroll = panel.scrollTop;
  panel.replaceChildren();
  if (!S.issue) return;
  if (S.sel.length > 1) panel.append(multiProps());
  else if (S.sel.length === 1) {
    const r = findFrame(S.issue, S.sel[0]);
    if (r) panel.append(frameProps(r));
  } else {
    const r = S.curPage && findPage(S.issue, S.curPage);
    if (r) panel.append(pageProps(r), sectionProps(r.section));
    panel.append(issueProps());
  }
  panel.append(h("datalist", { id: "theme-classes" }, ...THEME_CLASSES.map((c) => h("option", { value: c }))));
  panel.scrollTop = scroll;
}

// ---------- frame ----------
function frameProps({ frame: f, page, index }) {
  const id = f.id;
  const box = h("div");
  const typeName = f.type === "text" ? (f.story ? "Story text frame" : "Text box") : f.type === "image" ? "Image frame" : f.type === "toc" ? "Contents (auto)" : "Shape";

  box.append(
    group(
      typeName,
      row(
        field("X mm", numInput(f.x, (v) => setFrame(id, (fr) => (fr.x = v ?? 0)))),
        field("Y mm", numInput(f.y, (v) => setFrame(id, (fr) => (fr.y = v ?? 0)))),
        field("W mm", numInput(f.w, (v) => setFrame(id, (fr) => (fr.w = Math.max(1, v ?? 10))))),
        field("H mm", numInput(f.h, (v) => setFrame(id, (fr) => (fr.h = Math.max(1, v ?? 10)))))
      ),
      row(
        field("Rotate°", numInput(f.rotate || 0, (v) => setFrame(id, (fr) => (v ? (fr.rotate = v) : delete fr.rotate)), { step: 1 })),
        field("Name", textInput(f.name, (v) => setFrame(id, (fr) => (v ? (fr.name = v) : delete fr.name)))),
        field("Lock", checkInput(f.locked, (v) => setFrame(id, (fr) => (v ? (fr.locked = true) : delete fr.locked))))
      ),
      row(
        btn("Front", () => zOrder(id, "front"), "", "Bring to front"),
        btn("↑", () => zOrder(id, 1), "", "Forward"),
        btn("↓", () => zOrder(id, -1), "", "Backward"),
        btn("Back", () => zOrder(id, "back"), "", "Send to back"),
        btn("Duplicate", () => duplicateFrames([id])),
        btn("Delete", () => deleteFrames([id]), "danger")
      ),
      alignRow(f, index)
    )
  );

  if (f.type === "text") {
    const isStory = !!f.story;
    const storyOpts = [...new Set([...Object.keys(S.stories), f.story].filter(Boolean))].sort();
    const g = group("Text");
    g.append(
      field(
        "Source",
        selectInput(isStory ? "story" : "inline", [["inline", "Text in this box"], ["story", "Flowing story (stories/*.md)"]], (v) =>
          setFrame(id, (fr) => {
            if (v === "story") {
              fr.story = S.storyId || storyOpts[0] || "";
              delete fr.text;
            } else {
              delete fr.story;
              fr.text = fr.text || "নতুন লেখা";
            }
          })
        ),
        true
      )
    );
    if (isStory) {
      g.append(
        row(
          field("Story", selectInput(f.story, storyOpts, (v) => setFrame(id, (fr) => (fr.story = v)))),
          btn("Edit story ✎", () => emit("open-story", f.story))
        ),
        h("p.hint", {}, "All frames using the same story are threaded in page order; text flows from one to the next.")
      );
    } else {
      const ta = textArea(f.text, (v) => setFrame(id, (fr) => (fr.text = v), "text:" + id), { rows: 7, cls: "bn" });
      ta.id = "inline-text";
      g.append(field("Markdown (placeholders: {{section.title}}, {{section.author}}, {{issue.date}} …)", ta, true));
    }
    g.append(
      row(
        field("Columns", numInput(f.columns || 1, (v) => setFrame(id, (fr) => (fr.columns = Math.max(1, Math.round(v || 1)))), { step: 1, min: 1, max: 6 })),
        field("Gutter mm", numInput(f.gutter ?? 5, (v) => setFrame(id, (fr) => (fr.gutter = v ?? 5)))),
        field("Padding mm", numInput(f.style?.padding, (v) => setStyle(id, "padding", v)))
      ),
      row(
        field("Font size pt", numInput(f.style?.fontSize, (v) => setStyle(id, "fontSize", v))),
        field("Line height", numInput(f.style?.lineHeight, (v) => setStyle(id, "lineHeight", v), { step: 0.05 })),
        field("Align", selectInput(f.style?.align || "", [["", "theme"], "left", "center", "right", "justify"], (v) => setStyle(id, "align", v || undefined)))
      ),
      row(
        field("Vertical", selectInput(f.style?.vAlign || "", [["", "top"], "middle", "bottom"], (v) => setStyle(id, "vAlign", v || undefined))),
        field("Font", selectInput(f.style?.font || "", [["", "theme"], ...(S.mag.fontStacks || []).map((s) => [s.css, s.label])], (v) => setStyle(id, "font", v || undefined)))
      )
    );
    box.append(g);
  }

  if (f.type === "image") {
    const g = group("Image");
    const opts = [["", "(empty)"], ...S.assets.map((a) => [a.path, a.path.replace(/^assets\//, "")])];
    if (f.src && !opts.some((o) => o[0] === f.src)) opts.push([f.src, f.src]);
    g.append(
      row(field("Source", selectInput(f.src || "", opts, (v) => setFrame(id, (fr) => (fr.src = v))), true)),
      field(
        "Art brief (Nano Banana prompt for this frame)",
        textArea(f.prompt, (v) => setFrame(id, (fr) => (v ? (fr.prompt = v) : delete fr.prompt), "prompt:" + id), { rows: 4, placeholder: "Describe the picture this frame needs. Used by the Images tab and `npm run gen-briefs`." }),
        true
      ),
      row(
        btn(f.prompt ? "Generate from brief…" : "Choose / generate…", () => emit("open-tab", "images")),
        f.src ? btn("Darkroom", () => emit("darkroom", f.src, id)) : null
      ),
      row(
        field("Fit", selectInput(f.fit || "cover", ["cover", "contain", "fill"], (v) => setFrame(id, (fr) => (fr.fit = v)))),
        field("Alt text", textInput(f.alt, (v) => setFrame(id, (fr) => (fr.alt = v))))
      ),
      field("Focus X %", rangeInput(f.posX ?? 50, 0, 100, 1, (v) => setFrame(id, (fr) => (fr.posX = v), "posX:" + id)), true),
      field("Focus Y %", rangeInput(f.posY ?? 50, 0, 100, 1, (v) => setFrame(id, (fr) => (fr.posY = v), "posY:" + id)), true),
      field("Zoom", rangeInput(f.scale ?? 1, 1, 3, 0.01, (v) => setFrame(id, (fr) => (fr.scale = v), "scale:" + id)), true),
      field("Grayscale", rangeInput(f.filter?.grayscale ?? 0, 0, 1, 0.05, (v) => setFrame(id, (fr) => ((fr.filter ||= {}).grayscale = v), "gs:" + id)), true),
      field("Contrast", rangeInput(f.filter?.contrast ?? 1, 0.5, 2, 0.05, (v) => setFrame(id, (fr) => ((fr.filter ||= {}).contrast = v), "ct:" + id)), true),
      field("Brightness", rangeInput(f.filter?.brightness ?? 1, 0.3, 1.7, 0.05, (v) => setFrame(id, (fr) => ((fr.filter ||= {}).brightness = v), "br:" + id)), true),
      field("Caption (markdown, optional)", textArea(f.caption, (v) => setFrame(id, (fr) => (v ? (fr.caption = v) : delete fr.caption), "cap:" + id), { rows: 2, cls: "bn" }), true)
    );
    box.append(g);
  }

  if (f.type === "shape") {
    box.append(group("Shape text (optional)", textArea(f.text, (v) => setFrame(id, (fr) => (v ? (fr.text = v) : delete fr.text), "text:" + id), { rows: 3, cls: "bn" })));
  }

  const st = f.style || {};
  box.append(
    group(
      "Look",
      field("CSS class (from theme.css)", textInput(f.className, (v) => setFrame(id, (fr) => (v ? (fr.className = v) : delete fr.className)), { list: "theme-classes" }), true),
      row(field("Fill", colorInput(st.fill, (v) => setStyle(id, "fill", v))), field("Text colour", colorInput(st.color, (v) => setStyle(id, "color", v)))),
      row(
        field("Border", colorInput(st.stroke, (v) => setStyle(id, "stroke", v))),
        field("Border pt", numInput(st.strokeWidth, (v) => setStyle(id, "strokeWidth", v), { step: 0.25 })),
        field("Radius mm", numInput(st.radius, (v) => setStyle(id, "radius", v)))
      ),
      row(
        field("Opacity", numInput(st.opacity ?? 1, (v) => setStyle(id, "opacity", v === 1 ? undefined : v), { step: 0.05, min: 0, max: 1 })),
        field("Blend", selectInput(st.blend || "", [["", "normal"], "multiply", "screen", "overlay", "darken", "lighten", "soft-light", "difference"], (v) => setStyle(id, "blend", v || undefined)))
      ),
      field("Extra CSS (advanced)", textArea(f.css, (v) => setFrame(id, (fr) => (v ? (fr.css = v) : delete fr.css), "css:" + id), { rows: 2 }), true)
    )
  );
  box.append(h("p.hint", {}, `id: ${f.id} · page ${index + 1}`));
  return box;
}

function alignRow(f, index) {
  const m = marginBox(S.mag, sideOf(index));
  const W = S.mag.trim.w;
  const H = S.mag.trim.h;
  const b = S.mag.bleed ?? 3;
  const set = (fn) => setFrame(f.id, fn);
  return h(
    "div.align",
    {},
    h("span.hint", {}, "Align to margins: "),
    btn("⇤", () => set((fr) => (fr.x = m.x)), "icon", "Left margin"),
    btn("↔", () => set((fr) => (fr.x = round(m.x + (m.w - fr.w) / 2, 2))), "icon", "Centre"),
    btn("⇥", () => set((fr) => (fr.x = round(m.x + m.w - fr.w, 2))), "icon", "Right margin"),
    btn("⤒", () => set((fr) => (fr.y = m.y)), "icon", "Top margin"),
    btn("↕", () => set((fr) => (fr.y = round(m.y + (m.h - fr.h) / 2, 2))), "icon", "Middle"),
    btn("⤓", () => set((fr) => (fr.y = round(m.y + m.h - fr.h, 2))), "icon", "Bottom margin"),
    btn("▭", () => set((fr) => Object.assign(fr, { x: m.x, y: m.y, w: m.w, h: m.h })), "icon", "Fill margin box"),
    btn("⛶", () => set((fr) => Object.assign(fr, { x: -b, y: -b, w: W + 2 * b, h: H + 2 * b })), "icon", "Full bleed")
  );
}

function multiProps() {
  const ids = [...S.sel];
  const frames = ids.map((id) => findFrame(S.issue, id)?.frame).filter(Boolean);
  const minX = Math.min(...frames.map((f) => f.x));
  const maxX = Math.max(...frames.map((f) => f.x + f.w));
  const minY = Math.min(...frames.map((f) => f.y));
  const maxY = Math.max(...frames.map((f) => f.y + f.h));
  const all = (fn) => commit((issue) => ids.forEach((id) => { const r = findFrame(issue, id); if (r) fn(r.frame); }));
  return group(
    `${ids.length} frames selected`,
    row(
      btn("Align left", () => all((f) => (f.x = minX))),
      btn("Centres", () => all((f) => (f.x = round((minX + maxX) / 2 - f.w / 2, 2)))),
      btn("Align right", () => all((f) => (f.x = round(maxX - f.w, 2))))
    ),
    row(
      btn("Align top", () => all((f) => (f.y = minY))),
      btn("Middles", () => all((f) => (f.y = round((minY + maxY) / 2 - f.h / 2, 2)))),
      btn("Align bottom", () => all((f) => (f.y = round(maxY - f.h, 2))))
    ),
    row(btn("Duplicate", () => duplicateFrames(ids)), btn("Delete", () => deleteFrames(ids), "danger"))
  );
}

// ---------- page / section / issue ----------
function pageProps({ page, section, index }) {
  const pid = page.id;
  const setPage = (fn, key) => commit((issue) => fn(findPage(issue, pid).page), key);
  return group(
    `Page ${index + 1} (${sideOf(index) === "right" ? "right-hand" : "left-hand"})`,
    row(
      field("Background", colorInput(page.bg, (v) => setPage((p) => (v ? (p.bg = v) : delete p.bg)))),
      field("Page class", textInput(page.className, (v) => setPage((p) => (v ? (p.className = v) : delete p.className)), { placeholder: "dark" }))
    ),
    row(
      field("Page number", checkInput(page.folio !== false, (v) => setPage((p) => (v ? delete p.folio : (p.folio = false))))),
      field(
        "Section",
        selectInput(section.id, S.issue.sections.map((s) => [s.id, s.title || s.id]), (v) =>
          commit((issue) => {
            const r = findPage(issue, pid);
            r.section.pages.splice(r.section.pages.indexOf(r.page), 1);
            issue.sections.find((s) => s.id === v).pages.push(r.page);
          })
        )
      )
    ),
    row(
      btn("Mirror L↔R", () => setPage((p) => mirrorFrames(p.frames || [], S.mag.trim.w)), "", "Flip frame positions for the other side"),
      btn("Duplicate", () => duplicatePage(pid)),
      btn("Save as template", () => saveTemplate(page)),
      btn("Delete page", () => deletePage(pid), "danger")
    ),
    h("p.hint", {}, `Click a frame to edit it. Add frames with the toolbar. Drag images from the Images tab onto the page.`)
  );
}

function sectionProps(section) {
  const sid = section.id;
  const set = (k) => (v) => commit((issue) => {
    const s = issue.sections.find((x) => x.id === sid);
    if (v === "" || v === undefined) delete s[k];
    else s[k] = v;
  }, `sec:${sid}:${k}`);
  return group(
    "Section",
    field("Title", textInput(section.title, set("title"), { live: true }), true),
    row(field("Label / stamp", textInput(section.label, set("label"), { live: true })), field("Kind", selectInput(section.kind || "", ["", "cover", "front", "fiction", "nonfiction", "comic", "community", "back", "other"], set("kind")))),
    row(field("Author", textInput(section.author, set("author"), { live: true })), field("Artist", textInput(section.artist, set("artist"), { live: true }))),
    field("Hook (one line)", textInput(section.hook, set("hook"), { live: true }), true),
    row(
      field("Default story", selectInput(section.story || "", ["", ...Object.keys(S.stories)], set("story"))),
      field("In contents", checkInput(section.toc !== false, (v) => set("toc")(v ? undefined : false)))
    ),
    row(field("Running title", textInput(section.runningTitle, set("runningTitle"), { live: true })), field("Section class", textInput(section.className, set("className"))))
  );
}

function issueProps() {
  const set = (fn, key) => commit(fn, key);
  const iss = S.issue;
  return group(
    "Issue",
    field("Title", textInput(iss.title, (v) => set((i) => (i.title = v), "iss:title"), { live: true }), true),
    row(
      field("Number", numInput(iss.number, (v) => set((i) => (i.number = v ?? null)), { step: 1 })),
      field("Date", textInput(iss.date, (v) => set((i) => (i.date = v), "iss:date"), { live: true, placeholder: "বৈশাখ ১৪৩৪" }))
    ),
    field("Page-number offset", numInput(iss.folio?.offset ?? 0, (v) => set((i) => ((i.folio ||= {}).offset = Math.round(v || 0))), { step: 1 }), true),
    h("p.hint", {}, "Offset 0 → the cover is page 1. Set 1 to start numbering after the cover.")
  );
}

// ---------- actions (exported for keyboard shortcuts) ----------
export function deleteFrames(ids) {
  commit((issue) => {
    for (const id of ids) {
      const r = findFrame(issue, id);
      if (r) r.page.frames.splice(r.page.frames.indexOf(r.frame), 1);
    }
  });
  select([]);
}

export function duplicateFrames(ids, dx = 5, dy = 5) {
  const newIds = [];
  commit((issue) => {
    for (const id of ids) {
      const r = findFrame(issue, id);
      if (!r) continue;
      const c = { ...clone(r.frame), id: uid("f"), x: round(r.frame.x + dx, 2), y: round(r.frame.y + dy, 2) };
      r.page.frames.push(c);
      newIds.push(c.id);
    }
  });
  select(newIds);
}

function zOrder(id, how) {
  commit((issue) => {
    const r = findFrame(issue, id);
    const arr = r.page.frames;
    const i = arr.indexOf(r.frame);
    arr.splice(i, 1);
    if (how === "front") arr.push(r.frame);
    else if (how === "back") arr.unshift(r.frame);
    else arr.splice(Math.max(0, Math.min(arr.length, i + how)), 0, r.frame);
    for (const f of arr) delete f.z;
  });
}

async function saveTemplate(page) {
  let name = "";
  let label = "";
  const ok = await dialog(
    "Save page as template",
    h("div.form", {}, field("Template id (a-z, 0-9, -)", textInput("", (v) => (name = v), { live: true, placeholder: "my-opener" }), true), field("Label", textInput("", (v) => (label = v), { live: true }), true)),
    [{ label: "Cancel", value: false }, { label: "Save", value: true, primary: true }]
  );
  if (!ok || !name) return;
  const tplPage = clone(page);
  delete tplPage.id;
  delete tplPage.template;
  for (const f of tplPage.frames || []) {
    delete f.id;
    if (f.story) f.story = "$story";
  }
  try {
    await api("/api/templates", { method: "POST", json: { id: name, data: { label: label || name, description: "Saved from a page", page: tplPage } } });
    toast(`Template saved: magazine/templates/${name}.json`);
    emit("templates-changed");
  } catch (e) {
    toast(e.message, "error");
  }
}

on("focus-text", () => {
  emit("open-tab", "props");
  setTimeout(() => document.getElementById("inline-text")?.focus(), 30);
});
on("drag", (d) => {
  const ins = panel.querySelectorAll(".group:first-child .row:first-of-type input");
  if (ins.length === 4) [d.x, d.y, d.w, d.h].forEach((v, i) => (ins[i].value = round(v, 1)));
});
