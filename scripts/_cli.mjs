// Shared helpers for the CLI scripts: start a private studio server, parse args.
import { loadEnv } from "../studio/lib/paths.mjs";
loadEnv();
const { createStudioServer } = await import("../studio/server.mjs");

/** Run fn(baseUrl) against a temporary server on a random port. */
export async function withStudio(fn) {
  const studio = createStudioServer();
  const base = await studio.listen(0);
  try {
    return await fn(base);
  } finally {
    await studio.close();
  }
}

/** --key value / --flag → {key: value|true}, positional → _ */
export function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        out[k] = next;
        i++;
      } else out[k] = true;
    } else out._.push(a);
  }
  return out;
}

export function die(msg) {
  console.error("✗ " + msg);
  process.exit(1);
}

export function printReport(r) {
  console.log(`\n${r.title}  (${r.issue})  ·  ${r.pageCount} pages  ·  trim ${r.trim}`);
  console.log("\nSections:");
  for (const s of r.sections) console.log(`  - ${s.title} [${s.id}]  ${s.pages} page(s)`);
  console.log("\nStories:");
  for (const [id, s] of Object.entries(r.stories || {}))
    console.log(`  - ${id}: ${s.words} words in ${s.frames} frame(s)  ${s.overflow ? `⚠ OVERFLOW: ${s.remainingWords} words don't fit` : "✓ fits"}`);
  const warn = [];
  for (const id of r.missingStories || []) warn.push(`missing story file stories/${id}.md`);
  for (const id of r.unusedStories || []) warn.push(`story "${id}" is not placed in any frame`);
  for (const id of r.inlineOverflow || []) warn.push(`text box ${id} overflows (text cut off)`);
  for (const src of r.missingImages || []) warn.push(`image not found: ${src}`);
  for (const p of r.problems || []) warn.push(`page ${p.page}, frame ${p.frame}: ${p.problem}`);
  console.log(warn.length ? "\nNotes:\n" + warn.map((w) => "  ! " + w).join("\n") : "\nNo problems found.");
}
