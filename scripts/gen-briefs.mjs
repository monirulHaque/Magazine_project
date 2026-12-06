// npm run gen-briefs -- <issue-id> [--all] [--frames f-a,f-b] [--size 2K] [--model id] [--dry]
// Generates a Nano Banana image for every image frame that has an art brief ("prompt") and
// puts it into the frame. By default only frames whose picture is empty, a placeholder or an
// interim image (sidecar "placeholder"/"interim": true) are generated; --all redoes every briefed frame.
import fs from "node:fs";
import path from "node:path";
import { loadEnv, MAG } from "../studio/lib/paths.mjs";
import * as store from "../studio/lib/store.mjs";
import { generateImage, extFor } from "../studio/lib/gemini.mjs";
import { nearestAspect } from "../studio/public/js/model.js";
loadEnv();

const argv = process.argv.slice(2);
const opt = { _: [] };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--all" || a === "--dry") opt[a.slice(2)] = true;
  else if (a.startsWith("--")) opt[a.slice(2)] = argv[++i];
  else opt._.push(a);
}
const issueId = opt._[0];
if (!issueId) {
  console.error("Usage: npm run gen-briefs -- <issue-id> [--all] [--frames f-a,f-b] [--size 2K] [--dry]");
  process.exit(1);
}
const only = opt.frames ? new Set(String(opt.frames).split(",").map((s) => s.trim())) : null;

const mag = await store.getMagazine();
const dir = store.issueDir(issueId);
const file = path.join(dir, "issue.json");
const style = fs.readFileSync(path.join(MAG, "style-prompt.txt"), "utf8").trim();

function isInterim(src) {
  if (!src) return true;
  const meta = path.join(dir, src.replace(/\.[^.]+$/, ".json"));
  try {
    const m = JSON.parse(fs.readFileSync(meta, "utf8"));
    return !!(m.placeholder || m.interim);
  } catch {
    return false;
  }
}

const todo = [];
let issue = JSON.parse(fs.readFileSync(file, "utf8"));
for (const s of issue.sections)
  for (const p of s.pages)
    for (const f of p.frames || [])
      if (f.type === "image" && f.prompt && (only ? only.has(f.id) : opt.all || isInterim(f.src))) todo.push({ id: f.id, prompt: f.prompt, aspect: nearestAspect(f.w, f.h), section: s.title });

if (!todo.length) {
  console.log("Nothing to generate (no briefed frames need art). Use --all to redo every briefed frame.");
  process.exit(0);
}
console.log(`${todo.length} frame(s) to generate:`);
for (const t of todo) console.log(`  ${t.id}  [${t.aspect}]  ${t.section}`);
if (opt.dry) process.exit(0);

const model = opt.model || mag.image?.defaultModel;
const imageSize = opt.size || mag.image?.defaultSize || "2K";
let ok = 0;
for (const t of todo) {
  process.stdout.write(`… ${t.id} `);
  try {
    const fullPrompt = [t.prompt, style].join("\n\n");
    const out = await generateImage({ prompt: fullPrompt, model, aspectRatio: t.aspect, imageSize });
    const img = out.images[0];
    const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
    const meta = { ai: true, tool: "Nano Banana (Gemini API)", model: out.model, prompt: t.prompt, houseStyle: true, fullPrompt, aspectRatio: t.aspect, imageSize, frame: t.id, created: new Date().toISOString() };
    const rel = await store.saveAsset(issueId, `${store.slugify(t.id.replace(/^f-/, ""))}-${stamp}${extFor(img.mimeType)}`, img.buffer, meta, "gen");
    await store.appendAiLog({ date: meta.created, issue: issueId, file: rel, model: out.model, aspectRatio: t.aspect, imageSize, prompt: t.prompt });
    // re-read before writing so edits made meanwhile (studio, Claude) are kept
    issue = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const s of issue.sections) for (const p of s.pages) for (const f of p.frames || []) if (f.id === t.id) f.src = rel;
    await store.writeJSON(file, issue);
    ok++;
    console.log("✓ " + rel);
  } catch (e) {
    console.log("✗ " + e.message);
    if (/free tier|billing|quota/i.test(e.message)) break;
  }
}
console.log(`\n${ok}/${todo.length} generated.`);
process.exitCode = ok === todo.length ? 0 : 1;
