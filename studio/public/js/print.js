// Print view: renders the whole issue at real size for PDF export / snapshots.
// URL: /print.html?issue=ID&mode=digital|print|marks&pages=1-4,7&screen=1
// Sets window.__layoutDone / window.__layoutReport when finished (used by the CLI scripts).
import { api, h, parseRanges } from "./util.js";
import { allPages, folioNumber } from "./model.js";
import { renderPage } from "./render.js";
import { flowAll, loadFonts } from "./flow.js";

async function main() {
  const q = new URLSearchParams(location.search);
  const issueId = q.get("issue");
  const mode = q.get("mode") || "digital";
  const wanted = parseRanges(q.get("pages"));
  if (q.get("screen")) document.body.classList.add("screen");
  if (mode !== "digital") document.body.classList.add("for-press"); // press PDFs: white paper, no tint

  const state = await api("/api/state");
  const mag = state.magazine;
  const data = await api(`/api/issues/${encodeURIComponent(issueId)}`);
  const issue = data.issue;
  const base = `/magazine/issues/${issueId}/`;
  document.title = `${issue.title} · ${mode}`;

  const W = mag.trim.w;
  const H = mag.trim.h;
  const bleed = mode === "digital" ? 0 : mag.bleed ?? 3;
  const slug = mode === "marks" ? 10 : 0;
  const SW = W + 2 * (bleed + slug);
  const SH = H + 2 * (bleed + slug);
  document.getElementById("page-size").textContent = `@page { size: ${SW}mm ${SH}mm; margin: 0; }`;

  const root = document.getElementById("sheets");
  const ctx = { issue, mag, base, mode: "print" };
  const entries = allPages(issue);
  const sheets = [];
  const missingImages = [];
  for (const entry of entries) {
    const n = entry.index + 1;
    const sheet = h("div.sheet", { dataset: { number: String(n) }, style: { width: `${SW}mm`, height: `${SH}mm` } });
    if (bleed) sheet.classList.add("with-bleed");
    const page = renderPage(entry, ctx);
    page.style.left = `${bleed + slug}mm`;
    page.style.top = `${bleed + slug}mm`;
    if (!bleed) page.style.overflow = "hidden";
    sheet.append(page);
    if (slug) addCropMarks(sheet, { W, H, bleed, slug, label: `${mag.name} · ${issue.title} · পৃষ্ঠা ${folioNumber(issue, entry.index)} (${n})` });
    for (const img of page.querySelectorAll("img")) img.addEventListener("error", () => missingImages.push(img.getAttribute("src")));
    root.append(sheet);
    sheets.push({ sheet, n });
  }

  await loadFonts(mag.fonts || []);
  const flow = await flowAll(root, data.stories, base);
  await Promise.all(
    [...document.images].map((img) => (img.complete ? null : new Promise((r) => {
      img.addEventListener("load", r, { once: true });
      img.addEventListener("error", r, { once: true });
      setTimeout(r, 15000);
    })))
  );

  // checks
  const problems = [];
  for (const { page, index } of entries) {
    for (const f of page.frames || []) {
      if (f.x < -mag.bleed - 0.01 || f.y < -mag.bleed - 0.01 || f.x + f.w > W + mag.bleed + 0.01 || f.y + f.h > H + mag.bleed + 0.01)
        problems.push({ page: index + 1, frame: f.id, problem: "extends beyond the bleed" });
      if (f.type === "image" && !f.src) problems.push({ page: index + 1, frame: f.id, problem: "empty image frame" });
    }
  }
  const used = new Set(Object.keys(flow.stories));
  const unusedStories = Object.keys(data.stories).filter((s) => !used.has(s));

  if (wanted) for (const { sheet, n } of sheets) if (!wanted.has(n)) sheet.remove();

  window.__layoutReport = {
    issue: issueId,
    title: issue.title,
    mode,
    pageCount: entries.length,
    trim: `${W}×${H} mm`,
    sections: issue.sections.map((s) => ({ id: s.id, title: s.title, pages: s.pages.length })),
    stories: flow.stories,
    missingStories: flow.missingStories,
    unusedStories,
    inlineOverflow: flow.inlineOverflow,
    missingImages: [...new Set(missingImages)],
    problems,
  };
  window.__layoutDone = true;
}

function addCropMarks(sheet, { W, H, bleed, slug, label }) {
  const o = bleed + slug; // trim origin
  const len = slug - 2;
  const t = 0.25; // mm line
  const marks = [];
  for (const x of [o, o + W]) {
    marks.push({ left: x - t / 2, top: 0, width: t, height: len });
    marks.push({ left: x - t / 2, top: o + H + bleed + 2, width: t, height: len });
  }
  for (const y of [o, o + H]) {
    marks.push({ left: 0, top: y - t / 2, width: len, height: t });
    marks.push({ left: o + W + bleed + 2, top: y - t / 2, width: len, height: t });
  }
  for (const m of marks)
    sheet.append(h("div.crop", { style: { left: `${m.left}mm`, top: `${m.top}mm`, width: `${m.width}mm`, height: `${m.height}mm` } }));
  sheet.append(h("div.slug-info", { style: { left: `${o}mm`, top: `${o + H + bleed + 4}mm` } }, label));
}

main().catch((e) => {
  console.error(e);
  window.__layoutError = e.message || String(e);
});
