// Text-flow engine: pours each story through its chain of text frames
// (in page order), splitting paragraphs word-by-word where a frame fills up.
import { storyBlocks, wordCount } from "./markdown.js";

const SPLITTABLE = new Set(["P", "LI", "BLOCKQUOTE", "UL", "OL", "DIV"]);

function overflows(el) {
  return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
}

/** Word boundaries in a block: [{node index, start, end}] over its text nodes. */
function wordMap(block) {
  const nodes = [];
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
  const words = [];
  nodes.forEach((n, ni) => {
    const re = /\S+/g;
    let m;
    while ((m = re.exec(n.data))) words.push({ ni, start: m.index, end: m.index + m[0].length });
  });
  return { nodes, words };
}

function textNodes(el) {
  const out = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) out.push(n);
  return out;
}

/** Clone of `block` keeping only words [0, k) (head) or [k, end) (tail). */
function cut(block, map, k, part) {
  const c = block.cloneNode(true);
  const nodes = textNodes(c);
  const range = document.createRange();
  if (part === "head") {
    const w = map.words[k - 1];
    range.setStart(nodes[w.ni], w.end);
    range.setEndAfter(c.lastChild);
  } else {
    const w = map.words[k];
    range.setStartBefore(c.firstChild);
    range.setEnd(nodes[w.ni], w.start);
  }
  range.deleteContents();
  // drop empty leftovers (e.g. empty <li>, <p>)
  for (const e of [...c.querySelectorAll("li,p")]) if (!e.textContent.trim() && !e.querySelector("img")) e.remove();
  return c;
}

function splitToFit(content, block) {
  const map = wordMap(block);
  const n = map.words.length;
  if (n < 2) return null;
  let lo = 0;
  let hi = n - 1; // at least one word must go to the tail
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const head = cut(block, map, mid, "head");
    content.appendChild(head);
    const ok = !overflows(content);
    head.remove();
    if (ok) lo = mid;
    else hi = mid - 1;
  }
  if (lo === 0) return null;
  const head = cut(block, map, lo, "head");
  const tail = cut(block, map, lo, "tail");
  head.classList.add("split-head");
  tail.classList.add("split-tail");
  tail.classList.remove("story-start", "has-dropcap");
  for (const d of tail.querySelectorAll(".dropcap")) d.remove();
  return [head, tail];
}

function waitImages(blocks) {
  const imgs = blocks.flatMap((b) => (b.tagName === "IMG" ? [b] : [...b.querySelectorAll("img")]));
  return Promise.all(
    imgs.map((img) => (img.complete ? null : new Promise((r) => {
      img.addEventListener("load", r, { once: true });
      img.addEventListener("error", r, { once: true });
      setTimeout(r, 8000);
    })))
  );
}

/** Flow one story into its frame contents (array of .frame-content elements). */
export async function flowStory(text, contents, base, isCancelled = () => false) {
  const { blocks } = storyBlocks(text, base);
  await waitImages(blocks);
  if (isCancelled()) return null;
  const queue = [...blocks];
  const perFrame = [];
  for (const content of contents) {
    content.innerHTML = "";
    content.closest(".frame")?.classList.remove("overflow", "overset");
    while (queue.length) {
      const block = queue[0];
      if (block.classList.contains("flow-break")) {
        queue.shift();
        if (content.childNodes.length) break;
        continue;
      }
      content.appendChild(block);
      if (!overflows(content)) {
        queue.shift();
        continue;
      }
      block.remove();
      const keepWhole = block.matches(".pullquote, .nosplit, .case-box, .flow-keep");
      if (SPLITTABLE.has(block.tagName) && !keepWhole && !block.querySelector("img")) {
        const parts = splitToFit(content, block);
        if (parts) {
          content.appendChild(parts[0]);
          queue[0] = parts[1];
        }
      } else if (!content.childNodes.length) {
        // too big for an empty frame (e.g. a tall image): place it anyway, flag it
        content.appendChild(block);
        queue.shift();
        content.closest(".frame")?.classList.add("overset");
      }
      break;
    }
    // keep headings with the text that follows them
    const last = content.lastElementChild;
    if (last && /^H[1-6]$/.test(last.tagName) && queue.length && content.children.length > 1) {
      last.remove();
      queue.unshift(last);
    }
    perFrame.push(content.children.length);
  }
  const remaining = queue.map((b) => b.textContent).join(" ").split(/\s+/).filter(Boolean).length;
  if (queue.length && contents.length) contents[contents.length - 1].closest(".frame")?.classList.add("overflow");
  return { overflow: queue.length > 0, remainingWords: remaining, frames: contents.length, words: wordCount(text) };
}

/** Make sure the theme fonts are loaded before measuring text. */
export async function loadFonts(families = []) {
  const loads = [];
  for (const fam of families) for (const w of ["400", "700"]) loads.push(document.fonts.load(`${w} 16px "${fam}"`, "অআকখ্ষ Aa"));
  await Promise.allSettled(loads);
  await document.fonts.ready;
}

/**
 * Flow every story found under `root`. Returns a report for the UI / CLI.
 */
export async function flowAll(root, stories, base, isCancelled = () => false) {
  const byStory = new Map();
  for (const c of root.querySelectorAll(".frame-content.flow[data-story]")) {
    const id = c.dataset.story;
    if (!byStory.has(id)) byStory.set(id, []);
    byStory.get(id).push(c);
  }
  const report = { stories: {}, missingStories: [], inlineOverflow: [] };
  for (const [id, contents] of byStory) {
    if (stories[id] === undefined) {
      report.missingStories.push(id);
      for (const c of contents) c.innerHTML = `<p class="missing-story">⚠ story “${id}” not found (stories/${id}.md)</p>`;
      continue;
    }
    const r = await flowStory(stories[id], contents, base, isCancelled);
    if (!r || isCancelled()) return null;
    report.stories[id] = r;
  }
  for (const c of root.querySelectorAll(".frame-text > .frame-content:not(.flow), .frame-toc > .frame-content")) {
    const fr = c.closest(".frame");
    const over = overflows(c);
    fr.classList.toggle("overflow", over);
    if (over) report.inlineOverflow.push(fr.dataset.frame);
  }
  return report;
}
