// Central paths for the studio. Everything the magazine owns lives in /magazine.
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const MAG = path.join(ROOT, "magazine");
export const ISSUES = path.join(MAG, "issues");
export const TEMPLATES = path.join(MAG, "templates");
export const EXPORTS = path.join(ROOT, "exports");
export const PUBLIC = path.join(ROOT, "studio", "public");
export const NODE_MODULES = path.join(ROOT, "node_modules");

/** Join `rel` onto `base` and refuse anything that escapes `base`. */
export function safeJoin(base, rel) {
  const resolved = path.resolve(base, "." + path.sep + String(rel).replace(/^[/\\]+/, ""));
  if (resolved !== base && !resolved.startsWith(base + path.sep)) {
    const err = new Error("Path escapes its folder: " + rel);
    err.status = 400;
    throw err;
  }
  return resolved;
}

/** Minimal .env loader (no dependency). Existing environment variables win. */
export function loadEnv() {
  const file = path.join(ROOT, ".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let v = m[2];
    if (/^(["']).*\1$/.test(v)) v = v.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = v;
  }
}

export const ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/i;
export function checkId(id, what = "id") {
  if (!ID_RE.test(String(id))) {
    const err = new Error(`Invalid ${what}: "${id}" (use letters, digits, - and _)`);
    err.status = 400;
    throw err;
  }
  return id;
}
