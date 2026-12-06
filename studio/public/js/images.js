// Right panel → Images: Nano Banana generator + the issue's asset library.
import { S, on, emit, commit, select, refreshAssets, uploadFile, issueBase, toast, currentPage } from "./core.js";
import { h, api, round, uid } from "./util.js";
import { findFrame, findPage, nearestAspect, ASPECTS, marginBox, sideOf } from "./model.js";
import { btn, field, selectInput, checkInput, textArea } from "./ui.js";
import { scrollToPage } from "./canvas.js";

const panel = document.getElementById("tab-images");
const G = {
  prompt: "",
  house: true,
  useSel: true,
  model: null,
  aspect: "auto",
  size: null,
  count: 1,
  refs: [],
  busy: false,
  filter: "all",
  picked: null,
  highlight: new Set(),
};

const selectedImageFrame = () => {
  if (S.sel.length !== 1) return null;
  const r = findFrame(S.issue, S.sel[0]);
  return r && r.frame.type === "image" ? r : null;
};

export function renderImagesTab() {
  const im = S.mag.image || {};
  G.model ||= im.defaultModel || "gemini-nano-banana-2.1";
  G.size ||= im.defaultSize || "2K";
  const sel = selectedImageFrame();
  // pre-fill the prompt with the selected frame's art brief (once per selection)
  if (sel && sel.frame.id !== G.briefFrame) {
    G.briefFrame = sel.frame.id;
    if (sel.frame.prompt) {
      G.prompt = sel.frame.prompt;
      G.useSel = false; // a brief describes a new picture; don't edit the interim image
    }
  }
  panel.replaceChildren();

  // ----- generator -----
  const gen = h("div.group.gen");
  gen.append(h("div.group-title", {}, "Nano Banana · generate an image"));
  if (!S.hasKey) gen.append(h("p.warn-inline", {}, "No GEMINI_API_KEY in .env: generation is disabled."));
  const prompt = textArea(G.prompt, (v) => (G.prompt = v), { rows: 5, placeholder: "Describe the scene (English works best). e.g. A deserted ferry landing on a Sundarbans river at midnight, one hurricane lantern, passengers with faces hidden…" });
  gen.append(prompt);
  const autoLabel = sel ? `Auto (frame ${nearestAspect(sel.frame.w, sel.frame.h)})` : "Auto (1:1)";
  gen.append(
    h("div.row", {}, field("House style", checkInput(G.house, (v) => (G.house = v)))),
    sel?.frame.src ? h("div.row", {}, field("Edit the selected frame's image (use it as reference)", checkInput(G.useSel, (v) => (G.useSel = v)))) : null,
    h(
      "div.row",
      {},
      field("Model", selectInput(G.model, (im.models || []).map((m) => [m.id, m.label]), (v) => (G.model = v))),
      field("Aspect", selectInput(G.aspect, [["auto", autoLabel], ...ASPECTS], (v) => (G.aspect = v)))
    ),
    h(
      "div.row",
      {},
      field("Size", selectInput(G.size, im.sizes || ["1K", "2K", "4K"], (v) => (G.size = v))),
      field("Variants", selectInput(String(G.count), ["1", "2", "3", "4"], (v) => (G.count = Number(v))))
    )
  );
  if (G.refs.length)
    gen.append(
      h("div.refs", {}, h("span.hint", {}, "References: "), ...G.refs.map((r) => h("span.chip", { title: r }, h("img", { src: issueBase() + r }), h("button.icon", { type: "button", onclick: () => { G.refs = G.refs.filter((x) => x !== r); renderImagesTab(); } }, "✕"))))
    );
  const go = btn(G.busy ? "Generating…" : sel ? "Generate → selected frame" : "Generate", generate, "primary");
  go.disabled = G.busy || !S.hasKey;
  gen.append(h("div.row", {}, go, h("span.hint", { id: "gen-status" }, "")));
  gen.append(h("details.hint", {}, h("summary", {}, "House style text (magazine/style-prompt.txt)"), h("pre.style-prompt", {}, S.stylePrompt || "(empty)")));
  panel.append(gen);

  // ----- assets -----
  const fileIn = h("input", { type: "file", accept: "image/*", multiple: true, style: { display: "none" } });
  fileIn.addEventListener("change", async () => {
    for (const f of fileIn.files) {
      try {
        await uploadFile(f);
      } catch (e) {
        toast(e.message, "error");
      }
    }
    toast(`Uploaded ${fileIn.files.length} image(s)`);
  });
  const list = S.assets.filter((a) => (G.filter === "ai" ? a.meta?.ai : G.filter === "up" ? !a.meta?.ai : true));
  panel.append(
    h(
      "div.assets-head",
      {},
      h("div.group-title", {}, `Assets (${S.assets.length})`),
      selectInput(G.filter, [["all", "All"], ["ai", "AI generated"], ["up", "Uploads/other"]], (v) => { G.filter = v; renderImagesTab(); }),
      btn("Upload…", () => fileIn.click()),
      fileIn
    ),
    h("p.hint", {}, "Drag a thumbnail onto a page (or onto an image frame to replace its picture). Click for details.")
  );
  const grid = h("div.asset-grid");
  for (const a of list) {
    const card = h(
      `div.asset${G.picked === a.path ? ".active" : ""}${G.highlight.has(a.path) ? ".new" : ""}`,
      { draggable: true, title: a.path, onclick: () => { G.picked = a.path; renderImagesTab(); } },
      h("img", { src: issueBase() + a.path + `?v=${Math.round(a.mtime)}`, loading: "lazy", draggable: false }),
      a.meta?.ai ? h("span.ai-badge", {}, "AI") : null
    );
    card.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/x-asset", a.path);
      e.dataTransfer.effectAllowed = "copy";
    });
    grid.append(card);
  }
  panel.append(grid);
  if (G.picked) panel.append(assetDetail(S.assets.find((a) => a.path === G.picked)));
}

function assetDetail(a) {
  if (!a) return h("div");
  const sel = selectedImageFrame();
  const m = a.meta || {};
  return h(
    "div.group.asset-detail",
    {},
    h("div.group-title", {}, a.path.replace(/^assets\//, "")),
    h("img.preview", { src: issueBase() + a.path + `?v=${Math.round(a.mtime)}` }),
    m.ai ? h("p.hint", {}, `AI · ${m.model || ""} · ${m.aspectRatio || ""} ${m.imageSize || ""}`) : m.process ? h("p.hint", {}, `${m.process} of ${m.derivedFrom}`) : null,
    m.prompt ? h("p.prompt", {}, m.prompt) : null,
    h(
      "div.row",
      {},
      sel ? btn("Put in selected frame", () => { commit((issue) => (findFrame(issue, sel.frame.id).frame.src = a.path)); }, "primary") : null,
      btn("Place on page", () => placeOnPage(a))
    ),
    h(
      "div.row",
      {},
      btn("+ Reference", () => { if (!G.refs.includes(a.path)) G.refs.push(a.path); renderImagesTab(); }),
      m.prompt ? btn("Reuse prompt", () => { G.prompt = m.prompt; renderImagesTab(); }) : null,
      btn("Darkroom", () => darkroom(a.path)),
      btn("Line art", () => darkroom(a.path, null, { bitmap: 128 }), "", "1-bit etching-style line art")
    )
  );
}

async function placeOnPage(a) {
  const cur = currentPage();
  if (!cur) return;
  const dims = await new Promise((res) => {
    const i = new Image();
    i.onload = () => res({ w: i.naturalWidth, h: i.naturalHeight });
    i.onerror = () => res({ w: 4, h: 3 });
    i.src = issueBase() + a.path;
  });
  const m = marginBox(S.mag, sideOf(cur.index));
  const w = Math.min(m.w, 100);
  const hh = round((w * dims.h) / dims.w, 1);
  const id = uid("f");
  commit((issue) => findPage(issue, cur.page.id).page.frames.push({ id, type: "image", x: round(m.x + (m.w - w) / 2, 1), y: round(m.y + 10, 1), w, h: hh, src: a.path, fit: "cover" }));
  select([id], cur.page.id);
  scrollToPage(cur.page.id);
}

async function generate() {
  if (!G.prompt.trim()) return toast("Write a prompt first", "error");
  const sel = selectedImageFrame();
  const refs = [...G.refs];
  if (sel?.frame.src && G.useSel && !refs.includes(sel.frame.src)) refs.unshift(sel.frame.src);
  const aspect = G.aspect === "auto" ? (sel ? nearestAspect(sel.frame.w, sel.frame.h) : "1:1") : G.aspect;
  G.busy = true;
  renderImagesTab();
  const status = document.getElementById("gen-status");
  const t0 = Date.now();
  const timer = setInterval(() => status && (status.textContent = `${Math.round((Date.now() - t0) / 1000)} s…`), 500);
  try {
    const r = await api(`/api/issues/${encodeURIComponent(S.issueId)}/generate`, {
      method: "POST",
      json: { prompt: G.prompt, houseStyle: G.house, model: G.model, aspectRatio: aspect, imageSize: G.size, count: G.count, refs },
    });
    await refreshAssets();
    G.highlight = new Set(r.assets);
    G.picked = r.assets[0];
    if (sel && r.assets[0]) commit((issue) => { const f = findFrame(issue, sel.frame.id); if (f) f.frame.src = r.assets[0]; });
    toast(`Generated ${r.assets.length} image(s)${r.errors?.length ? ` (${r.errors.length} failed)` : ""}`);
  } catch (e) {
    toast(e.message, "error", 9000);
  } finally {
    clearInterval(timer);
    G.busy = false;
    renderImagesTab();
  }
}

export async function darkroom(path, frameId = null, opts = {}) {
  const t = toast("Darkroom pass running…");
  try {
    const r = await api(`/api/issues/${encodeURIComponent(S.issueId)}/darkroom`, { method: "POST", json: { asset: path, ...opts } });
    await refreshAssets();
    G.picked = r.path;
    G.highlight = new Set([r.path]);
    const target = frameId || selectedImageFrame()?.frame.id;
    if (target) commit((issue) => { const f = findFrame(issue, target); if (f && f.frame.src === path) f.frame.src = r.path; });
    toast(`Created ${r.path}`);
  } catch (e) {
    toast(e.message, "error", 9000);
  } finally {
    t.remove();
    renderImagesTab();
  }
}

on("darkroom", (path, frameId) => darkroom(path, frameId));
on("assets", () => S.tab === "images" && renderImagesTab());
