import { getVisionThemeIds } from "@nikolayvalev/design-system";

/*
 * Every number the portal states about the system comes from here, and every
 * number here comes from code. The portal once said "20 visual themes" and
 * "three CSS profiles" for months after both stopped being true; a count typed
 * into a template is a count that drifts.
 */

export const VISION_COUNT = getVisionThemeIds().length;

/** Mirrors the `registerTool` calls in `src/mcpServer.ts`. */
export const MCP_TOOLS = [
  { name: "list_components", category: "discovery", params: "query?" },
  { name: "list_sections", category: "discovery", params: "query?" },
  { name: "list_pages", category: "discovery", params: "query?" },
  { name: "list_artifacts", category: "discovery", params: "kind, query?" },
  { name: "get_component_source", category: "source", params: "name" },
  { name: "get_section_source", category: "source", params: "name" },
  { name: "get_page_source", category: "source", params: "name" },
  { name: "get_artifact_source", category: "source", params: "kind, name" },
  { name: "get_component_bundle", category: "bundle", params: "names[]" },
  { name: "get_section_bundle", category: "bundle", params: "names[]" },
  { name: "get_page_bundle", category: "bundle", params: "names[]" },
  { name: "get_artifact_bundle", category: "bundle", params: "kind, names[]" },
  { name: "list_themes", category: "themes", params: "" },
  { name: "get_theme", category: "themes", params: "id" },
  { name: "get_contribution_guide", category: "guide", params: "" },
] as const;

/** Mirrors the `registerResource` calls in `src/mcpServer.ts`. */
export const MCP_RESOURCES = [
  "design-system://components",
  "design-system://sections",
  "design-system://pages",
  "design-system://themes",
  "design-system://contribution-guide",
] as const;

export const MCP_TOOL_COUNT = MCP_TOOLS.length;
export const MCP_RESOURCE_COUNT = MCP_RESOURCES.length;

/** The one-line description used on every page that describes the system. */
export const PITCH = `One component library, ${VISION_COUNT} visual identities, and an accessibility floor no theme can break.`;
