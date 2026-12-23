/*
 * Keeps Storybook's status tags in step with componentStatus in the package.
 *
 * Every story file under Components/, Charts/ or Showcase/ must carry exactly
 * one status tag (a composed screen tagged "example" is exempt) in its meta (ready, experimental or deprecated), and that tag
 * must match the status of each package component the file renders. The badge
 * in the Storybook sidebar is drawn from these tags, so a drift here would show
 * a component as ready in one place and experimental in another.
 *
 * Reads the built package, so run it after `pnpm turbo run build`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { componentStatus } from "../../packages/design-system/dist/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const storiesDir = join(root, "apps/storybook/src");
const STATUSES = ["ready", "experimental", "deprecated"];
const TRACKED_ROOTS = /^(Components|Charts|Showcase)\//;

const failures = [];
const covered = new Set();
let checked = 0;

for (const file of readdirSync(storiesDir).filter((f) =>
  f.endsWith(".stories.tsx"),
)) {
  const source = readFileSync(join(storiesDir, file), "utf8");
  const metaStart = source.search(/\bconst meta\b|\bexport default\s*\{/);
  if (metaStart === -1) continue;
  const meta = source.slice(metaStart, source.indexOf("\n}", metaStart) + 2);
  const title = /title:\s*["']([^"']+)["']/.exec(meta)?.[1];
  if (!title || !TRACKED_ROOTS.test(title)) continue;

  const tags = [
    ...(/tags:\s*\[([^\]]*)\]/.exec(meta)?.[1] ?? "").matchAll(
      /["']([^"']+)["']/g,
    ),
  ].map((m) => m[1]);
  if (tags.includes("example")) continue;
  const statusTags = tags.filter((t) => STATUSES.includes(t));
  checked += 1;
  if (statusTags.length !== 1) {
    failures.push(
      `${file} (${title}): needs exactly one status tag in its meta, found ${statusTags.length ? statusTags.join(", ") : "none"}`,
    );
    continue;
  }
  const [tag] = statusTags;

  // The package components this file renders: named imports from the package.
  const imported = [
    ...source.matchAll(
      /import\s*\{([^}]*)\}\s*from\s*["']@nikolayvalev\/design-system["']/g,
    ),
  ]
    .flatMap((m) => m[1].split(","))
    .map((name) =>
      name
        .replace(/\btype\b/, "")
        .split(/\s+as\s+/)[0]
        .trim(),
    )
    .filter((name) => name in componentStatus);
  if (imported.length === 0) {
    failures.push(
      `${file} (${title}): imports no component that componentStatus lists`,
    );
  }
  for (const name of imported) {
    covered.add(name);
    if (componentStatus[name].status !== tag) {
      failures.push(
        `${file}: tagged ${tag}, but componentStatus says ${name} is ${componentStatus[name].status}`,
      );
    }
  }
}

if (failures.length > 0) {
  console.error(`Story status tags are out of step (${failures.length}):`);
  for (const f of failures) console.error(`  x ${f}`);
  process.exit(1);
}

const uncovered = Object.keys(componentStatus).filter(
  (name) => !covered.has(name),
);
console.log(`Story status tags OK across ${checked} story files.`);
if (uncovered.length > 0)
  console.log(`No story renders: ${uncovered.join(", ")}`);
