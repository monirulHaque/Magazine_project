// npm run studio  →  starts the layout app at http://localhost:4321
import { exec } from "node:child_process";
import { loadEnv } from "./lib/paths.mjs";
loadEnv();
const { createStudioServer } = await import("./server.mjs");

const port = Number(process.env.PORT) || 4321;
const studio = createStudioServer();
studio.watch();
const base = await studio.listen(port);
const url = base.replace("127.0.0.1", "localhost");
console.log(`\n  অন্ধকারনামা Studio is running →  ${url}\n`);
console.log(`  Nano Banana key: ${process.env.GEMINI_API_KEY ? "found in .env" : "MISSING (add GEMINI_API_KEY to .env)"}`);
console.log("  Press Ctrl+C to stop.\n");

if (process.argv.includes("--open")) {
  const cmd = process.platform === "win32" ? `start "" "${url}"` : process.platform === "darwin" ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd);
}
