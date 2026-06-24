import "dotenv/config";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

import { extractDesignTokens } from "./src/extractDesignTokens.js";

const ROOT = process.cwd();
const OUTPUT_DIR = path.join(ROOT, "output");

// Default sample emails to process when no file argument is passed.
const DEFAULT_SAMPLES = [
  "ProjectID_00597.html",
  "ProjectID_00618.html",
  "ProjectID_00707.html",
];

async function processFile(file) {
  const abs = path.resolve(ROOT, file);
  const base = path.basename(abs).replace(/\.html?$/i, "");
  const sourceName = path.basename(abs);

  console.log(`\n→ Extracting design tokens from ${sourceName} ...`);
  const html = await readFile(abs, "utf8");

  const tokens = await extractDesignTokens(html, { sourceName });

  await mkdir(OUTPUT_DIR, { recursive: true });
  const outPath = path.join(OUTPUT_DIR, `${base}.designtokens.json`);
  await writeFile(outPath, JSON.stringify(tokens, null, 2), "utf8");

  console.log(`  ✓ Wrote ${path.relative(ROOT, outPath)}`);
  console.log(`    primary=${tokens?.colorPalette?.primary ?? "?"}` +
    ` | button.radius=${tokens?.button?.borderRadius ?? "?"}` +
    ` | maxWidth=${tokens?.layout?.maxWidth ?? "?"}`);
}

async function main() {
  const args = process.argv.slice(2);
  const files = args.length > 0 ? args : DEFAULT_SAMPLES;

  console.log(`Design-token extractor — ${files.length} file(s)`);

  for (const file of files) {
    try {
      await processFile(file);
    } catch (err) {
      console.error(`  ✗ Failed on ${file}: ${err.message}`);
      process.exitCode = 1;
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
