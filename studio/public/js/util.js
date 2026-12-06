// Small shared helpers.
export const MM = 96 / 25.4; // CSS px per millimetre

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export const bn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);

export const uid = (prefix = "f") => `${prefix}-${Math.random().toString(36).slice(2, 7)}${Date.now().toString(36).slice(-3)}`;
export const clone = (o) => structuredClone(o);
export const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function debounce(fn, ms) {
  let t;
  const d = (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
  d.cancel = () => clearTimeout(t);
  d.flush = (...a) => {
    clearTimeout(t);
    return fn(...a);
  };
  return d;
}

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** h("div.a.b", {attrs}, ...children) */
export function h(sel, attrs = {}, ...kids) {
  const [tag, ...cls] = sel.split(".");
  const el = document.createElement(tag || "div");
  if (cls.length) el.className = cls.join(" ");
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "dataset") Object.assign(el.dataset, v);
    else if (k === "html") el.innerHTML = v;
    else if (k in el && typeof v !== "string") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) el.append(k instanceof Node ? k : document.createTextNode(k));
  return el;
}

export async function api(path, opts = {}) {
  const init = { method: opts.method || "GET", headers: {} };
  if (opts.json !== undefined) {
    init.body = JSON.stringify(opts.json);
    init.headers["Content-Type"] = "application/json";
  } else if (opts.body !== undefined) init.body = opts.body;
  const r = await fetch(path, init);
  const text = await r.text();
  let data = text;
  try {
    data = JSON.parse(text);
  } catch {}
  if (!r.ok) throw new Error(data?.error || `${r.status} ${r.statusText}`);
  return data;
}

/** Parse "1-4,7" into a Set of 1-based numbers (empty string → null = all). */
export function parseRanges(s) {
  if (!s) return null;
  const out = new Set();
  for (const part of String(s).split(",")) {
    const [a, b] = part.split("-").map((x) => parseInt(x, 10));
    if (Number.isNaN(a)) continue;
    const end = Number.isFinite(b) ? b : a;
    for (let i = a; i <= end; i++) out.add(i);
  }
  return out;
}
