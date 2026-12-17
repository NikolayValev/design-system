import type { IncomingMessage, ServerResponse } from 'node:http';
import { renderSitePage, sendHtml, sendJson, wantsHtml } from './_lib/site.js';
import { MCP_TOOL_COUNT, PITCH, VISION_COUNT } from './_lib/facts.js';

const RECRUITER_METADATA = {
  audience: 'recruiters',
  demoLinks: {
    storybook: '/storybook',
    catalog: '/catalog',
    engineers: '/engineers',
  },
  pitch: PITCH,
};

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (!wantsHtml(req)) {
    sendJson(res, RECRUITER_METADATA);
    return;
  }

  const body = `
    <section class="panel">
      <span class="pill">Overview</span>
      <h1 class="hero-title">What this project shows</h1>
      <p class="hero-subtitle">
        ${PITCH} The same component markup renders correctly in every vision, and no
        vision can drop below the accessibility floor, because the floor is enforced
        in the CSS emitter and checked in CI.
      </p>
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">What to review</h2>
      <div class="grid">
        <article class="card">
          <h3><a href="/storybook">Storybook ↗</a></h3>
          <p>Components, sections and page templates. Switch between all ${VISION_COUNT} visions and both modes from the toolbar.</p>
        </article>
        <article class="card">
          <h3><a href="/catalog">Component catalog</a></h3>
          <p>The live inventory from the MCP source layer, the same data an AI agent sees when it browses the system.</p>
        </article>
        <article class="card">
          <h3><a href="/engineers">Get started</a></h3>
          <p>Install the package, import one vision, wire MCP, and install components as source.</p>
        </article>
        <article class="card">
          <h3><a href="/docs">Architecture</a></h3>
          <p>Why OKLCH, how the theme contract and emitter enforce the floor, and the MCP tool reference.</p>
        </article>
      </div>
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">Highlights</h2>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">
        <article class="card">
          <h3>${VISION_COUNT} visions, each in light and dark</h3>
          <p>Each vision is a typed theme file: an OKLCH palette per mode plus type, shape, depth and motion settings. Neither mode is derived from the other. Switch at runtime with <code>useVision().setVision(id)</code>.</p>
        </article>
        <article class="card">
          <h3>A floor no vision can break</h3>
          <p>Seven foreground/background pairs are checked for WCAG AA in both modes of every vision on every build. Interactive text is clamped to 14px in the emitter, and axe runs against every story in CI.</p>
        </article>
        <article class="card">
          <h3>Components that never branch on the theme</h3>
          <p>Components read <code>--vde-*</code> CSS variables only. A lint rule fails the build on raw hex values and arbitrary font sizes.</p>
        </article>
        <article class="card">
          <h3>Installable by AI agents</h3>
          <p>A hosted MCP server with ${MCP_TOOL_COUNT} tools lets Claude, Cursor or Windsurf browse components and install them as source, with dependencies resolved.</p>
        </article>
      </div>
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">Technical summary</h2>
      <div class="endpoints">
        <span class="endpoint">Stack &nbsp;&nbsp;&nbsp;&nbsp;React · TypeScript · Tailwind CSS v4 · Turborepo + pnpm</span>
        <span class="endpoint">Tokens &nbsp;&nbsp;&nbsp;OKLCH · semantic --vde-* variables · shadcn-compatible aliases</span>
        <span class="endpoint">Themes &nbsp;&nbsp;&nbsp;${VISION_COUNT} visions · light and dark · runtime switch via VisionProvider</span>
        <span class="endpoint">Quality &nbsp;&nbsp;Contrast checks · axe in Storybook · Playwright visual regression</span>
        <span class="endpoint">Delivery &nbsp;npm package · hosted MCP server, ${MCP_TOOL_COUNT} tools</span>
        <span class="endpoint">CI/CD &nbsp;&nbsp;&nbsp;&nbsp;GitHub Actions · Vercel · Changesets · npm trusted publishing</span>
      </div>
    </section>
  `;

  sendHtml(
    res,
    renderSitePage({
      title: 'Overview — Design System',
      description: PITCH,
      pathname: '/recruiters',
      body,
    }),
  );
}
