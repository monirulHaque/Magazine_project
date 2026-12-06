// npm run pdf -- <issue-id> [--mode digital|print|marks] [--pages 1-4,7] [--out file.pdf]
import path from "node:path";
import { withStudio, parseArgs, die, printReport } from "./_cli.mjs";
import { exportPdf } from "../studio/lib/browser.mjs";
import { EXPORTS } from "../studio/lib/paths.mjs";

const a = parseArgs();
const issue = a._[0] || die("Usage: npm run pdf -- <issue-id> [--mode digital|print|marks] [--pages 1-4]");
const mode = a.mode || "digital";
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 12);
const out = path.resolve(a.out || path.join(EXPORTS, `${issue}-${mode}-${stamp}.pdf`));

await withStudio(async (base) => {
  const r = await exportPdf(base, issue, { mode, pages: [a.pages, ...a._.slice(1)].filter((x) => x && x !== true).join(","), out });
  printReport(r.report);
  console.log(`\n✓ PDF written: ${r.file}`);
});
