// npm run snap -- <issue-id> [--pages 1-4] [--scale 1.5] [--out exports/snaps]
// Renders pages to PNG so you (or Claude Code) can look at the layout.
import path from "node:path";
import { withStudio, parseArgs, die, printReport } from "./_cli.mjs";
import { snapshot } from "../studio/lib/browser.mjs";
import { EXPORTS } from "../studio/lib/paths.mjs";

const a = parseArgs();
const issue = a._[0] || die("Usage: npm run snap -- <issue-id> [--pages 1-4] [--scale 1.5]");
const outDir = path.resolve(a.out || path.join(EXPORTS, "snaps"));

await withStudio(async (base) => {
  const r = await snapshot(base, issue, { pages: [a.pages, ...a._.slice(1)].filter((x) => x && x !== true).join(","), outDir, scale: Number(a.scale) || 1.5 });
  if (!a.quiet) printReport(r.report);
  console.log("\n✓ Page images:");
  for (const f of r.files) console.log("  " + f);
});
