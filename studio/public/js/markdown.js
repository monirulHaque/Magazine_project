// Markdown → HTML for stories and text frames (Bangla-safe; raw HTML allowed).
import { marked } from "/vendor/marked.esm.js";

marked.use({
  gfm: true,
  breaks: false,
  renderer: {
    image(token) {
      const alt = token.text || "";
      const cap = token.title || alt;
      return `<figure class="fig"><img src="${token.href}" alt="${alt.replace(/"/g, "&quot;")}">${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
    },
  },
});

/** Split YAML-ish front matter (key: value lines between --- fences). */
export function parseFrontMatter(text) {
  const m = String(text ?? "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: String(text ?? "") };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^\s*([A-Za-z0-9_-]+)\s*:\s*(.*?)\s*$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return { meta, body: text.slice(m[0].length) };
}

function preprocess(md) {
  return md
    .replace(/<!--\s*next-frame\s*-->/gi, '\n<div class="flow-break"></div>\n')
    .replace(/<!--\s*next-column\s*-->/gi, '\n<div class="col-break"></div>\n');
}

function fixImages(root, base) {
  for (const img of root.querySelectorAll("img")) {
    const src = img.getAttribute("src") || "";
    if (src && !/^(https?:|data:|\/)/i.test(src)) img.setAttribute("src", base + src);
    img.decoding = "sync";
  }
  // <p><figure/></p> is invalid HTML: unwrap
  for (const p of root.querySelectorAll("p")) {
    if (p.children.length === 1 && p.firstElementChild.tagName === "FIGURE" && !p.textContent.replace(p.firstElementChild.textContent, "").trim()) {
      p.replaceWith(p.firstElementChild);
    }
  }
  for (const p of [...root.querySelectorAll("p")]) if (!p.innerHTML.trim()) p.remove();
}

function wrapDropCap(p) {
  const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  const node = walker.nextNode();
  if (!node) return;
  const text = node.data.replace(/^\s+/, "");
  if (!text) return;
  const seg = new Intl.Segmenter("bn", { granularity: "grapheme" });
  const first = seg.segment(text)[Symbol.iterator]().next().value?.segment || text[0];
  const span = document.createElement("span");
  span.className = "dropcap";
  span.textContent = first;
  node.data = text.slice(first.length);
  node.parentNode.insertBefore(span, node);
}

/** Story markdown → array of top-level block elements (detached). */
export function storyBlocks(text, base) {
  const { meta, body } = parseFrontMatter(text);
  const div = document.createElement("div");
  div.innerHTML = marked.parse(preprocess(body));
  fixImages(div, base);
  const blocks = [...div.children];
  if (blocks[0]) blocks[0].classList.add("story-start");
  const dropcap = String(meta.dropcap ?? "false") === "true";
  if (dropcap) {
    const firstP = blocks.find((b) => b.tagName === "P");
    if (firstP) {
      wrapDropCap(firstP);
      firstP.classList.add("has-dropcap");
    }
  }
  return { blocks, meta };
}

/** Inline (frame) markdown → HTML string */
export function inlineHTML(text, base) {
  const div = document.createElement("div");
  div.innerHTML = marked.parse(preprocess(String(text ?? "")));
  fixImages(div, base);
  return div.innerHTML;
}

export function wordCount(text) {
  const { body } = parseFrontMatter(text);
  return body.replace(/<[^>]+>/g, " ").replace(/[#>*_`\-!\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
}
