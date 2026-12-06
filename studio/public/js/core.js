// Editor state, undo/redo, autosave and a tiny event bus.
import { api, debounce, h } from "./util.js";
import { allPages, findFrame, findPage } from "./model.js";

const saved = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};

export const S = {
  mag: null,
  issues: [],
  templates: [],
  presets: [],
  stylePrompt: "",
  hasKey: false,
  issueId: null,
  issue: null,
  stories: {},
  assets: [],
  sel: [], // selected frame ids
  curPage: null,
  curSection: null,
  zoom: saved("studio.zoom", 0.6),
  view: saved("studio.view", "spreads"),
  show: saved("studio.show", { guides: true, bleed: false, paper: true }),
  tab: "props",
  storyId: null,
  report: null,
  magVersion: 0,
  assetsVersion: 0,
};
export const persist = () => {
  localStorage.setItem("studio.zoom", JSON.stringify(S.zoom));
  localStorage.setItem("studio.view", JSON.stringify(S.view));
  localStorage.setItem("studio.show", JSON.stringify(S.show));
};

// ---------- event bus ----------
const listeners = {};
export const on = (ev, fn) => (listeners[ev] ||= []).push(fn);
export const emit = (ev, ...a) => (listeners[ev] || []).forEach((fn) => fn(...a));

// ---------- undo / redo ----------
const undoStack = [];
const redoStack = [];
let lastKey = null;
let lastTime = 0;
let lastSaved = "";
export const snapshot = () => JSON.stringify(S.issue);

/** Mutate the issue through fn(issue). `key` merges rapid edits of one field into one undo step. */
export function commit(fn, key = null) {
  const before = snapshot();
  fn(S.issue);
  const after = snapshot();
  if (after === before) return;
  const now = Date.now();
  if (!(key && key === lastKey && now - lastTime < 1500)) {
    undoStack.push(before);
    if (undoStack.length > 300) undoStack.shift();
  }
  lastKey = key;
  lastTime = now;
  redoStack.length = 0;
  pruneSelection();
  scheduleSave();
  emit("change");
}
export function undo() {
  if (!undoStack.length) return toast("Nothing to undo");
  redoStack.push(snapshot());
  S.issue = JSON.parse(undoStack.pop());
  lastKey = null;
  pruneSelection();
  scheduleSave();
  emit("change");
}
export function redo() {
  if (!redoStack.length) return toast("Nothing to redo");
  undoStack.push(snapshot());
  S.issue = JSON.parse(redoStack.pop());
  lastKey = null;
  pruneSelection();
  scheduleSave();
  emit("change");
}

/** Replace the issue with a version that changed on disk (keeps it undoable). */
export function replaceIssueFromDisk(issue) {
  const json = JSON.stringify(issue);
  if (json === snapshot()) return false;
  scheduleSave.cancel();
  undoStack.push(snapshot());
  S.issue = issue;
  lastSaved = json;
  lastKey = null;
  pruneSelection();
  emit("change");
  return true;
}

export function pruneSelection() {
  S.sel = S.sel.filter((id) => findFrame(S.issue, id));
  if (S.curPage && !findPage(S.issue, S.curPage)) S.curPage = allPages(S.issue)[0]?.page.id ?? null;
  if (S.curSection && !S.issue.sections.some((s) => s.id === S.curSection)) S.curSection = null;
}

// ---------- saving ----------
async function saveNow() {
  if (!S.issueId || !S.issue) return;
  const body = snapshot();
  if (body === lastSaved) return;
  emit("status", "saving");
  try {
    await api(`/api/issues/${encodeURIComponent(S.issueId)}`, { method: "PUT", body, json: undefined });
    lastSaved = body;
    emit("status", "saved");
  } catch (e) {
    emit("status", "error", e.message);
  }
}
export const scheduleSave = debounce(saveNow, 400);
export const flushSave = () => scheduleSave.flush();

const storySavers = {};
export function setStory(id, text) {
  S.stories[id] = text;
  (storySavers[id] ||= debounce(async (t) => {
    emit("status", "saving");
    try {
      await api(`/api/issues/${encodeURIComponent(S.issueId)}/stories/${encodeURIComponent(id)}`, { method: "PUT", body: t });
      emit("status", "saved");
    } catch (e) {
      emit("status", "error", e.message);
    }
  }, 500))(text);
}

// ---------- loading ----------
export async function loadIssue(id) {
  await scheduleSave.flush();
  const data = await api(`/api/issues/${encodeURIComponent(id)}`);
  S.issueId = id;
  S.issue = data.issue;
  S.issue.sections ||= [];
  S.stories = data.stories;
  S.assets = data.assets;
  lastSaved = snapshot();
  undoStack.length = 0;
  redoStack.length = 0;
  S.sel = [];
  S.curPage = allPages(S.issue)[0]?.page.id ?? null;
  S.curSection = S.issue.sections[0]?.id ?? null;
  S.storyId = Object.keys(S.stories)[0] ?? null;
  localStorage.setItem("studio.issue", id);
  emit("loaded");
}

export async function refreshAssets() {
  S.assets = await api(`/api/issues/${encodeURIComponent(S.issueId)}/assets`);
  S.assetsVersion++;
  emit("assets");
}

export async function uploadFile(file) {
  const r = await api(`/api/issues/${encodeURIComponent(S.issueId)}/assets?name=${encodeURIComponent(file.name)}`, { method: "POST", body: file });
  await refreshAssets();
  return r.path;
}

export const issueBase = () => `/magazine/issues/${S.issueId}/`;

// ---------- selection helpers ----------
export function select(ids, pageId) {
  S.sel = ids;
  if (pageId) {
    S.curPage = pageId;
    S.curSection = findPage(S.issue, pageId)?.section.id ?? S.curSection;
  }
  emit("selection");
}

export const currentPage = () => (S.curPage && findPage(S.issue, S.curPage)) || allPages(S.issue)[0] || null;

// ---------- toasts ----------
export function toast(msg, kind = "info", ms = 3500) {
  const box = document.getElementById("toasts");
  const t = h(`div.toast.${kind}`, {}, msg);
  box.append(t);
  setTimeout(() => t.remove(), ms);
  return t;
}
