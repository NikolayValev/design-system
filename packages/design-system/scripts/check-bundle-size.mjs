/*
 * Measures what an app pays to use the package, and fails when an entry grows
 * past its budget in size-budget.json.
 *
 * Each JS entry is bundled the way an app's bundler would: from the built
 * dist/, minified and tree-shaken, with React left out because the app already
 * has it. Radix and the rest of the package's own dependencies stay in, since
 * the app ships those too. Sizes are gzipped bytes.
 *
 * Run after `pnpm run build`. Pass --update to rewrite the budgets as the
 * current sizes plus 10% headroom, when a size change is deliberate.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const budgetPath = join(pkgDir, "size-budget.json");
const update = process.argv.includes("--update");

const JS_ENTRIES = {
  "Whole package (import *)": "export * from './dist/index.js';",
  Button: "export { Button } from './dist/index.js';",
  "VisionProvider and registry":
    "export { VisionProvider, defaultVisionRegistry } from './dist/index.js';",
  Dialog:
    "export { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from './dist/index.js';",
  "Form fields (Field, Input, Select)":
    "export { Field, Input, Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './dist/index.js';",
};

const CSS_ENTRIES = {
  "One vision's CSS (editorial.css)": "dist/styles/editorial.css",
};

async function bundledSize(contents) {
  const result = await build({
    stdin: { contents, resolveDir: pkgDir, loader: "js" },
    bundle: true,
    minify: true,
    treeShaking: true,
    format: "esm",
    platform: "browser",
    write: false,
    logLevel: "silent",
    external: ["react", "react-dom", "react/jsx-runtime"],
  });
  return gzipSync(result.outputFiles[0].contents).length;
}

const sizes = {};
for (const [name, contents] of Object.entries(JS_ENTRIES))
  sizes[name] = await bundledSize(contents);
for (const [name, file] of Object.entries(CSS_ENTRIES)) {
  sizes[name] = gzipSync(readFileSync(join(pkgDir, file))).length;
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;

if (update) {
  const budgets = Object.fromEntries(
    Object.entries(sizes).map(([name, size]) => [
      name,
      Math.ceil((size * 1.1) / 100) * 100,
    ]),
  );
  writeFileSync(budgetPath, `${JSON.stringify(budgets, null, 2)}\n`);
  console.log(
    `Wrote ${Object.keys(budgets).length} budgets to size-budget.json.`,
  );
  process.exit(0);
}

const budgets = JSON.parse(readFileSync(budgetPath, "utf8"));
const failures = [];
const width = Math.max(...Object.keys(sizes).map((n) => n.length));
console.log(
  `${"Entry".padEnd(width)}  ${"gzip".padStart(9)}  ${"budget".padStart(9)}`,
);
for (const [name, size] of Object.entries(sizes)) {
  const budget = budgets[name];
  const mark =
    budget === undefined ? "  (no budget)" : size > budget ? "  over" : "";
  console.log(
    `${name.padEnd(width)}  ${kb(size).padStart(9)}  ${(budget ? kb(budget) : "-").padStart(9)}${mark}`,
  );
  if (budget === undefined)
    failures.push(`${name} has no budget in size-budget.json`);
  else if (size > budget)
    failures.push(
      `${name} is ${kb(size)} gzipped, ${kb(size - budget)} over its ${kb(budget)} budget`,
    );
}
for (const name of Object.keys(budgets)) {
  if (!(name in sizes))
    failures.push(
      `size-budget.json has a budget for "${name}", which isn't measured`,
    );
}

if (failures.length > 0) {
  console.error(`\nBundle size check failed (${failures.length}):`);
  for (const f of failures) console.error(`  x ${f}`);
  console.error(
    "\nIf the growth is deliberate, run `pnpm size:update` and commit size-budget.json.",
  );
  process.exit(1);
}
console.log("\nBundle sizes are within budget.");
