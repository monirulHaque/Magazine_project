// Page renderer shared by the editor and the print/PDF view.
// Units are real millimetres so the screen layout equals the printed layout.
import { h, bn, esc } from "./util.js";
import { inlineHTML } from "./markdown.js";
import { sideOf, folioNumber, substitute, pageContext, guideLines, sectionStartIndex } from "./model.js";

const num = (v, d = 0) => (v === undefined || v === null || v === "" || Number.isNaN(Number(v)) ? d : Number(v));

function frameStyle(f, z) {
  const s = f.style || {};
  const st = {
    left: `${num(f.x)}mm`,
    top: `${num(f.y)}mm`,
    width: `${Math.max(1, num(f.w, 10))}mm`,
    height: `${Math.max(1, num(f.h, 10))}mm`,
    zIndex: String(num(f.z, z)),
  };
  if (f.rotate) st.transform = `rotate(${num(f.rotate)}deg)`;
  if (s.fill) st.background = s.fill;
  if (s.color) st.color = s.color;
  if (s.stroke && num(s.strokeWidth) > 0) st.border = `${num(s.strokeWidth)}pt solid ${s.stroke}`;
  if (s.radius) st.borderRadius = `${num(s.radius)}mm`;
  if (s.opacity !== undefined && s.opacity !== "") st.opacity = String(num(s.opacity, 1));
  if (s.blend) st.mixBlendMode = s.blend;
  return st;
}

function contentStyle(f) {
  const s = f.style || {};
  const st = {};
  if (s.padding) st.padding = `${num(s.padding)}mm`;
  if (s.fontSize) st.fontSize = `${num(s.fontSize)}pt`;
  if (s.lineHeight) st.lineHeight = String(s.lineHeight);
  if (s.align) st.textAlign = s.align;
  if (s.font) st.fontFamily = s.font;
  if (s.vAlign && f.type === "text" && !f.story) {
    st.display = "flex";
    st.flexDirection = "column";
    st.justifyContent = { top: "flex-start", middle: "center", bottom: "flex-end" }[s.vAlign] || "flex-start";
  }
  return st;
}

function tocHTML(issue, mag) {
  const starts = sectionStartIndex(issue);
  const rows = [];
  for (const s of issue.sections) {
    if (s.toc === false || starts[s.id] === null) continue;
    const n = folioNumber(issue, starts[s.id]);
    rows.push(`<div class="toc-entry">
      <div class="toc-num">${bn(n)}</div>
      <div class="toc-body">
        ${s.label ? `<div class="toc-label">${esc(s.label)}</div>` : ""}
        <div class="toc-title">${esc(s.title || "")}</div>
        ${s.author ? `<div class="toc-author">${esc(s.author)}</div>` : ""}
        ${s.hook ? `<div class="toc-hook">${esc(s.hook)}</div>` : ""}
      </div></div>`);
  }
  return rows.join("");
}

function renderFrame(f, i, ctx) {
  const { base, mode, issue, mag } = ctx;
  const el = h(`div.frame.frame-${f.type}`, { dataset: { frame: f.id }, style: frameStyle(f, i + 1) });
  if (f.className) el.classList.add(...String(f.className).split(/\s+/).filter(Boolean));
  if (f.locked) el.classList.add("locked");

  if (f.type === "text") {
    const c = h("div.frame-content", { style: contentStyle(f) });
    const cols = Math.max(1, num(f.columns, 1));
    if (f.story) {
      c.classList.add("story-text", "flow");
      c.dataset.story = f.story;
      c.style.columnCount = String(cols);
      c.style.columnGap = `${num(f.gutter, 5)}mm`;
      if (mode === "edit") el.append(h("div.story-tag", {}, f.story));
    } else {
      if (cols > 1) {
        c.style.columnCount = String(cols);
        c.style.columnGap = `${num(f.gutter, 5)}mm`;
      }
      c.innerHTML = inlineHTML(substitute(f.text, ctx.pctx), base);
    }
    el.append(c);
  } else if (f.type === "image") {
    if (f.src) {
      const flt = f.filter || {};
      const filters = [];
      if (flt.grayscale !== undefined && flt.grayscale !== "") filters.push(`grayscale(${num(flt.grayscale)})`);
      if (flt.contrast !== undefined && flt.contrast !== "") filters.push(`contrast(${num(flt.contrast, 1)})`);
      if (flt.brightness !== undefined && flt.brightness !== "") filters.push(`brightness(${num(flt.brightness, 1)})`);
      const src = /^(https?:|data:|\/)/.test(f.src) ? f.src : base + f.src;
      const img = h("img.frame-img", {
        src,
        alt: f.alt || "",
        draggable: false,
        style: {
          objectFit: f.fit || "cover",
          objectPosition: `${num(f.posX, 50)}% ${num(f.posY, 50)}%`,
          transform: num(f.scale, 1) !== 1 ? `scale(${num(f.scale, 1)})` : "",
          transformOrigin: `${num(f.posX, 50)}% ${num(f.posY, 50)}%`,
          filter: filters.join(" "),
        },
      });
      el.append(h("div.img-clip", {}, img));
    } else if (mode === "edit") {
      el.append(h("div.img-empty", {}, "ছবি", h("small", {}, "drop an image here")));
    }
    if (f.caption) el.append(h("div.img-caption", { html: inlineHTML(substitute(f.caption, ctx.pctx), base) }));
  } else if (f.type === "toc") {
    el.append(h("div.frame-content.toc", { style: contentStyle(f), html: tocHTML(issue, mag) }));
  } else if (f.type === "shape" && f.text) {
    el.append(h("div.frame-content", { style: contentStyle(f), html: inlineHTML(substitute(f.text, ctx.pctx), base) }));
  }
  if (f.css) el.style.cssText += ";" + f.css;
  return el;
}

/**
 * Render one page.
 * ctx: {issue, mag, base, mode: "edit"|"print"}
 */
/**
 * SVG filters the theme refers to with `filter: url(#ink)`. "ink" turns a picture into dark
 * ink whose opacity follows its darkness, so pale areas show the paper underneath. It looks
 * like `mix-blend-mode: multiply` but, unlike a blend mode, does not make Chrome wrap the whole
 * page (text included) in a PDF transparency group, which breaks copying text in Chrome's viewer.
 */
function ensureFilters() {
  if (typeof document === "undefined" || document.getElementById("mag-filters")) return;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.id = "mag-filters";
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  // ink colour (warm black) + alpha = contrast * (1 - luminance)
  svg.innerHTML = `<filter id="ink" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values="0 0 0 0 .10  0 0 0 0 .075  0 0 0 0 .055  -.2255 -.7581 -.0765 0 1.03"/>
  </filter>`;
  document.body.append(svg);
}

export function renderPage(entry, ctx) {
  ensureFilters();
  const { page, section, index } = entry;
  const { mag, issue, mode } = ctx;
  const side = sideOf(index);
  const W = mag.trim.w;
  const H = mag.trim.h;
  const bleed = mag.bleed ?? 3;
  const pctx = pageContext(issue, mag, section, index);

  const el = h(`div.page.page-${side}`, {
    dataset: { page: page.id, index: String(index), section: section.id, kind: section.kind || "" },
    style: { width: `${W}mm`, height: `${H}mm` },
  });
  if (page.className) el.classList.add(...String(page.className).split(/\s+/).filter(Boolean));
  if (section.className) el.classList.add(...String(section.className).split(/\s+/).filter(Boolean));

  // background reaches into the bleed
  const bg = h("div.page-bg", { style: { inset: `-${bleed}mm` } });
  if (page.bg) bg.style.background = page.bg;
  if (page.bgImage) {
    bg.style.backgroundImage = `url("${ctx.base}${page.bgImage}")`;
    bg.style.backgroundSize = "cover";
    bg.style.backgroundPosition = "center";
  }
  el.append(bg);

  const frames = page.frames || [];
  frames.forEach((f, i) => el.append(renderFrame(f, i, { ...ctx, pctx })));

  // folio (page number + magazine name or section name)
  const n = folioNumber(issue, index);
  if (mag.folio?.show !== false && page.folio !== false && n >= 1) {
    const fol = h(`div.folio.folio-${side}`, {}, h("span.folio-num", {}, bn(n)));
    if (mag.folio?.label === "magazine") fol.append(h("span.folio-sec", {}, mag.name));
    else if (mag.folio?.showSection !== false && section.title && section.kind !== "cover") fol.append(h("span.folio-sec", {}, section.runningTitle || section.title));
    el.append(fol);
  }

  // vertical section label on the outer edge (like a bookmark tab), on story / non-fiction pages
  const edge = page.edgeLabel ?? section.edgeLabel ?? section.label;
  const edgeKinds = mag.edgeLabel?.kinds || ["fiction", "nonfiction", "comic", "community"];
  if (mag.edgeLabel?.show !== false && page.edgeLabel !== false && edge && edgeKinds.includes(section.kind)) {
    el.append(h(`div.edge-label.edge-${side}`, { style: { top: `${num(mag.edgeLabel?.top, 26)}mm` } }, h("span", {}, edge)));
  }

  if (mode === "edit") {
    const g = guideLines(mag, side);
    const guides = h("div.guides");
    guides.append(h("div.guide-margin", { style: { left: `${g.box.x}mm`, top: `${g.box.y}mm`, width: `${g.box.w}mm`, height: `${g.box.h}mm` } }));
    const n = mag.columns?.count || 1;
    const gut = mag.columns?.gutter || 0;
    for (let i = 0; i < n; i++) {
      guides.append(
        h("div.guide-col", { style: { left: `${g.box.x + i * (g.colWidth + gut)}mm`, top: `${g.box.y}mm`, width: `${g.colWidth}mm`, height: `${g.box.h}mm` } })
      );
    }
    guides.append(h("div.guide-bleed", { style: { inset: `-${bleed}mm` } }));
    el.append(guides);
  }
  return el;
}

/** Cheap signature to decide whether a cached page element can be reused. */
export function pageSignature(entry, ctx) {
  const { page, section, index } = entry;
  const hasToc = (page.frames || []).some((f) => f.type === "toc");
  const tocSig = hasToc ? JSON.stringify(ctx.issue.sections.map((s) => [s.id, s.title, s.label, s.author, s.hook, s.toc, s.pages.length])) : "";
  const sec = { t: section.title, l: section.label, a: section.author, ar: section.artist, hk: section.hook, sub: section.subtitle, c: section.className, k: section.kind, rt: section.runningTitle };
  return JSON.stringify([page, sec, index, ctx.issue.folio, ctx.issue.title, ctx.issue.date, ctx.magVersion, tocSig, ctx.assetsVersion]);
}
