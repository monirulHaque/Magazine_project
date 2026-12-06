// Right panel → Story: write/edit story Markdown files that flow through frames.
import { S, on, emit, commit, setStory, toast } from "./core.js";
import { h, bn, debounce, uid } from "./util.js";
import { allPages, findPage } from "./model.js";
import { wordCount } from "./markdown.js";
import { dialog, field, textInput, selectInput, btn } from "./ui.js";
import { reflow, renderNow, frameEl, scrollToPage } from "./canvas.js";

const panel = document.getElementById("tab-story");
let ta = null;
let lastTyped = 0;
const reflowSoon = debounce(() => reflow(), 350);

export function renderStoryTab() {
  const ids = Object.keys(S.stories).sort();
  if (!S.storyId || S.stories[S.storyId] === undefined) S.storyId = ids[0] || null;
  panel.replaceChildren();
  const head = h(
    "div.row",
    {},
    selectInput(S.storyId || "", ids.length ? ids : [["", "(no stories yet)"]], (v) => {
      S.storyId = v;
      renderStoryTab();
    }),
    btn("+ New", newStory),
    btn("Show", () => showStoryInLayout(S.storyId), "", "Scroll to the story's first frame")
  );
  panel.append(head);
  if (!S.storyId) {
    panel.append(h("p.hint", {}, "Create a story, then place it with a “+ Story” frame or a section template."));
    return;
  }
  panel.append(h("div.story-info", { id: "story-info" }));
  const tools = h(
    "div.md-tools",
    {},
    tool("B", "Bold", () => wrap("**", "**")),
    tool("I", "Italic", () => wrap("*", "*")),
    tool("H2", "Heading", () => linePrefix("## ")),
    tool("H3", "Sub-heading", () => linePrefix("### ")),
    tool("❝", "Quote", () => linePrefix("> ")),
    tool("Pull quote", "Large pull quote (kept whole)", () => insert('\n\n<div class="pullquote">উদ্ধৃতি এখানে</div>\n\n')),
    tool("✦", "Scene break", () => insert("\n\n---\n\n")),
    tool("Image", "Insert an image from assets", insertImage),
    tool("⤓ frame", "Continue in the next frame", () => insert("\n\n<!-- next-frame -->\n\n")),
    tool("⫽ col", "Continue in the next column", () => insert("\n\n<!-- next-column -->\n\n")),
    tool("Drop cap", "Toggle a drop cap on the first paragraph", toggleDropcap)
  );
  ta = h("textarea.story-editor.bn", { spellcheck: false });
  ta.value = S.stories[S.storyId] ?? "";
  ta.addEventListener("input", () => {
    lastTyped = Date.now();
    setStory(S.storyId, ta.value);
    reflowSoon();
    updateInfo();
  });
  panel.append(tools, ta, h("p.hint", {}, "Markdown. Blank line = new paragraph. Front matter `dropcap: true` adds a drop cap. Images: ![caption](assets/file.png)."));
  updateInfo();
}

const tool = (label, title, fn) => h("button", { type: "button", title, onclick: fn }, label);

function edit(fn) {
  if (!ta) return;
  const { selectionStart: a, selectionEnd: b, value: v } = ta;
  const r = fn(v, a, b);
  ta.value = r.value;
  ta.focus();
  ta.setSelectionRange(r.a, r.b);
  ta.dispatchEvent(new Event("input"));
}
const wrap = (l, r) => edit((v, a, b) => ({ value: v.slice(0, a) + l + v.slice(a, b) + r + v.slice(b), a: a + l.length, b: b + l.length }));
const insert = (s) => edit((v, a, b) => ({ value: v.slice(0, a) + s + v.slice(b), a: a + s.length, b: a + s.length }));
const linePrefix = (p) =>
  edit((v, a, b) => {
    const start = v.lastIndexOf("\n", a - 1) + 1;
    return { value: v.slice(0, start) + p + v.slice(start), a: a + p.length, b: b + p.length };
  });

function toggleDropcap() {
  edit((v) => {
    let out;
    if (/^---\r?\n[\s\S]*?\r?\n---/.test(v)) {
      out = /dropcap:\s*true/.test(v) ? v.replace(/dropcap:\s*true/, "dropcap: false") : /dropcap:\s*\w+/.test(v) ? v.replace(/dropcap:\s*\w+/, "dropcap: true") : v.replace(/^---\r?\n/, "---\ndropcap: true\n");
    } else out = `---\ndropcap: true\n---\n\n${v}`;
    return { value: out, a: 0, b: 0 };
  });
}

async function insertImage() {
  if (!S.assets.length) return toast("No images yet: add some in the Images tab");
  let path = S.assets[0].path;
  let cap = "";
  const ok = await dialog(
    "Insert image in story",
    h("div.form", {}, field("Image", selectInput(path, S.assets.map((a) => a.path), (v) => (path = v)), true), field("Caption", textInput("", (v) => (cap = v), { live: true }), true)),
    [{ label: "Cancel", value: false }, { label: "Insert", value: true, primary: true }]
  );
  if (ok) insert(`\n\n![${cap}](${path})\n\n`);
}

async function newStory() {
  let id = "";
  const ok = await dialog("New story", h("div.form", {}, field("Story id (file name, a-z 0-9 -)", textInput("", (v) => (id = v), { live: true, placeholder: "shesh-kheyar-jatri" }), true)), [
    { label: "Cancel", value: false },
    { label: "Create", value: true, primary: true },
  ]);
  if (!ok) return;
  id = id.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || uid("story");
  if (S.stories[id] !== undefined) return toast("A story with that id exists");
  setStory(id, "---\ndropcap: true\n---\n\nএখানে লেখা শুরু করুন…\n");
  S.storyId = id;
  renderStoryTab();
  toast(`Created stories/${id}.md. Place it with “+ Story” or set a frame's source to this story.`);
}

function framesOf(id) {
  const out = [];
  for (const e of allPages(S.issue)) for (const f of e.page.frames || []) if (f.type === "text" && f.story === id) out.push({ f, e });
  return out;
}

function showStoryInLayout(id) {
  const fr = framesOf(id)[0];
  if (fr) scrollToPage(fr.e.page.id);
  else toast("This story isn't placed in any frame yet");
}

function updateInfo() {
  const box = document.getElementById("story-info");
  if (!box || !S.storyId) return;
  const r = S.report?.stories?.[S.storyId];
  const frames = framesOf(S.storyId).length;
  const words = wordCount(S.stories[S.storyId] || "");
  box.replaceChildren(
    ...[
      h("span", {}, `${S.storyId}.md · ${bn(words)} শব্দ · ${frames} frame${frames === 1 ? "" : "s"}`),
      !frames ? h("span.warn-inline", {}, " · not placed") : null,
      r?.overflow ? h("span.warn-inline", {}, ` · ⚠ ${bn(r.remainingWords)} words don't fit `) : frames ? h("span.ok-inline", {}, " · fits ✓") : null,
      r?.overflow ? btn("Add pages to fit", () => autoFit(S.storyId), "primary small") : null,
    ].filter(Boolean)
  );
}

/** Append continuation pages (copies of the last page's frames for this story) until it fits. */
export async function autoFit(id) {
  for (let n = 0; n < 40; n++) {
    const r = S.report?.stories?.[id];
    if (!r || !r.overflow) {
      toast(n ? `Added ${n} page(s): story fits` : "Story already fits");
      return;
    }
    const chain = framesOf(id);
    const last = chain[chain.length - 1];
    if (!last) return;
    commit((issue) => {
      const pr = findPage(issue, last.e.page.id);
      const frames = pr.page.frames.filter((f) => f.type === "text" && f.story === id).map((f) => ({ ...structuredClone(f), id: uid("f") }));
      const page = { id: uid("p"), frames };
      if (pr.page.className) page.className = pr.page.className;
      if (pr.page.bg) page.bg = pr.page.bg;
      if (pr.page.template) page.template = pr.page.template;
      pr.section.pages.splice(pr.section.pages.indexOf(pr.page) + 1, 0, page);
    });
    await renderNow();
  }
  toast("Stopped after 40 pages: check the frame sizes", "error");
}

on("open-story", (id) => {
  S.storyId = id;
  emit("open-tab", "story");
  renderStoryTab();
  setTimeout(() => ta?.focus(), 30);
});
on("report", updateInfo);

/** Called when a story file changed on disk. Skips if you typed in it during the last 3 s. */
export function storyChangedOnDisk(id, text) {
  if (id === S.storyId && Date.now() - lastTyped < 3000) return false;
  S.stories[id] = text;
  if (id === S.storyId && ta && ta.value !== text) {
    const pos = ta.selectionStart;
    ta.value = text;
    ta.setSelectionRange(pos, pos);
    updateInfo();
  }
  return true;
}
