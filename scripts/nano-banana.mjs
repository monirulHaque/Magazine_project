// npm run gen -- <issue-id> --prompt "..." [--aspect 3:4] [--size 2K] [--model id]
//                [--ref assets/x.png --ref ...] [--no-style] [--count 2] [--name slug]
//                [--frame <frameId>]   ← also puts the first result into that image frame
// Generates images with Nano Banana into magazine/issues/<id>/assets/gen/ (+ sidecar .json, ai-log.csv).
import fs from "node:fs";
import path from "node:path";
import { loadEnv, MAG } from "../studio/lib/paths.mjs";
import * as store from "../studio/lib/store.mjs";
import { generateImage, extFor, mimeFor } from "../studio/lib/gemini.mjs";
import { safeJoin } from "../studio/lib/paths.mjs";
loadEnv();

const argv = process.argv.slice(2);
const refs = [];
const opts = { _: [] };
for (let i = 0; i < argv.length; i++) {
  const k = argv[i];
  if (k === "--ref") refs.push(argv[++i]);
  else if (k === "--no-style") opts.noStyle = true;
  else if (k.startsWith("--")) opts[k.slice(2)] = argv[++i];
  else opts._.push(k);
}
const issue = opts._[0];
if (!issue || !opts.prompt) {
  console.error('Usage: npm run gen -- <issue-id> --prompt "scene…" [--aspect 3:4] [--size 2K] [--ref assets/x.png] [--frame f-id]');
  process.exit(1);
}

const mag = await store.getMagazine();
const model = opts.model || mag.image?.defaultModel;
const imageSize = opts.size || mag.image?.defaultSize || "2K";
const style = opts.noStyle ? "" : fs.readFileSync(path.join(MAG, "style-prompt.txt"), "utf8").trim();
const fullPrompt = [opts.prompt.trim(), style].filter(Boolean).join("\n\n");
const dir = store.issueDir(issue);
const refData = refs.map((r) => {
  const abs = safeJoin(dir, r);
  return { mimeType: mimeFor(abs), data: fs.readFileSync(abs).toString("base64") };
});

const made = [];
for (let n = 0; n < Math.max(1, Math.min(4, Number(opts.count) || 1)); n++) {
  console.log(`… generating (${model}, ${opts.aspect || "default aspect"}, ${imageSize})`);
  const out = await generateImage({ prompt: fullPrompt, model, aspectRatio: opts.aspect, imageSize, refs: refData });
  for (const img of out.images) {
    const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
    const meta = { ai: true, tool: "Nano Banana (Gemini API)", model: out.model, prompt: opts.prompt.trim(), houseStyle: !opts.noStyle, fullPrompt, aspectRatio: opts.aspect || null, imageSize, refs, created: new Date().toISOString(), note: out.text || undefined };
    const rel = await store.saveAsset(issue, `${store.slugify(opts.name || opts.prompt)}-${stamp}${extFor(img.mimeType)}`, img.buffer, meta, "gen");
    await store.appendAiLog({ date: meta.created, issue, file: rel, model: out.model, aspectRatio: meta.aspectRatio, imageSize, prompt: meta.prompt });
    made.push(rel);
    console.log("✓ " + rel);
  }
}

if (opts.frame && made[0]) {
  const file = path.join(dir, "issue.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  let done = false;
  for (const s of data.sections) for (const p of s.pages) for (const f of p.frames || []) if (f.id === opts.frame) { f.src = made[0]; done = true; }
  if (done) {
    await store.writeJSON(file, data);
    console.log(`✓ placed in frame ${opts.frame}`);
  } else console.log(`! frame ${opts.frame} not found`);
}
