// npm run check -- <issue-id> [--json]
// Lays the issue out in headless Chrome and reports overflowing stories, missing images, etc.
import { withStudio, parseArgs, die, printReport } from "./_cli.mjs";
import { layoutReport } from "../studio/lib/browser.mjs";

const a = parseArgs();
const issue = a._[0] || die("Usage: npm run check -- <issue-id> [--json]");
await withStudio(async (base) => {
  const r = await layoutReport(base, issue);
  if (a.json) console.log(JSON.stringify(r, null, 2));
  else printReport(r);
  const bad = Object.values(r.stories || {}).some((s) => s.overflow) || r.missingStories?.length || r.missingImages?.length || r.inlineOverflow?.length;
  process.exitCode = bad ? 2 : 0;
});
