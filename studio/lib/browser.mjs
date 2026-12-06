// Headless Chrome/Edge helpers: PDF export, page snapshots and the layout report.
// Uses the browser already installed on this PC (puppeteer-core, no download).
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

export function findBrowser() {
  const candidates = [
    process.env.BROWSER_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Google\\Chrome\\Application\\chrome.exe"),
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error("No Chrome or Edge found. Set BROWSER_PATH in .env.");
  return found;
}

async function withPage(fn, viewport = { width: 1400, height: 1000, deviceScaleFactor: 1 }) {
  const browser = await puppeteer.launch({
    executablePath: findBrowser(),
    headless: true,
    args: ["--font-render-hinting=none", "--disable-gpu"],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport(viewport);
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    return await fn(page, errors);
  } finally {
    await browser.close();
  }
}

async function loadPrint(page, base, issueId, { mode = "digital", pages = "", screen = false } = {}, errors = []) {
  const q = new URLSearchParams({ issue: issueId, mode, pages, screen: screen ? "1" : "" });
  await page.goto(`${base}/print.html?${q}`, { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction("window.__layoutDone === true || !!window.__layoutError", { timeout: 180000 });
  const err = await page.evaluate("window.__layoutError");
  if (err) throw new Error("Layout failed: " + err + (errors.length ? "\n" + errors.join("\n") : ""));
  return page.evaluate("window.__layoutReport");
}

export async function exportPdf(base, issueId, { mode = "digital", pages = "", out }) {
  return withPage(async (page, errors) => {
    const report = await loadPrint(page, base, issueId, { mode, pages }, errors);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
    return { file: out, report };
  });
}

export async function snapshot(base, issueId, { pages = "", outDir, scale = 1.5 }) {
  return withPage(
    async (page, errors) => {
      const report = await loadPrint(page, base, issueId, { mode: "digital", pages, screen: true }, errors);
      fs.mkdirSync(outDir, { recursive: true });
      const files = [];
      for (const el of await page.$$(".sheet")) {
        const n = await el.evaluate((e) => e.dataset.number);
        const file = path.join(outDir, `${issueId}-p${String(n).padStart(3, "0")}.png`);
        await el.screenshot({ path: file });
        files.push(file);
      }
      return { files, report };
    },
    { width: 1400, height: 1000, deviceScaleFactor: scale }
  );
}

export async function layoutReport(base, issueId) {
  return withPage((page, errors) => loadPrint(page, base, issueId, { mode: "digital" }, errors));
}
