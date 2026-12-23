/*
 * Validates the shadcn registry the portal serves at /r/.
 *
 * Each item is built from the same install bundle the MCP server hands agents,
 * so the bundle check already proves the files carry their own imports. This
 * checks the registry layer on top: every component has an item, names are
 * what `npx shadcn add` expects, every file has content and a target inside
 * the install root, every relative import in an item points at a file in the
 * same item, and the styles package is a dependency.
 *
 * The full shadcn schema check (shadcn/schema's registryItemSchema) was run by
 * hand when the registry was added; shadcn is too heavy a dependency to pull
 * into CI for it.
 */
import path from "node:path";
import url from "node:url";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
process.env.DESIGN_SYSTEM_SRC_DIR ??= path.join(repoRoot, "packages/design-system/src");

const registry = await import(
  url.pathToFileURL(path.join(repoRoot, "packages/mcp-server/src/registry/shadcn.ts")).href
);
const tools = await import(
  url.pathToFileURL(path.join(repoRoot, "packages/mcp-server/src/tools/designSystemTools.ts")).href
);

const failures = [];
const index = await registry.buildRegistryIndex();
const components = await tools.getComponentList();

if (index.$schema !== "https://ui.shadcn.com/schema/registry.json") failures.push("index: wrong $schema");
if (!index.name || !index.homepage) failures.push("index: missing name or homepage");

const names = index.items.map((item) => item.name);
if (new Set(names).size !== names.length) failures.push("index: duplicate item names");

for (const component of components) {
  if (component.name.includes(".")) {
    failures.push(`component list includes "${component.file}", which isn't a component`);
  }
  if (!names.includes(registry.toItemName(component.name))) {
    failures.push(`no registry item for ${component.name}`);
  }
}

for (const name of names) {
  const item = await registry.buildRegistryItem(name);
  if (!item) {
    failures.push(`${name}: listed in the index but has no item`);
    continue;
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.name)) failures.push(`${name}: not a kebab-case name`);
  if (item.type !== "registry:ui") failures.push(`${name}: type is ${item.type}`);
  if (!item.description) failures.push(`${name}: empty description`);
  if (!item.dependencies.includes("@nikolayvalev/design-system")) {
    failures.push(`${name}: doesn't depend on @nikolayvalev/design-system for its styles`);
  }

  const targets = new Set(item.files.map((file) => file.target));
  for (const file of item.files) {
    if (!file.content?.trim()) failures.push(`${name}: ${file.path} has no content`);
    if (!file.target.startsWith("src/design-system/")) {
      failures.push(`${name}: ${file.path} targets ${file.target}, outside src/design-system/`);
    }
    for (const [, spec] of (file.content ?? "").matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)) {
      const base = path.posix.join(path.posix.dirname(file.target), spec);
      const found = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].some((ext) => targets.has(base + ext));
      if (!found) failures.push(`${name}: ${file.path} imports "${spec}", which isn't in the item`);
    }
  }
}

if (failures.length > 0) {
  console.error(`\nshadcn registry is not valid (${failures.length}):`);
  for (const failure of failures) console.error(`  x ${failure}`);
  process.exit(1);
}

console.log(`shadcn registry OK — ${names.length} items, every file and import accounted for.`);
