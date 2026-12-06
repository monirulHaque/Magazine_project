// File-based store. The JSON/Markdown files ARE the database, so Claude Code
// (or you, in any editor) can change them and the studio picks the change up live.
import fs from "node:fs/promises";
import fss from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { MAG, ISSUES, TEMPLATES, safeJoin, checkId } from "./paths.mjs";

export const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|svg)$/i;
/** abs path -> sha1 of the last content written by the studio (to ignore our own echoes) */
export const recentWrites = new Map();
export const sha1 = (buf) => crypto.createHash("sha1").update(buf).digest("hex");

export async function writeFileAtomic(file, data) {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  await fs.mkdir(path.dirname(file), { recursive: true });
  recentWrites.set(path.resolve(file), sha1(buf));
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  try {
    await fs.writeFile(tmp, buf);
    await fs.rename(tmp, file);
  } catch {
    // Windows can refuse a rename while another program holds the file; fall back.
    await fs.rm(tmp, { force: true });
    await fs.writeFile(file, buf);
  }
}

export async function readJSON(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (e) {
    if (fallback !== undefined && e.code === "ENOENT") return fallback;
    throw e;
  }
}
export const writeJSON = (file, obj) => writeFileAtomic(file, JSON.stringify(obj, null, 2) + "\n");

export const issueDir = (id) => safeJoin(ISSUES, checkId(id, "issue id"));

export async function getMagazine() {
  return readJSON(path.join(MAG, "magazine.json"));
}

export async function listIssues() {
  if (!fss.existsSync(ISSUES)) return [];
  const out = [];
  for (const d of await fs.readdir(ISSUES, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const f = path.join(ISSUES, d.name, "issue.json");
    if (!fss.existsSync(f)) continue;
    try {
      const j = await readJSON(f);
      out.push({ id: d.name, title: j.title ?? d.name, number: j.number ?? null, date: j.date ?? "" });
    } catch (e) {
      out.push({ id: d.name, title: `${d.name} (issue.json has an error: ${e.message})`, broken: true });
    }
  }
  return out.sort((a, b) => (a.number ?? 999) - (b.number ?? 999) || a.id.localeCompare(b.id));
}

export async function getIssue(id) {
  const dir = issueDir(id);
  const issue = await readJSON(path.join(dir, "issue.json"));
  const stories = {};
  const sdir = path.join(dir, "stories");
  if (fss.existsSync(sdir)) {
    for (const f of await fs.readdir(sdir)) {
      if (f.endsWith(".md")) stories[f.slice(0, -3)] = await fs.readFile(path.join(sdir, f), "utf8");
    }
  }
  return { issue, stories, assets: await listAssets(id) };
}

export async function saveIssue(id, issue) {
  if (!issue || !Array.isArray(issue.sections)) {
    const err = new Error("issue.json must have a sections array");
    err.status = 400;
    throw err;
  }
  issue.id = id;
  await writeJSON(path.join(issueDir(id), "issue.json"), issue);
}

export async function saveStory(id, sid, text) {
  checkId(sid, "story id");
  await writeFileAtomic(path.join(issueDir(id), "stories", sid + ".md"), text.replace(/\r\n/g, "\n"));
}

export async function listAssets(id) {
  const root = path.join(issueDir(id), "assets");
  const out = [];
  async function walk(dir) {
    if (!fss.existsSync(dir)) return;
    for (const d of await fs.readdir(dir, { withFileTypes: true })) {
      const abs = path.join(dir, d.name);
      if (d.isDirectory()) {
        if (!d.name.startsWith("_")) await walk(abs);
        continue;
      }
      if (!IMAGE_EXT.test(d.name)) continue;
      const st = await fs.stat(abs);
      const rel = "assets/" + path.relative(root, abs).split(path.sep).join("/");
      const meta = await readJSON(abs.replace(/\.[^.]+$/, ".json"), null).catch(() => null);
      out.push({ path: rel, name: d.name, size: st.size, mtime: st.mtimeMs, meta });
    }
  }
  await walk(root);
  return out.sort((a, b) => b.mtime - a.mtime);
}

export function slugify(s, fallback = "image") {
  const slug = String(s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || fallback;
}

/** Save an image into the issue's assets (optionally in a subfolder) with an optional sidecar .json */
export async function saveAsset(id, name, buffer, meta = null, sub = "") {
  const root = path.join(issueDir(id), "assets", sub);
  const ext = (name.match(/\.[a-z0-9]+$/i)?.[0] ?? ".png").toLowerCase();
  const base = slugify(name.replace(/\.[^.]+$/, ""));
  let file = path.join(root, base + ext);
  for (let i = 2; fss.existsSync(file); i++) file = path.join(root, `${base}-${i}${ext}`);
  await writeFileAtomic(file, buffer);
  if (meta) await writeJSON(file.replace(/\.[^.]+$/, ".json"), meta);
  const rel = "assets/" + path.relative(path.join(issueDir(id), "assets"), file).split(path.sep).join("/");
  return rel;
}

export async function listTemplates() {
  const out = [];
  if (!fss.existsSync(TEMPLATES)) return { templates: out, sections: [] };
  for (const f of await fs.readdir(TEMPLATES)) {
    if (!f.endsWith(".json") || f.startsWith("_")) continue;
    try {
      out.push({ id: f.slice(0, -5), ...(await readJSON(path.join(TEMPLATES, f))) });
    } catch (e) {
      out.push({ id: f.slice(0, -5), label: `${f} (error: ${e.message})`, broken: true, page: { frames: [] } });
    }
  }
  out.sort((a, b) => (a.order ?? 50) - (b.order ?? 50));
  const sections = await readJSON(path.join(TEMPLATES, "_sections.json"), []);
  return { templates: out, sections };
}

export async function saveTemplate(tid, data) {
  checkId(tid, "template id");
  await writeJSON(path.join(TEMPLATES, tid + ".json"), data);
}

export async function createIssue(id, title) {
  const dir = issueDir(id);
  if (fss.existsSync(dir)) {
    const err = new Error(`Issue "${id}" already exists`);
    err.status = 409;
    throw err;
  }
  await fs.mkdir(path.join(dir, "stories"), { recursive: true });
  await fs.mkdir(path.join(dir, "assets"), { recursive: true });
  const issue = {
    id,
    title: title || id,
    number: null,
    date: "",
    folio: { offset: 0 },
    sections: [
      {
        id: "s-cover",
        title: "প্রচ্ছদ",
        kind: "cover",
        toc: false,
        pages: [{ id: "p-cover", className: "dark", bg: "#0B0B0C", folio: false, frames: [] }],
      },
    ],
  };
  await saveIssue(id, issue);
  return issue;
}

export async function appendAiLog(row) {
  const file = path.join(MAG, "ai-log.csv");
  const cells = [row.date, row.issue, row.file, row.model, row.aspectRatio, row.imageSize, row.prompt].map(
    (v) => `"${String(v ?? "").replace(/"/g, '""')}"`
  );
  if (!fss.existsSync(file)) await fs.writeFile(file, "date,issue,file,model,aspect,size,prompt\n");
  await fs.appendFile(file, cells.join(",") + "\n");
}
