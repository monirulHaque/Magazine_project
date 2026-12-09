// Flipbook viewer: lays the issue out once (same renderer as the PDF), then shows it as a page-turning book.
// URL: /flip.html?issue=ID[&embed=1]#p=12   (embed = inside the studio: shows a close button)
import { api, h, bn, MM } from "./util.js";
import { allPages } from "./model.js";
import { renderPage } from "./render.js";
import { flowAll, loadFonts } from "./flow.js";

const $ = (id) => document.getElementById(id);
const q = new URLSearchParams(location.search);
const embedded = q.has("embed");
const FLIP_MS = 700;

const V = {
  issueId: q.get("issue"),
  pages: [], // laid-out page elements (in #fb-store)
  texts: [], // plain text per page (search)
  pw: 0, ph: 0,
  single: false, // one page at a time (narrow / portrait screens)
  view: 0, // double: spread index; single: page index
  zoom: 1,
  busy: null, // running flip {finish()}
  muted: localStorage.getItem("fb-muted") === "1",
  panel: null,
};

// ---------- build ----------
async function build(keepPage) {
  $("fb-loading").hidden = false;
  const state = await api("/api/state");
  if (!V.issueId) V.issueId = state.issues[0]?.id;
  const mag = state.magazine;
  const data = await api(`/api/issues/${encodeURIComponent(V.issueId)}`);
  const issue = data.issue;
  const base = `/magazine/issues/${V.issueId}/`;
  document.title = `${mag.name} · ${issue.title}`;

  const store = $("fb-store");
  store.replaceChildren();
  const ctx = { issue, mag, base, mode: "print" };
  const entries = allPages(issue);
  const els = entries.map((e) => {
    const el = renderPage(e, ctx);
    el.style.overflow = "hidden";
    store.append(el);
    return el;
  });
  await loadFonts(mag.fonts || []);
  await flowAll(store, data.stories, base);
  await Promise.all([...store.querySelectorAll("img")].map((img) => (img.complete ? null : new Promise((r) => {
    img.addEventListener("load", r, { once: true });
    img.addEventListener("error", r, { once: true });
    setTimeout(r, 12000);
  }))));

  V.pages = els;
  V.texts = els.map((el) => el.textContent.replace(/\s+/g, " ").trim());
  V.pw = mag.trim.w * MM;
  V.ph = mag.trim.h * MM;
  $("fb-total").textContent = `/${bn(els.length)}`;
  $("fb-book").style.setProperty("--pw", `${V.pw}px`);
  layoutMode();
  goToPage(keepPage ?? pageFromHash() ?? 0, false);
  $("fb-loading").hidden = true;
  if (V.panel === "thumbs") showThumbs();
}

// ---------- geometry ----------
const N = () => V.pages.length;
const spreadCount = () => Math.floor(N() / 2) + 1;
const spreadPages = (s) => [s * 2 - 1, s * 2].map((i) => (i >= 0 && i < N() ? i : null));
const spreadOf = (i) => Math.ceil(i / 2);
const visiblePages = () => (V.single ? [V.view] : spreadPages(V.view).filter((i) => i !== null));
const firstVisible = () => visiblePages()[0] ?? 0;

function layoutMode() {
  const wasSingle = V.single;
  V.single = innerWidth < 700 || innerWidth / innerHeight < 0.95;
  if (wasSingle !== V.single && V.pages.length) {
    const p = wasSingle ? V.view : firstVisible();
    V.view = V.single ? p : spreadOf(p);
  }
  $("fb-book").classList.toggle("single", V.single);
}

function fitScale() {
  const st = $("fb-stage");
  const w = V.single ? V.pw : 2 * V.pw;
  return Math.min((st.clientWidth - (V.single ? 20 : 110)) / w, (st.clientHeight - 78) / V.ph);
}

/** horizontal shift so a lone cover / back page sits in the centre */
function bookShift(s) {
  if (V.single) return 0;
  const [l, r] = spreadPages(s);
  if (l === null) return -V.pw / 2;
  if (r === null) return V.pw / 2;
  return 0;
}

function applyScale() {
  const s = fitScale() * V.zoom;
  const book = $("fb-book");
  const w = (V.single ? V.pw : 2 * V.pw) * s;
  const sizer = $("fb-sizer");
  sizer.style.width = `${w}px`;
  sizer.style.height = `${V.ph * s}px`;
  book.style.width = `${V.single ? V.pw : 2 * V.pw}px`;
  book.style.height = `${V.ph}px`;
  book.style.transition = "none";
  book.style.transform = `scale(${s}) translateX(${V.zoom > 1 ? 0 : bookShift(V.view)}px)`;
  $("fb-stage").classList.toggle("zoomed", V.zoom > 1);
}

// ---------- drawing ----------
function pageClone(i, as) {
  if (i === null || i === undefined) return null;
  const c = V.pages[i].cloneNode(true);
  c.style.left = "0";
  c.style.top = "0";
  c.dataset.as = as;
  return c;
}

function half(side, i) {
  const el = h(`div.half.${side}`, { style: { width: `${V.pw}px`, height: `${V.ph}px` } });
  const c = pageClone(i, side);
  if (c) el.append(c);
  return el;
}

function draw() {
  const book = $("fb-book");
  book.replaceChildren();
  if (V.single) book.append(half("right", V.view));
  else {
    const [l, r] = spreadPages(V.view);
    book.append(half("left", l), half("right", r));
  }
  book.append(h("div.corner.left"), h("div.corner.right"));
  applyScale();
  updateUI();
}

function updateUI() {
  const vis = visiblePages();
  $("fb-page").value = vis.map((i) => bn(i + 1)).join("-");
  const atStart = V.single ? V.view <= 0 : V.view <= 0;
  const atEnd = V.single ? V.view >= N() - 1 : V.view >= spreadCount() - 1;
  for (const id of ["fb-first", "fb-prev", "fb-side-prev"]) $(id).disabled = atStart;
  for (const id of ["fb-last", "fb-next", "fb-side-next"]) $(id).disabled = atEnd;
  const want = `#p=${firstVisible() + 1}`;
  if (location.hash !== want) history.replaceState(null, "", want);
  if (V.panel === "thumbs") for (const t of document.querySelectorAll(".fb-thumb")) t.classList.toggle("current", vis.includes(Number(t.dataset.first)) || vis.includes(Number(t.dataset.second)));
  try { parent.postMessage({ type: "flip-page", page: firstVisible() }, location.origin); } catch {}
}

// ---------- turning ----------
function finishRunning() {
  if (V.busy) V.busy.finish();
}

function turn(dir) {
  finishRunning();
  if (V.zoom > 1) setZoom(1);
  const max = V.single ? N() - 1 : spreadCount() - 1;
  const target = V.view + dir;
  if (target < 0 || target > max) return;
  playFlip();

  const book = $("fb-book");
  const mk = (cls) => h(`div.leaf.${cls}`, { style: { width: `${V.pw}px`, height: `${V.ph}px`, "--flip-ms": `${FLIP_MS}ms` } });
  const face = (cls, i, as) => {
    const f = h(`div.face.${cls}.as-${as}`);
    const c = pageClone(i, as);
    if (c) f.append(c);
    f.append(h("div.shade"));
    return f;
  };
  let leaf;

  if (V.single) {
    // one page: the current page lifts away to the left (next) or the previous page lays back down (prev)
    const under = dir > 0 ? target : V.view;
    const top = dir > 0 ? V.view : target;
    book.replaceChildren(half("right", under));
    leaf = mk("on-right");
    leaf.append(face("front", top, "right"), face("back", null, "left"));
    book.append(leaf);
    if (dir < 0) {
      leaf.style.transition = "none";
      leaf.style.transform = "rotateY(-180deg)";
      leaf.getBoundingClientRect();
      leaf.style.transition = "";
    }
    leaf.getBoundingClientRect(); // commit the start position so the turn animates
    leaf.classList.add("turning");
    leaf.style.transform = dir > 0 ? "rotateY(-180deg)" : "rotateY(0deg)";
  } else {
    const [a, b] = spreadPages(V.view);
    const [c, d] = spreadPages(target);
    if (dir > 0) {
      book.replaceChildren(half("left", a), half("right", d));
      leaf = mk("on-right");
      leaf.append(face("front", b, "right"), face("back", c, "left"));
    } else {
      book.replaceChildren(half("left", c), half("right", b));
      leaf = mk("on-left");
      leaf.append(face("front", a, "left"), face("back", d, "right"));
    }
    book.append(leaf, h("div.corner.left"), h("div.corner.right"));
    leaf.style.transform = "rotateY(0deg)";
    leaf.getBoundingClientRect(); // commit the start position so the turn animates
    leaf.classList.add("turning");
    leaf.style.transform = dir > 0 ? "rotateY(-180deg)" : "rotateY(180deg)";
    book.style.transition = `transform ${FLIP_MS}ms cubic-bezier(.45,.05,.3,1)`;
    book.style.transform = `scale(${fitScale()}) translateX(${bookShift(target)}px)`;
  }

  V.view = target;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    V.busy = null;
    draw();
  };
  const timer = setTimeout(finish, FLIP_MS + 60);
  V.busy = { finish };
  updateUI();
}

function goToPage(i, animate = true) {
  i = Math.max(0, Math.min(N() - 1, i));
  const target = V.single ? i : spreadOf(i);
  if (animate && Math.abs(target - V.view) === 1) return turn(target - V.view);
  finishRunning();
  if (animate && target !== V.view) playFlip();
  V.view = target;
  draw();
}

const pageFromHash = () => {
  const m = location.hash.match(/p=(\d+)/);
  return m ? Number(m[1]) - 1 : null;
};

// ---------- zoom ----------
function setZoom(z) {
  const sc = $("fb-scroller");
  const fx = sc.scrollWidth ? (sc.scrollLeft + sc.clientWidth / 2) / sc.scrollWidth : 0.5;
  V.zoom = z;
  $("fb-zoom").classList.toggle("active", z > 1);
  applyScale();
  if (z > 1) {
    sc.scrollLeft = Math.max(0, fx * sc.scrollWidth - sc.clientWidth / 2);
    sc.scrollTop = 0;
  }
}

// ---------- sound (synthesised paper rustle, no audio file) ----------
let actx = null;
function playFlip() {
  if (V.muted) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime;
    const len = 0.42;
    const buf = actx.createBuffer(1, Math.floor(actx.sampleRate * len), actx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 90));
    const src = actx.createBufferSource();
    src.buffer = buf;
    const bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(3200, t);
    bp.frequency.exponentialRampToValueAtTime(700, t + len);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(g).connect(actx.destination);
    src.start(t);
  } catch {}
}

// ---------- side panel: thumbnails / search ----------
function openPanel(kind, title) {
  V.panel = kind;
  $("fb-panel").hidden = false;
  $("fb-panel-title").textContent = title;
  $("fb-thumbs").classList.toggle("active", kind === "thumbs");
  document.body.classList.add("panel-open");
  if (V.pages.length) applyScale();
}
function closePanel() {
  V.panel = null;
  $("fb-panel").hidden = true;
  $("fb-thumbs").classList.remove("active");
  document.body.classList.remove("panel-open");
  if (V.pages.length) applyScale();
}

function showThumbs() {
  openPanel("thumbs", "পাতাগুলো");
  const tw = 78; // px per thumbnail page
  const s = tw / V.pw;
  const grid = h("div.fb-thumbs");
  const groups = [];
  for (let k = 0; k < spreadCount(); k++) groups.push(spreadPages(k).filter((i) => i !== null));
  for (const g of groups) {
    const tp = h("div.tp");
    for (const i of g) {
      const box = h("div.tpage", { style: { width: `${tw}px`, height: `${V.ph * s}px` } });
      const c = pageClone(i, "thumb");
      c.style.transform = `scale(${s})`;
      box.append(c);
      tp.append(box);
    }
    const label = g.map((i) => bn(i + 1)).join("-");
    const b = h("button.fb-thumb", { dataset: { first: String(g[0]), second: String(g[1] ?? g[0]) }, title: `পৃষ্ঠা ${label}` }, tp, h("div", {}, label));
    b.addEventListener("click", () => {
      goToPage(g[0]);
      if (innerWidth < 760) closePanel();
    });
    grid.append(b);
  }
  $("fb-panel-body").replaceChildren(grid);
  updateUI();
  document.querySelector(".fb-thumb.current")?.scrollIntoView({ block: "center" });
}

function search(query) {
  query = query.trim();
  if (!query) return;
  openPanel("search", `“${query}” খোঁজা হলো`);
  const body = $("fb-panel-body");
  body.replaceChildren();
  const needle = query.toLowerCase();
  let count = 0;
  V.texts.forEach((t, i) => {
    const low = t.toLowerCase();
    let at = low.indexOf(needle);
    let shown = 0;
    while (at !== -1 && shown < 3) {
      const a = Math.max(0, at - 40);
      const b = Math.min(t.length, at + needle.length + 60);
      const item = h("button.fb-result", {},
        h("span.pg", {}, `পৃষ্ঠা ${bn(i + 1)}`),
        (a > 0 ? "…" : "") + t.slice(a, at), h("b", {}, t.slice(at, at + needle.length)), t.slice(at + needle.length, b) + (b < t.length ? "…" : ""));
      item.addEventListener("click", () => goToPage(i));
      body.append(item);
      shown++;
      count++;
      at = low.indexOf(needle, at + needle.length);
    }
  });
  if (!count) body.append(h("div.fb-empty", {}, "কিছু পাওয়া যায়নি।"));
}

// ---------- input ----------
$("fb-next").addEventListener("click", () => turn(1));
$("fb-prev").addEventListener("click", () => turn(-1));
$("fb-side-next").addEventListener("click", () => turn(1));
$("fb-side-prev").addEventListener("click", () => turn(-1));
$("fb-first").addEventListener("click", () => goToPage(0));
$("fb-last").addEventListener("click", () => goToPage(N() - 1));
$("fb-zoom").addEventListener("click", () => setZoom(V.zoom > 1 ? 1 : 2));
$("fb-thumbs").addEventListener("click", () => (V.panel === "thumbs" ? closePanel() : showThumbs()));
$("fb-panel-close").addEventListener("click", closePanel);
$("fb-sound").classList.toggle("muted", V.muted);
$("fb-sound").addEventListener("click", () => {
  V.muted = !V.muted;
  localStorage.setItem("fb-muted", V.muted ? "1" : "0");
  $("fb-sound").classList.toggle("muted", V.muted);
});
$("fb-full").addEventListener("click", () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()));
$("fb-search").addEventListener("submit", (e) => {
  e.preventDefault();
  search($("fb-q").value);
});
const pageInput = $("fb-page");
pageInput.addEventListener("focus", () => pageInput.select());
pageInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const digits = pageInput.value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).match(/\d+/);
  if (digits) goToPage(Number(digits[0]) - 1);
  pageInput.blur();
});
pageInput.addEventListener("blur", updateUI);

if (embedded) {
  $("fb-close").hidden = false;
  $("fb-close").addEventListener("click", () => parent.postMessage({ type: "flip-close" }, location.origin));
  const link = $("fb-newtab");
  link.hidden = false;
  link.addEventListener("click", () => (link.href = `/flip.html?issue=${encodeURIComponent(V.issueId)}${location.hash}`));
}

document.addEventListener("keydown", (e) => {
  if (e.target.closest("input")) return;
  const k = e.key;
  if (k === "ArrowRight" || k === "PageDown" || k === " ") turn(1);
  else if (k === "ArrowLeft" || k === "PageUp") turn(-1);
  else if (k === "Home") goToPage(0);
  else if (k === "End") goToPage(N() - 1);
  else if (k === "z" || k === "Z") setZoom(V.zoom > 1 ? 1 : 2);
  else if (k === "t" || k === "T") V.panel === "thumbs" ? closePanel() : showThumbs();
  else if (k === "f" || k === "F") $("fb-full").click();
  else if (k === "Escape") {
    if (V.zoom > 1) setZoom(1);
    else if (V.panel) closePanel();
    else if (embedded) parent.postMessage({ type: "flip-close" }, location.origin);
  } else return;
  e.preventDefault();
});

// click the right page to go forward, the left page to go back; drag to pan when zoomed; swipe on touch
const scroller = $("fb-scroller");
let down = null;
scroller.addEventListener("pointerdown", (e) => {
  down = { x: e.clientX, y: e.clientY, sl: scroller.scrollLeft, st: scroller.scrollTop, moved: false };
  if (V.zoom > 1) scroller.classList.add("dragging");
});
scroller.addEventListener("pointermove", (e) => {
  const book = $("fb-book");
  if (!down) {
    if (V.zoom > 1 || !V.pages.length) return;
    const r = book.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    const rightSide = e.clientX > r.left + r.width / 2 || V.single;
    book.classList.toggle("hover-right", inside && rightSide);
    book.classList.toggle("hover-left", inside && !rightSide);
    return;
  }
  const dx = e.clientX - down.x;
  const dy = e.clientY - down.y;
  if (Math.abs(dx) + Math.abs(dy) > 6) down.moved = true;
  if (V.zoom > 1) {
    scroller.scrollLeft = down.sl - dx;
    scroller.scrollTop = down.st - dy;
  }
});
addEventListener("pointerup", (e) => {
  if (!down) return;
  const d = down;
  down = null;
  scroller.classList.remove("dragging");
  if (V.zoom > 1) return;
  const dx = e.clientX - d.x;
  if (d.moved) {
    if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1);
    return;
  }
  const r = $("fb-book").getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
  if (V.single) turn(e.clientX > r.left + r.width / 3 ? 1 : -1);
  else turn(e.clientX > r.left + r.width / 2 ? 1 : -1);
});
scroller.addEventListener("dblclick", () => setZoom(V.zoom > 1 ? 1 : 2));

let resizeT;
addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => {
    finishRunning();
    layoutMode();
    draw();
  }, 80);
});
addEventListener("hashchange", () => {
  const p = pageFromHash();
  if (p !== null && !visiblePages().includes(p)) goToPage(p);
});

// live reload: the studio's file watcher tells us when the issue, theme or settings change
let reloadT;
function reloadSoon(cssOnly) {
  clearTimeout(reloadT);
  reloadT = setTimeout(() => {
    if (cssOnly) {
      const l = $("theme-css");
      l.href = `/magazine/theme.css?v=${Date.now()}`;
    }
    build(firstVisible()).catch(showError);
  }, 250);
}
try {
  const es = new EventSource("/api/events");
  es.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.type !== "change") return;
    if (m.path === "theme.css") reloadSoon(true);
    else if (m.path.startsWith(`issues/${V.issueId}/`) || m.path === "magazine.json" || m.path === "fonts.css") reloadSoon(false);
  };
} catch {}
addEventListener("message", (e) => {
  if (e.origin === location.origin && e.data?.type === "flip-reload") reloadSoon(false);
});

function showError(e) {
  console.error(e);
  $("fb-loading").hidden = false;
  $("fb-loading").textContent = "পত্রিকা খোলা গেল না: " + (e.message || e);
}

build().catch(showError);
