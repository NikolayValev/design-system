import type { IncomingMessage, ServerResponse } from "node:http";
import { renderSitePage, sendHtml, sendJson, wantsHtml } from "./_lib/site.js";
import { getVisionThemeIds } from "@nikolayvalev/design-system";
import {
  MCP_RESOURCE_COUNT,
  MCP_RESOURCES,
  MCP_TOOL_COUNT,
  MCP_TOOLS,
  VISION_COUNT,
} from "./_lib/facts.js";

const DOCS_METADATA = {
  section: "docs",
  topics: ["oklch", "theme-contract", "vde-themes", "mcp-tooling"],
  mcpServer: {
    url: "https://designsystem.nikolayvalev.com/mcp",
    transport: "streamable-http",
    toolCount: MCP_TOOL_COUNT,
    resourceCount: MCP_RESOURCE_COUNT,
    tools: MCP_TOOLS,
    resources: MCP_RESOURCES,
  },
};

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (!wantsHtml(req)) {
    sendJson(res, DOCS_METADATA);
    return;
  }

  const body = `
    <section class="panel">
      <span class="pill">Architecture</span>
      <h1 class="hero-title">Design decisions</h1>
      <p class="hero-subtitle">
        Why each layer of the system exists, and how the layers relate to each other.
      </p>
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">Why OKLCH</h2>
      <p style="color:var(--muted);font-size:13px;margin:0 0 12px;line-height:1.55">
        Every color token in this system uses the OKLCH color space instead of HSL or hex.
      </p>
      <div class="grid">
        <article class="card">
          <h3>Perceptual uniformity</h3>
          <p>Equal lightness steps look equal to the human eye. In HSL, <code>hsl(0 100% 50%)</code> and <code>hsl(200 100% 50%)</code> have the same <em>nominal</em> lightness but look drastically different. OKLCH fixes this — <code>L</code> maps to perceived brightness.</p>
        </article>
        <article class="card">
          <h3>Gamut independence</h3>
          <p>The same token value works across sRGB and P3 wide-gamut displays. The browser clips to what the display supports — no separate wide-gamut token set needed.</p>
        </article>
        <article class="card">
          <h3>Safe interpolation</h3>
          <p>Gradients and color mixing don't pass through muddy grey zones. OKLCH interpolation stays vivid across the range — critical for transitions between accent colors.</p>
        </article>
      </div>
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">Two layers and no third</h2>
      <div class="step">
        <div class="step-num">1</div>
        <div class="step-body">
          <p class="step-title">The contract (<code>vde-core/</code>)</p>
          <p>
            <code>VisionTheme</code> in <code>vde-core/types.ts</code>, validated against <code>ThemeSchema.json</code>, defines what a vision
            must supply: twenty semantic colours per mode, plus type, surface, boundary, shadow and motion settings.
            The emitter in <code>vde-core/css.ts</code> turns a vision into <code>--vde-*</code> CSS variables and clamps the
            type scale, so interactive text never drops below 14px and body text never below 16px, whatever the vision asks for.
          </p>
        </div>
      </div>
      <div class="step">
        <div class="step-num">2</div>
        <div class="step-body">
          <p class="step-title">The values (<code>vde-themes/</code>)</p>
          <p>
            One typed file per vision. Each supplies its own light and dark palette in OKLCH; neither mode is derived from the other.
            <code>pnpm validate</code> checks seven contrast pairs for WCAG AA in both modes of every vision, and CI fails if any pair misses.
          </p>
        </div>
      </div>
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">${VISION_COUNT} visions — the identity layer</h2>
      <p style="color:var(--muted);font-size:13px;line-height:1.55;margin:0 0 8px">
        VDE themes define <em>what the UI feels like</em> — typography personality, surface physics, motion curves, ornamental elements.
        Applied via <code>&lt;VisionProvider defaultVisionId="museum"&gt;</code>; every child component reads from the active vision via <code>useVision()</code>.
        Swapping the theme swaps the entire design language at runtime — no recompile.
      </p>
      <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px">
        ${getVisionThemeIds()
          .map(
            (id) =>
              `<article class="card" style="padding:8px 10px"><p style="margin:0;font-family:var(--vde-font-mono);font-size:var(--vde-font-size-caption);color:var(--brand)">${id}</p></article>`,
          )
          .join("")}
      </div>
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">MCP tooling — ${MCP_TOOL_COUNT} tools, ${MCP_RESOURCE_COUNT} resources</h2>
      <p style="color:var(--muted);font-size:13px;line-height:1.55;margin:0 0 14px">
        AI agents (Claude, Cursor, Windsurf) call these tools directly. No copy-paste, no context switching.
        Connect at <code>https://designsystem.nikolayvalev.com/mcp</code> (streamable HTTP).
      </p>

      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px">
        <article class="card">
          <h3>Discovery</h3>
          <p style="margin-bottom:8px;font-size:12px">Find what's available. Optional <code>query</code> filter on all.</p>
          <p style="margin:2px 0;font-size:12px"><code>list_components(query?)</code></p>
          <p style="margin:2px 0;font-size:12px"><code>list_sections(query?)</code></p>
          <p style="margin:2px 0;font-size:12px"><code>list_pages(query?)</code></p>
          <p style="margin:2px 0;font-size:12px"><code>list_artifacts(kind, query?)</code></p>
        </article>
        <article class="card">
          <h3>Install bundles</h3>
          <p style="margin-bottom:8px;font-size:12px">Source files + all transitive deps — shadcn-style. Agent writes to <code>src/design-system/</code> and commits.</p>
          <p style="margin:2px 0;font-size:12px"><code>get_component_bundle(names[])</code></p>
          <p style="margin:2px 0;font-size:12px"><code>get_section_bundle(names[])</code></p>
          <p style="margin:2px 0;font-size:12px"><code>get_page_bundle(names[])</code></p>
          <p style="margin:2px 0;font-size:12px"><code>get_artifact_bundle(kind, names[])</code></p>
        </article>
        <article class="card">
          <h3>Read source</h3>
          <p style="margin-bottom:8px;font-size:12px">One file at a time — inspect before installing.</p>
          <p style="margin:2px 0;font-size:12px"><code>get_component_source(name)</code></p>
          <p style="margin:2px 0;font-size:12px"><code>get_section_source(name)</code></p>
          <p style="margin:2px 0;font-size:12px"><code>get_page_source(name)</code></p>
          <p style="margin:2px 0;font-size:12px"><code>get_artifact_source(kind, name)</code></p>
        </article>
        <article class="card">
          <h3>Themes</h3>
          <p style="margin-bottom:8px;font-size:12px">Browse and inspect VDE themes by id.</p>
          <p style="margin:2px 0;font-size:12px"><code>list_themes()</code></p>
          <p style="margin:2px 0;font-size:12px"><code>get_theme(id)</code></p>
        </article>
        <article class="card">
          <h3>Guide</h3>
          <p style="margin-bottom:8px;font-size:12px">Contribution patterns and conventions for extending the system.</p>
          <p style="margin:2px 0;font-size:12px"><code>get_contribution_guide()</code></p>
        </article>
      </div>

      <h3 style="margin-top:14px">MCP Resources (auto-read by supporting clients)</h3>
      <div class="endpoints" style="margin-top:6px">
        <span class="endpoint">design-system://components</span>
        <span class="endpoint">design-system://sections</span>
        <span class="endpoint">design-system://pages</span>
        <span class="endpoint">design-system://themes</span>
        <span class="endpoint">design-system://contribution-guide</span>
      </div>

      <h3>Client configuration</h3>
      <p style="color:var(--muted);font-size:13px;margin:4px 0 8px">Add to your Claude Desktop, Cursor, or Windsurf MCP config:</p>
      <pre><code>{
  "mcpServers": {
    "design-system": {
      "url": "https://designsystem.nikolayvalev.com/mcp"
    }
  }
}</code></pre>

      <h3>Local / stdio mode</h3>
      <p style="color:var(--muted);font-size:13px;margin:4px 0 8px">The MCP server isn't published to npm. Run it from a clone of the repo:</p>
      <pre><code>pnpm --filter @nikolayvalev/design-system-mcp build
DESIGN_SYSTEM_SRC_DIR=/path/to/packages/design-system/src \\
  node packages/mcp-server/dist/index.js --transport stdio</code></pre>
    </section>
  `;

  sendHtml(
    res,
    renderSitePage({
      title: "Architecture — Design System",
      description:
        "Design decisions: OKLCH colour, the theme contract and its accessibility floor, the visions, and the MCP tool reference.",
      pathname: "/docs",
      body,
    }),
  );
}
