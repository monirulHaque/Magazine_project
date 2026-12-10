// ছায়াপথ Studio: local server for the magazine layout app.
// No framework: node:http + the file store. Start with `npm run studio`.
import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { MAG, PUBLIC, NODE_MODULES, EXPORTS, ROOT, safeJoin, checkId } from "./lib/paths.mjs";
import * as store from "./lib/store.mjs";
import { generateImage, extFor, mimeFor } from "./lib/gemini.mjs";
import { exportPdf } from "./lib/browser.mjs";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".pdf": "application/pdf",
  ".ico": "image/x-icon",
};

function send(res, status, body, type = "application/json; charset=utf-8") {
  const data = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(data);
}

async function readBody(req, limit = 80 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw Object.assign(new Error("Request too large"), { status: 413 });
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}
const readJsonBody = async (req) => JSON.parse((await readBody(req)).toString("utf8") || "{}");

async function serveFile(res, file, cache = false) {
  try {
    const st = await fsp.stat(file);
    if (!st.isFile()) return send(res, 404, { error: "Not found" });
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Content-Length": st.size,
      "Cache-Control": cache ? "public, max-age=86400" : "no-store",
    });
    fs.createReadStream(file).pipe(res);
  } catch {
    send(res, 404, { error: "Not found" });
  }
}

// ---------- live events (Server-Sent Events) ----------
const clients = new Set();
function broadcast(msg) {
  const line = `data: ${JSON.stringify(msg)}\n\n`;
  for (const c of clients) c.write(line);
}

function watchMagazine() {
  const timers = new Map();
  try {
    fs.watch(MAG, { recursive: true }, (_evt, filename) => {
      if (!filename) return;
      const rel = filename.split(path.sep).join("/");
      if (rel.endsWith(".tmp") || rel.includes("/_trash/") || rel === "ai-log.csv") return;
      clearTimeout(timers.get(rel));
      timers.set(
        rel,
        setTimeout(async () => {
          timers.delete(rel);
          const abs = path.join(MAG, rel);
          let hash = null;
          try {
            const st = await fsp.stat(abs);
            if (st.isDirectory()) return;
            hash = store.sha1(await fsp.readFile(abs));
          } catch {}
          if (hash && store.recentWrites.get(path.resolve(abs)) === hash) return; // our own write
          broadcast({ type: "change", path: rel });
        }, 200)
      );
    });
  } catch (e) {
    console.warn("File watching unavailable:", e.message);
  }
}

// ---------- darkroom (python) ----------
function runDarkroom(input, output, opts = {}) {
  const args = [path.join(ROOT, "scripts", "darkroom.py"), input, output];
  for (const k of ["grain", "scratches", "vignette", "seed", "bitmap"]) {
    if (opts[k] !== undefined && opts[k] !== null && opts[k] !== "") args.push("--" + k, String(opts[k]));
  }
  return new Promise((resolve, reject) => {
    const p = spawn(process.env.PYTHON || "python", args, { cwd: ROOT });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => reject(new Error("Could not start Python: " + e.message + " (set PYTHON in .env)")));
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error("darkroom.py failed: " + err.slice(-800)))));
  });
}

// ---------- API ----------
async function api(req, res, url, base) {
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent); // ["api", ...]
  const m = req.method;

  if (parts[1] === "events" && m === "GET") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
    res.write(`data: ${JSON.stringify({ type: "hello" })}\n\n`);
    clients.add(res);
    const ping = setInterval(() => res.write(": ping\n\n"), 25000);
    req.on("close", () => {
      clearInterval(ping);
      clients.delete(res);
    });
    return;
  }

  if (parts[1] === "state" && m === "GET") {
    const [magazine, issues, tpl] = await Promise.all([store.getMagazine(), store.listIssues(), store.listTemplates()]);
    const stylePrompt = await fsp.readFile(path.join(MAG, "style-prompt.txt"), "utf8").catch(() => "");
    return send(res, 200, {
      magazine,
      issues,
      templates: tpl.templates,
      sectionPresets: tpl.sections,
      stylePrompt,
      hasKey: !!process.env.GEMINI_API_KEY,
    });
  }

  if (parts[1] === "magazine" && m === "PUT") {
    const body = await readJsonBody(req);
    await store.writeJSON(path.join(MAG, "magazine.json"), body);
    return send(res, 200, { ok: true });
  }

  if (parts[1] === "templates" && m === "POST") {
    const body = await readJsonBody(req);
    await store.saveTemplate(body.id, body.data);
    return send(res, 200, { ok: true });
  }

  if (parts[1] === "issues") {
    if (parts.length === 2 && m === "GET") return send(res, 200, await store.listIssues());
    if (parts.length === 2 && m === "POST") {
      const body = await readJsonBody(req);
      return send(res, 200, await store.createIssue(checkId(body.id, "issue id"), body.title));
    }
    const id = checkId(parts[2], "issue id");
    const sub = parts[3];

    if (!sub && m === "GET") return send(res, 200, await store.getIssue(id));
    if (!sub && m === "PUT") {
      await store.saveIssue(id, await readJsonBody(req));
      return send(res, 200, { ok: true });
    }

    if (sub === "stories" && parts[4] && m === "PUT") {
      await store.saveStory(id, parts[4], (await readBody(req)).toString("utf8"));
      return send(res, 200, { ok: true });
    }

    if (sub === "assets" && m === "GET") return send(res, 200, await store.listAssets(id));
    if (sub === "assets" && m === "POST") {
      const name = url.searchParams.get("name") || "upload.png";
      if (!store.IMAGE_EXT.test(name)) return send(res, 400, { error: "Only image files can be uploaded" });
      const rel = await store.saveAsset(id, name, await readBody(req), null, "uploads");
      return send(res, 200, { path: rel });
    }

    if (sub === "generate" && m === "POST") {
      const b = await readJsonBody(req);
      if (!b.prompt?.trim()) return send(res, 400, { error: "Write a prompt first" });
      const stylePrompt = b.houseStyle ? await fsp.readFile(path.join(MAG, "style-prompt.txt"), "utf8").catch(() => "") : "";
      const fullPrompt = [b.prompt.trim(), stylePrompt.trim()].filter(Boolean).join("\n\n");
      const dir = store.issueDir(id);
      const refs = [];
      for (const r of (b.refs || []).slice(0, 10)) {
        const abs = safeJoin(dir, r);
        refs.push({ mimeType: mimeFor(abs), data: (await fsp.readFile(abs)).toString("base64") });
      }
      const count = Math.max(1, Math.min(4, Number(b.count) || 1));
      const results = [];
      const errors = [];
      for (let i = 0; i < count; i++) {
        try {
          const out = await generateImage({ prompt: fullPrompt, model: b.model, aspectRatio: b.aspectRatio, imageSize: b.imageSize, refs });
          for (const img of out.images) {
            const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
            const meta = {
              ai: true,
              tool: "Nano Banana (Gemini API)",
              model: out.model,
              prompt: b.prompt.trim(),
              houseStyle: !!b.houseStyle,
              fullPrompt,
              aspectRatio: b.aspectRatio || null,
              imageSize: b.imageSize || null,
              refs: b.refs || [],
              created: new Date().toISOString(),
              note: out.text || undefined,
            };
            const rel = await store.saveAsset(id, `${store.slugify(b.name || b.prompt)}-${stamp}${extFor(img.mimeType)}`, img.buffer, meta, "gen");
            await store.appendAiLog({ date: meta.created, issue: id, file: rel, model: out.model, aspectRatio: meta.aspectRatio, imageSize: meta.imageSize, prompt: meta.prompt });
            results.push(rel);
          }
        } catch (e) {
          errors.push(e.message);
          break;
        }
      }
      if (!results.length) return send(res, 502, { error: errors[0] || "Generation failed" });
      return send(res, 200, { assets: results, errors });
    }

    if (sub === "darkroom" && m === "POST") {
      const b = await readJsonBody(req);
      const dir = store.issueDir(id);
      const input = safeJoin(dir, b.asset);
      const outRel = b.asset.replace(/(\.[^.]+)?$/, b.bitmap ? "-lineart.png" : "-dark.png");
      let output = safeJoin(dir, outRel);
      for (let i = 2; fs.existsSync(output); i++) output = safeJoin(dir, outRel.replace(/\.png$/, `-${i}.png`));
      await runDarkroom(input, output, b);
      const rel = path.relative(dir, output).split(path.sep).join("/");
      const srcMeta = await store.readJSON(input.replace(/\.[^.]+$/, ".json"), null).catch(() => null);
      await store.writeJSON(output.replace(/\.png$/, ".json"), { ...(srcMeta || {}), derivedFrom: b.asset, process: "darkroom", options: b });
      return send(res, 200, { path: rel });
    }

    if (sub === "export" && m === "POST") {
      const b = await readJsonBody(req);
      const mode = ["digital", "print", "marks"].includes(b.mode) ? b.mode : "digital";
      const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 12);
      const out = path.join(EXPORTS, `${id}-${mode}-${stamp}.pdf`);
      const r = await exportPdf(base, id, { mode, pages: b.pages || "", out });
      return send(res, 200, { file: r.file, url: "/exports/" + path.basename(r.file), report: r.report });
    }
  }

  send(res, 404, { error: "Unknown API route" });
}

export function createStudioServer() {
  let base = "";
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    try {
      if (url.pathname.startsWith("/api/")) return await api(req, res, url, base);
      if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "Method not allowed" });

      const p = decodeURIComponent(url.pathname);
      if (p.startsWith("/magazine/")) return serveFile(res, safeJoin(MAG, p.slice("/magazine/".length)));
      if (p.startsWith("/fonts/")) return serveFile(res, safeJoin(path.join(NODE_MODULES, "@fontsource"), p.slice("/fonts/".length)), true);
      if (p === "/vendor/marked.esm.js") return serveFile(res, path.join(NODE_MODULES, "marked", "lib", "marked.esm.js"), true);
      if (p.startsWith("/exports/")) return serveFile(res, safeJoin(EXPORTS, p.slice("/exports/".length)));
      return serveFile(res, safeJoin(PUBLIC, p === "/" ? "index.html" : p.slice(1)));
    } catch (e) {
      if (!res.headersSent) send(res, e.status || 500, { error: e.message });
      if (!e.status) console.error(e);
    }
  });
  return {
    server,
    listen(port = 0, host = "127.0.0.1") {
      return new Promise((resolve) =>
        server.listen(port, host, () => {
          base = `http://127.0.0.1:${server.address().port}`;
          resolve(base);
        })
      );
    },
    close: () => new Promise((r) => server.close(r)),
    watch: watchMagazine,
  };
}
