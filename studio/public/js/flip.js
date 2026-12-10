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
  const p = V.pages.length ? firstVisible() : 0; // first page on screen, measured in the old mode
  V.single = innerWidth < 700 || innerWidth / innerHeight < 0.95;
  if (wasSingle !== V.single && V.pages.length) V.view = V.single ? p : spreadOf(p);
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

// ---------- turning: a paper fold ----------
// The turning leaf is folded along a line that follows its moving corner (the classic "soft page"):
// the part beyond the fold is mirrored over it and shows the back of the leaf (the next page), the
// page underneath is revealed beyond the fold, and gradients along the fold fake the paper's curl.
// Maths works in "canonical" coordinates: origin = spine top, the leaf lies on x 0..W, y 0..H.
// A leaf turning from the left page uses the same maths mirrored (side = -1).
const TURN_MS = 950;
const T = {
  // affine matrices [a, b, c, d, e, f]: x' = a x + c y + e, y' = b x + d y + f
  id: [1, 0, 0, 1, 0, 0],
  mul: (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]],
  app: (m, p) => ({ x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] }),
  css: (m) => `matrix(${m.map((v) => +v.toFixed(5)).join(",")})`,
};
const dot = (a, b) => a.x * b.x + a.y * b.y;
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const len = (a) => Math.hypot(a.x, a.y);

/** rectangle 0..W × 0..H cut by a half-plane (keep where f(p) <= 0) */
function cutRect(W, H, f) {
  const pts = [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }];
  const out = [];
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4];
    const fa = f(a), fb = f(b);
    if (fa <= 0) out.push(a);
    if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) {
      const t = fa / (fa - fb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}
const poly = (pts, m = T.id) => (pts.length < 3 ? "polygon(0 0,0 0,0 0)" : `polygon(${pts.map((p) => { const q = T.app(m, p); return `${q.x.toFixed(2)}px ${q.y.toFixed(2)}px`; }).join(",")})`);

/** CSS linear-gradient on a w×h box, running from point `o` along unit vector `n`; stops = [[distancePx, colour]] */
function gradAlong(w, h, o, n, stops) {
  const ang = Math.atan2(n.x, -n.y); // CSS: 0deg = up, clockwise
  const L = Math.abs(w * Math.sin(ang)) + Math.abs(h * Math.cos(ang));
  const t0 = (o.x - w / 2) * n.x + (o.y - h / 2) * n.y + L / 2;
  return `linear-gradient(${(ang * 180 / Math.PI).toFixed(2)}deg, ${stops.map(([d, c]) => `${c} ${(t0 + d).toFixed(1)}px`).join(", ")})`;
}

let S = null; // the active turn

function finishRunning() {
  if (!S) return;
  if (S.peek && !S.settling) S.end(false, true);
  else S.end(true, S.cancelling);
}

/** set up the layers for turning from the current view to `target` (any spread/page index) */
function makeTurn(target, corner = "bottom") {
  const W = V.pw, H = V.ph;
  const dir = Math.sign(target - V.view);
  const book = $("fb-book");
  let side = 1, reverse = false, front, back, baseL = null, baseR;
  if (V.single) {
    // one page visible: forward = the page lifts away to the left; back = the previous page comes back over it
    if (dir > 0) { front = V.view; back = null; baseR = target; }
    else { front = target; back = null; baseR = V.view; reverse = true; }
  } else {
    const [a, b] = spreadPages(V.view);
    const [c, d] = spreadPages(target);
    if (dir > 0) { front = b; back = c; baseL = a; baseR = d; }
    else { side = -1; front = a; back = d; baseL = c; baseR = b; }
  }
  if (V.single) book.replaceChildren(half("right", baseR));
  else book.replaceChildren(half("left", baseL), half("right", baseR));

  const zone = h("div.fz", { style: { left: `${V.single ? 0 : W}px` } });
  const asFront = side > 0 ? "right" : "left";
  const asBack = side > 0 ? "left" : "right";
  const cast = h("div.fz-cast", { style: { left: `${-W}px`, width: `${2 * W}px`, height: `${H}px` } });
  const frontEl = h(`div.fz-page.fz-front.as-${asFront}`, { style: { width: `${W}px`, height: `${H}px` } });
  const fc = pageClone(front, asFront);
  if (fc) frontEl.append(fc);
  const flapWrap = h("div.fz-flapwrap");
  const flap = h(`div.fz-page.fz-flap.as-${asBack}`, { style: { width: `${W}px`, height: `${H}px` } });
  const bc = pageClone(back, asBack);
  if (bc) flap.append(bc);
  else flap.classList.add("blank");
  const flapShade = h("div.fz-shade");
  flap.append(flapShade);
  const frontShade = h("div.fz-shade");
  frontEl.append(frontShade);
  flapWrap.append(flap);
  zone.append(cast, frontEl, flapWrap);
  book.append(zone);

  const M = side > 0 ? T.id : [-1, 0, 0, 1, 0, 0]; // canonical -> book (relative to spine)
  const mirrorW = [-1, 0, 0, 1, W, 0]; // x -> W - x
  const Pf = side > 0 ? T.id : mirrorW; // front page local -> canonical
  const Pb = side > 0 ? mirrorW : T.id; // back page local -> canonical leaf (before folding)
  const castBox = [1, 0, 0, 1, W, 0]; // book (relative to spine) -> cast element local

  const s = {
    target, dir, side, reverse, corner, W, H,
    O: { x: W, y: corner === "top" ? 0 : H },
    P: null,
    anim: null,
    runs: 0,
    peek: false,
    clamp(p) {
      const near = { x: 0, y: this.O.y }, far = { x: 0, y: H - this.O.y };
      const rN = W, rF = Math.hypot(W, H);
      for (let k = 0; k < 2; k++) {
        let v = sub(p, near), l = len(v);
        if (l > rN) p = { x: near.x + v.x * rN / l, y: near.y + v.y * rN / l };
        v = sub(p, far); l = len(v);
        if (l > rF) p = { x: far.x + v.x * rF / l, y: far.y + v.y * rF / l };
      }
      return p;
    },
    render(p) {
      p = this.clamp(p);
      this.P = p;
      const O = this.O;
      const d = sub(O, p), dl = len(d);
      if (dl < 0.5) {
        frontEl.style.transform = T.css(T.mul(M, Pf));
        frontEl.style.clipPath = "none";
        flapWrap.style.display = "none";
        cast.style.display = "none";
        frontShade.style.background = "none";
        return;
      }
      flapWrap.style.display = "";
      cast.style.display = "";
      const n = { x: d.x / dl, y: d.y / dl }; // points into the folded part
      const mid = { x: (O.x + p.x) / 2, y: (O.y + p.y) / 2 };
      const f = (q) => dot(sub(q, mid), n);
      const keep = cutRect(W, H, f);
      const beyond = cutRect(W, H, (q) => -f(q));
      // fold progress 0..1 (how far the corner has travelled) -> strength of the shading
      const prog = Math.min(1, dl / (2 * W));
      const k = Math.sin(Math.PI * Math.min(1, prog * 1.15));

      // front of the leaf: the part before the fold
      frontEl.style.transform = T.css(T.mul(M, Pf));
      frontEl.style.clipPath = poly(keep, Pf);
      // a soft darkening where the front starts to lift
      {
        const o = T.app(Pf, mid), nn = side > 0 ? n : { x: -n.x, y: n.y };
        frontShade.style.background = gradAlong(W, H, o, { x: -nn.x, y: -nn.y },
          [[0, `rgba(0,0,0,${0.22 * k})`], [Math.min(60, 18 + 50 * prog), "rgba(0,0,0,0)"]]);
      }

      // back of the leaf: mirrored over the fold line
      const u = { x: -n.y, y: n.x };
      const L = [u.x * u.x - u.y * u.y, 2 * u.x * u.y, 2 * u.x * u.y, u.y * u.y - u.x * u.x];
      const lm = T.app([L[0], L[1], L[2], L[3], 0, 0], mid);
      const R = [L[0], L[1], L[2], L[3], mid.x - lm.x, mid.y - lm.y];
      flap.style.transform = T.css(T.mul(M, T.mul(R, Pb)));
      flap.style.clipPath = poly(beyond, Pb);
      {
        // curl: dark crease at the fold, a highlight where the paper bends, then the flat page
        const o = T.app(Pb, mid), nn = side > 0 ? { x: -n.x, y: n.y } : n;
        const wd = Math.max(40, 0.42 * dl);
        flapShade.style.background = gradAlong(W, H, o, nn, [
          [0, `rgba(0,0,0,${0.30 * k + 0.05})`],
          [wd * 0.08, `rgba(0,0,0,${0.12 * k})`],
          [wd * 0.30, `rgba(255,255,255,${0.20 * k})`],
          [wd * 0.62, "rgba(255,255,255,0)"],
          [wd * 1.4, `rgba(0,0,0,${0.06 * k})`],
          [wd * 3, "rgba(0,0,0,0)"],
        ]);
      }
      flapWrap.style.filter = `drop-shadow(${(-6 * side * k).toFixed(1)}px 2px ${(6 + 10 * k).toFixed(1)}px rgba(0,0,0,${(0.18 + 0.25 * k).toFixed(2)}))`;

      // shadow the lifted leaf casts on the page below, beyond the fold
      const toCast = T.mul(castBox, M);
      cast.style.clipPath = poly(beyond, toCast);
      {
        const o = T.app(toCast, mid), nb = side > 0 ? n : { x: -n.x, y: n.y };
        const reach = 20 + 160 * k;
        cast.style.background = gradAlong(2 * W, H, o, nb, [[0, `rgba(0,0,0,${0.45 * k + 0.08})`], [reach * 0.35, `rgba(0,0,0,${0.16 * k})`], [reach, "rgba(0,0,0,0)"]]);
      }
    },
    /** move the corner to `to` over `ms`, the corner rising in an arc while it crosses the page */
    animate(to, ms, done) {
      cancelAnimationFrame(this.anim);
      const from = this.P || this.O;
      const lift = Math.min(H * 0.16, Math.abs(to.x - from.x) * 0.12) * (corner === "top" ? -1 : 1);
      const t0 = performance.now();
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const run = ++this.runs;
      const step = (now) => {
        if (run !== this.runs) return;
        const t = Math.min(1, (now - t0) / ms);
        const e = ease(t);
        this.render({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e - lift * Math.sin(Math.PI * e) });
        if (t < 1) this.anim = requestAnimationFrame(step);
        else { this.runs++; done?.(); }
      };
      this.anim = requestAnimationFrame(step);
      // background tabs barely run animation frames: make sure the move still ends on time
      setTimeout(() => step(t0 + ms), ms + 120);
    },
    endPoint() {
      return { x: -W, y: this.O.y };
    },
    /** complete the turn (or, with `cancel`, lay the leaf back down) */
    finish(cancel = false, ms) {
      const goingToEnd = this.reverse ? cancel : !cancel;
      const to = goingToEnd ? this.endPoint() : this.O;
      const dist = len(sub(to, this.P || this.O));
      ms ??= Math.max(220, TURN_MS * Math.min(1, dist / (2 * W)));
      if (!cancel) {
        playFlip(ms, this.side * (this.reverse ? -1 : 1));
        bookTo(this.target, ms);
      }
      this.settling = true;
      this.cancelling = cancel;
      this.animate(to, ms, () => this.end(false, cancel));
    },
    end(jump, cancel = false) {
      if (S !== this) return;
      cancelAnimationFrame(this.anim);
      S = null;
      if (!cancel) V.view = this.target;
      draw();
    },
  };
  // the corner starts where the leaf lies: on the page (forward) or already turned over (reverse)
  s.render(reverse ? s.endPoint() : s.O);
  return s;
}

/** slide the whole book so a lone cover / back page ends up centred */
function bookTo(target, ms) {
  const book = $("fb-book");
  if (V.zoom > 1 || bookShift(target) === bookShift(V.view)) return;
  book.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.3,1)`;
  book.style.transform = `scale(${fitScale()}) translateX(${bookShift(target)}px)`;
}

function turnTo(target) {
  finishRunning();
  if (V.zoom > 1) setZoom(1);
  const max = V.single ? N() - 1 : spreadCount() - 1;
  target = Math.max(0, Math.min(max, target));
  if (target === V.view) return;
  S = makeTurn(target);
  S.finish(false, TURN_MS);
  updateUIFor(target);
}
const turn = (dir) => {
  // continue a corner peek in the same direction instead of starting over
  if (S && S.peek && S.dir === dir && !S.settling) {
    S.peek = false;
    updateUIFor(S.target);
    return S.finish(false);
  }
  finishRunning();
  turnTo(V.view + dir);
};

function updateUIFor(target) {
  const keep = V.view;
  V.view = target;
  updateUI();
  V.view = keep;
}

function goToPage(i, animate = true) {
  i = Math.max(0, Math.min(N() - 1, i));
  const target = V.single ? i : spreadOf(i);
  if (target === V.view) return finishRunning();
  if (animate) return turnTo(target);
  finishRunning();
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

// ---------- sound: a synthesised page turn (no audio file) ----------
// Layers, timed to the animation: the soft "lift" as the page leaves the stack, the airy swish of the
// sheet moving (brownish noise through a sweeping band-pass), dry paper crackle (sparse grains), and a
// muffled "pat" when it lands. Every turn is slightly different, panned from one side to the other.
let actx = null;
const noiseCache = {};
function noise(kind, seconds) {
  const key = `${kind}${seconds}`;
  if (noiseCache[key]) return noiseCache[key];
  const sr = actx.sampleRate, n = Math.floor(sr * seconds);
  const buf = actx.createBuffer(1, n, sr), ch = buf.getChannelData(0);
  if (kind === "brown") {
    let last = 0;
    for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; ch[i] = last * 3.5; }
  } else if (kind === "pink") {
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527;
      ch[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16;
    }
  } else for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  return (noiseCache[key] = buf);
}
function crackleBuffer(seconds) {
  // sparse tiny clicks, densest in the middle of the turn
  const sr = actx.sampleRate, n = Math.floor(sr * seconds);
  const buf = actx.createBuffer(1, n, sr), ch = buf.getChannelData(0);
  const grains = 70 + Math.floor(Math.random() * 40);
  for (let g = 0; g < grains; g++) {
    const pos = Math.floor(n * (0.5 + 0.5 * Math.sin((Math.random() - 0.5) * Math.PI) * 0.95));
    const glen = Math.floor(sr * (0.0015 + Math.random() * 0.006));
    const amp = 0.25 + Math.random() * 0.75;
    for (let i = 0; i < glen && pos + i < n; i++) ch[pos + i] += (Math.random() * 2 - 1) * amp * Math.exp(-i / (glen * 0.25));
  }
  return buf;
}
function playFlip(ms = TURN_MS, dir = 1) {
  if (V.muted) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    const t = actx.currentTime + 0.01;
    const dur = Math.max(0.25, Math.min(1.2, ms / 1000));
    const vol = 0.9 + Math.random() * 0.2;
    const out = actx.createGain();
    out.gain.value = 0.55 * vol;
    const pan = actx.createStereoPanner ? actx.createStereoPanner() : null;
    if (pan) {
      pan.pan.setValueAtTime(0.35 * dir, t);
      pan.pan.linearRampToValueAtTime(-0.35 * dir, t + dur);
      out.connect(pan).connect(actx.destination);
    } else out.connect(actx.destination);
    const src = (buf, offset = 0) => { const s = actx.createBufferSource(); s.buffer = buf; s.playbackRate.value = 0.92 + Math.random() * 0.16; s.start(t + offset, Math.random() * 0.5); return s; };

    // 1. lift: a short soft scrape
    {
      const s = src(noise("pink", 2));
      const hp = actx.createBiquadFilter(); hp.type = "bandpass"; hp.frequency.value = 2400; hp.Q.value = 0.7;
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.025); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      s.connect(hp).connect(g).connect(out); s.stop(t + 0.15);
    }
    // 2. swish: air moved by the sheet
    {
      const s = src(noise("brown", 2.5));
      const bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.55;
      bp.frequency.setValueAtTime(380, t);
      bp.frequency.exponentialRampToValueAtTime(1500 + Math.random() * 500, t + dur * 0.45);
      bp.frequency.exponentialRampToValueAtTime(520, t + dur);
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.9, t + dur * 0.4);
      g.gain.exponentialRampToValueAtTime(0.5, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.02);
      s.connect(bp).connect(g).connect(out); s.stop(t + dur * 1.05);
    }
    // 3. paper crackle
    {
      const s = actx.createBufferSource(); s.buffer = crackleBuffer(dur); s.start(t + 0.03);
      const hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2800;
      const pk = actx.createBiquadFilter(); pk.type = "peaking"; pk.frequency.value = 5200; pk.gain.value = 4;
      const g = actx.createGain(); g.gain.value = 0.16;
      s.connect(hp).connect(pk).connect(g).connect(out);
    }
    // 4. landing: a muffled pat as the sheet settles on the other side
    {
      const at = t + dur * 0.86;
      const s = src(noise("white", 1), dur * 0.86);
      const lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.55, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
      s.connect(lp).connect(g).connect(out); s.stop(at + 0.12);
      const thump = actx.createOscillator(); thump.type = "sine";
      thump.frequency.setValueAtTime(140, at); thump.frequency.exponentialRampToValueAtTime(60, at + 0.08);
      const tg = actx.createGain();
      tg.gain.setValueAtTime(0.0001, at); tg.gain.exponentialRampToValueAtTime(0.25, at + 0.006); tg.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
      thump.connect(tg).connect(out); thump.start(at); thump.stop(at + 0.12);
    }
  } catch (e) {
    console.warn("page-turn sound:", e);
  }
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
  if (e.target.closest?.("input")) return;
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

// Mouse / touch on the book: hovering a page's outer corner peels it up; drag a page to turn it by
// hand (let go past a quarter of the way, or flick, and it turns; otherwise it falls back); a click on
// the right page turns forward, on the left page back. When zoomed, dragging pans instead.
const scroller = $("fb-scroller");
const CORNER = 80; // px (book units) around an outer corner that start a peel
let down = null;

function bookPoint(e) {
  const r = $("fb-book").getBoundingClientRect();
  const sc = r.width / (V.single ? V.pw : 2 * V.pw);
  return { x: (e.clientX - r.left) / sc, y: (e.clientY - r.top) / sc };
}
const canon = (pt, s) => ({ x: s.side * (pt.x - (V.single ? 0 : V.pw)), y: pt.y });
const maxView = () => (V.single ? N() - 1 : spreadCount() - 1);
function dirAt(pt) {
  const W = V.pw;
  if (pt.y < 0 || pt.y > V.ph) return 0;
  if (V.single) {
    if (pt.x < 0 || pt.x > W) return 0;
    return pt.x > W * 0.33 ? (V.view < maxView() ? 1 : 0) : V.view > 0 ? -1 : 0;
  }
  if (pt.x < 0 || pt.x > 2 * W) return 0;
  if (spreadPages(V.view)[pt.x >= W ? 1 : 0] === null) return 0; // empty half next to the cover
  return pt.x >= W ? (V.view < maxView() ? 1 : 0) : V.view > 0 ? -1 : 0;
}
/** an outer corner under the pointer: {dir, corner} */
function cornerAt(pt) {
  const W = V.pw, H = V.ph;
  const dir = dirAt(pt);
  if (!dir || (V.single && dir < 0)) return null;
  const outerX = V.single ? W : dir > 0 ? 2 * W : 0;
  if (Math.abs(pt.x - outerX) > CORNER) return null;
  if (pt.y > H - CORNER) return { dir, corner: "bottom" };
  if (pt.y < CORNER) return { dir, corner: "top" };
  return null;
}
function dropPeek() {
  if (!S || !S.peek || S.settling) return;
  const s = S;
  s.settling = true;
  s.cancelling = true;
  s.animate(s.O, 220, () => s.end(false, true));
}
function peekAt(pt) {
  const hit = cornerAt(pt);
  if (!hit) return dropPeek();
  if (S && (!S.peek || S.settling)) return;
  if (S && (S.dir !== hit.dir || S.corner !== hit.corner)) { S.end(false, true); }
  if (!S) {
    S = makeTurn(V.view + hit.dir, hit.corner);
    S.peek = true;
  }
  // the corner follows the pointer a little, like a page lifted with a fingertip
  const c = canon(pt, S);
  const v = sub(c, S.O), l = len(v);
  const lim = 110 + 0.3 * l;
  const want = l > 1 ? { x: S.O.x + (v.x / l) * Math.min(l, lim), y: S.O.y + (v.y / l) * Math.min(l, lim) } : { x: S.O.x - 30, y: S.O.y - 22 * (S.corner === "top" ? -1 : 1) };
  // never less than a small visible peel
  if (len(sub(want, S.O)) < 75) { want.x = S.O.x - 62; want.y = S.O.y + (S.corner === "top" ? 42 : -42); }
  S.render(want);
}

scroller.addEventListener("pointerdown", (e) => {
  if (e.button > 0) return;
  const pt = bookPoint(e);
  down = { x: e.clientX, y: e.clientY, sl: scroller.scrollLeft, st: scroller.scrollTop, moved: false, pt, dir: dirAt(pt), hist: [{ x: e.clientX, t: performance.now() }] };
  if (V.zoom > 1) scroller.classList.add("dragging");
  else scroller.setPointerCapture?.(e.pointerId);
});
scroller.addEventListener("pointermove", (e) => {
  if (!V.pages.length) return;
  if (!down) {
    if (V.zoom > 1) return;
    const pt = bookPoint(e);
    peekAt(pt);
    $("fb-book").style.cursor = dirAt(pt) ? "pointer" : "";
    return;
  }
  const dx = e.clientX - down.x;
  const dy = e.clientY - down.y;
  if (!down.moved && Math.abs(dx) + Math.abs(dy) > 6) {
    down.moved = true;
    if (V.zoom === 1 && down.dir) {
      // grab the page: continue a peel, or lift the page from the corner nearest the pointer
      if (S && S.peek && !S.settling && S.dir === down.dir) { S.peek = false; S.mode = "corner"; }
      else {
        finishRunning();
        S = makeTurn(V.view + down.dir, down.pt.y < V.ph / 2 ? "top" : "bottom");
        S.mode = "delta";
        S.start = S.P;
      }
      S.drag = true;
    }
  }
  down.hist.push({ x: e.clientX, t: performance.now() });
  if (down.hist.length > 6) down.hist.shift();
  if (V.zoom > 1) {
    scroller.scrollLeft = down.sl - dx;
    scroller.scrollTop = down.st - dy;
    return;
  }
  if (S && S.drag) {
    const pt = bookPoint(e);
    if (S.mode === "corner") S.render(canon(pt, S));
    else {
      const dc = canon(pt, S).x - canon(down.pt, S).x;
      const dyc = pt.y - down.pt.y;
      S.render({ x: S.start.x + dc * 1.6, y: S.start.y + dyc * 0.7 - Math.abs(dc) * 0.08 * (S.corner === "top" ? -1 : 1) });
    }
  }
});
function release(e) {
  if (!down) return;
  const d = down;
  down = null;
  scroller.classList.remove("dragging");
  if (V.zoom > 1) return;
  if (S && S.drag) {
    // decide from how far the page got and how fast it was flicked
    const h0 = d.hist[0], h1 = d.hist[d.hist.length - 1];
    const vx = (h1.x - h0.x) / Math.max(1, h1.t - h0.t); // px/ms on screen
    const vc = vx * S.side; // + = towards the outer edge, - = towards the spine
    const W = S.W;
    const done = S.reverse ? (S.P.x + W) / (2 * W) : (W - S.P.x) / (2 * W); // 0..1 of the way over
    const complete = S.reverse ? done > 0.25 || vc > 0.45 : done > 0.25 || vc < -0.45;
    S.drag = false;
    if (complete) updateUIFor(S.target);
    S.finish(!complete);
    return;
  }
  if (d.moved) return;
  const pt = bookPoint(e);
  if (S && S.peek && !S.settling) return turn(S.dir);
  const dir = dirAt(pt);
  if (dir) turn(dir);
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);
scroller.addEventListener("pointerleave", () => { if (!down) dropPeek(); });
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
