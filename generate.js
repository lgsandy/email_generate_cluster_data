import "dotenv/config";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

import { generateEmailFromTokens } from "./src/generateEmail.js";
import { compileMjml } from "./src/compileMjml.js";

const ROOT = process.cwd();
const TOKENS_DIR = path.join(ROOT, "output");
const OUTPUT_DIR = path.join(ROOT, "generated");
const COMPONENT_DATA = path.join(ROOT, "componentData.json");

// Default token files (Part 1 output) to drive generation when none is passed.
const DEFAULT_TOKEN_FILES = [
  "ProjectID_00597.designtokens.json",
  "ProjectID_00618.designtokens.json",
  "ProjectID_00707.designtokens.json",
].map((f) => path.join(TOKENS_DIR, f));

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function processTokenFile(tokenFile, componentData) {
  const abs = path.resolve(ROOT, tokenFile);
  const base = path.basename(abs).replace(/\.designtokens\.json$/i, "").replace(/\.json$/i, "");

  console.log(`\n→ Generating email from ${path.basename(abs)} (${componentData.length} items) ...`);
  const designTokens = await readJson(abs);

  const { mjml, summaries } = await generateEmailFromTokens(designTokens, componentData);
  const { html, errors } = compileMjml(mjml);

  await mkdir(OUTPUT_DIR, { recursive: true });
  const mjmlPath = path.join(OUTPUT_DIR, `${base}.email.mjml`);
  const htmlPath = path.join(OUTPUT_DIR, `${base}.email.html`);
  const summaryPath = path.join(OUTPUT_DIR, `${base}.summary.json`);

  await writeFile(mjmlPath, mjml, "utf8");
  await writeFile(htmlPath, html, "utf8");
  await writeFile(summaryPath, JSON.stringify(summaries, null, 2), "utf8");

  console.log(`  ✓ ${path.relative(ROOT, mjmlPath)}`);
  console.log(`  ✓ ${path.relative(ROOT, htmlPath)}`);
  console.log(`  ✓ ${path.relative(ROOT, summaryPath)} (${summaries.length} summaries)`);
  if (errors.length) {
    console.warn(`  ! MJML compile warnings (${errors.length}): ` +
      errors.slice(0, 3).map((e) => e.formattedMessage || e.message).join(" | "));
  }
}

async function main() {
  const args = process.argv.slice(2);
  const tokenFiles = args.length > 0 ? args : DEFAULT_TOKEN_FILES;

  const componentData = await readJson(COMPONENT_DATA);
  if (!Array.isArray(componentData) || componentData.length === 0) {
    throw new Error("componentData.json must be a non-empty array");
  }

  console.log(`Email generator — ${tokenFiles.length} token file(s), ${componentData.length} content items`);

  for (const tf of tokenFiles) {
    try {
      await processTokenFile(tf, componentData);
    } catch (err) {
      console.error(`  ✗ Failed on ${tf}: ${err.message}`);
      process.exitCode = 1;
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
