/*
 * A shadcn registry built from the same install bundles the MCP server hands
 * agents, so `npx shadcn add` and `get_component_bundle` install the same
 * files. Served at /r/registry.json and /r/<item>.json on the portal.
 *
 * https://ui.shadcn.com/docs/registry
 */
import {
  getComponentInstallBundle,
  getComponentList,
  type ArtifactInstallBundle,
} from '../tools/designSystemTools.js';

export const REGISTRY_NAME = 'nikolayvalev';
export const REGISTRY_HOMEPAGE = 'https://designsystem.nikolayvalev.com';
const PACKAGE_NAME = '@nikolayvalev/design-system';

type RegistryFile = {
  path: string;
  type: 'registry:file';
  target: string;
  content?: string;
};

export type RegistryItem = {
  $schema: string;
  name: string;
  type: 'registry:ui';
  title: string;
  description: string;
  dependencies: string[];
  files: RegistryFile[];
  docs: string;
};

export type RegistryIndex = {
  $schema: string;
  name: string;
  homepage: string;
  items: Array<Omit<RegistryItem, '$schema' | 'files'> & { files: RegistryFile[] }>;
};

/** `DropdownMenu` → `dropdown-menu`, the name `npx shadcn add` takes. */
export function toItemName(componentName: string): string {
  return componentName
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

/** The component doc's first sentence, for the registry's one-line description. */
function describe(name: string, doc: string): string {
  const withoutName = doc.replace(new RegExp(`^${name}\\s*[—–-]\\s*`), '');
  const sentence = withoutName.split(/(?<=\.)\s/)[0]?.trim() ?? '';
  if (!sentence) return `${name} from the Nikolay Valev design system.`;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

const DOCS =
  `Styles come from ${PACKAGE_NAME}, which this installs. Import one vision's CSS once, ` +
  `such as \`import "${PACKAGE_NAME}/styles/zen.css"\`, and wrap the app in VisionProvider. ` +
  `Every component reads only --vde-* tokens, so it follows whichever vision is active.`;

function toFiles(bundle: ArtifactInstallBundle, withContent: boolean): RegistryFile[] {
  return bundle.files.map(file => ({
    path: `registry/design-system/${file.path}`,
    type: 'registry:file',
    // Keep the source tree, so relative imports such as ../vde-core still resolve.
    target: `${bundle.installRoot}/${file.path}`,
    ...(withContent ? { content: file.source } : {}),
  }));
}

async function itemFor(name: string, doc: string, withContent: boolean): Promise<RegistryItem | null> {
  const bundle = await getComponentInstallBundle([name]);
  if (bundle.files.length === 0 || bundle.warnings.length > 0) {
    return null;
  }
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: toItemName(name),
    type: 'registry:ui',
    title: name,
    description: describe(name, doc),
    dependencies: [PACKAGE_NAME, ...bundle.externalDependencies.filter(dep => dep !== PACKAGE_NAME)],
    files: toFiles(bundle, withContent),
    docs: DOCS,
  };
}

/** The registry index: every component, without file contents. */
export async function buildRegistryIndex(): Promise<RegistryIndex> {
  const components = await getComponentList();
  const items = (
    await Promise.all(components.map(component => itemFor(component.name, component.doc, false)))
  ).filter((item): item is RegistryItem => item !== null);

  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: REGISTRY_NAME,
    homepage: REGISTRY_HOMEPAGE,
    items: items.map(({ $schema: _schema, ...item }) => item),
  };
}

/** One item, with its files' contents, or `null` when no component has that name. */
export async function buildRegistryItem(itemName: string): Promise<RegistryItem | null> {
  const components = await getComponentList();
  const match = components.find(component => toItemName(component.name) === itemName);
  return match ? itemFor(match.name, match.doc, true) : null;
}
