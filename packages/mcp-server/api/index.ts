import type { IncomingMessage, ServerResponse } from 'node:http';
import { SERVER_NAME, SERVER_VERSION } from '../src/mcpServer.js';
import { renderSitePage, sendHtml, sendJson, wantsHtml } from './_lib/site.js';
import { PITCH, VISION_COUNT } from './_lib/facts.js';
import { SHOWCASE_STYLES, renderShowcase } from './_lib/showcase.js';

const metadata = {
  service: SERVER_NAME,
  version: SERVER_VERSION,
  description: PITCH,
  endpoints: {
    mcp: '/mcp',
    healthz: '/healthz',
    storybook: '/storybook',
    playground: '/playground',
    engineers: '/engineers',
    recruiters: '/recruiters',
    catalog: '/catalog',
    docs: '/docs',
  },
};

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (!wantsHtml(req)) {
    sendJson(res, metadata);
    return;
  }

  const body = `
    <style>${SHOWCASE_STYLES}</style>
    <section class="panel">
      <span class="pill">React design system</span>
      <h1 class="hero-title">Many brands, one codebase.</h1>
      <p class="hero-subtitle">
        ${PITCH} Every vision ships its own light and dark palette, and every one is held
        to WCAG AA contrast, a 14px interactive minimum, visible focus and reduced motion,
        checked in CI rather than by eye.
      </p>
      ${renderShowcase()}
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">Where do you want to go?</h2>
      <div class="grid">
        <article class="card">
          <h3><a href="/engineers">Get started</a></h3>
          <p>Install the package, import one vision, wrap the app in the provider, and wire your AI client to MCP.</p>
        </article>
        <article class="card">
          <h3><a href="/docs">Architecture</a></h3>
          <p>Why OKLCH. How the theme contract and the CSS emitter enforce the floor. The MCP tool reference.</p>
        </article>
        <article class="card">
          <h3><a href="/storybook">Storybook ↗</a></h3>
          <p>Every component, section and page template. Switch between all ${VISION_COUNT} visions and both modes from the toolbar.</p>
        </article>
        <article class="card">
          <h3><a href="/playground">Playground ↗</a></h3>
          <p>Pick any of the ${VISION_COUNT} visions, flip light and dark, check its contrast and copy its CSS variables.</p>
        </article>
        <article class="card">
          <h3><a href="/floor">Floor report</a></h3>
          <p>The contrast of every text pair in all ${VISION_COUNT} visions, in light and dark, from the same check that gates the build.</p>
        </article>
        <article class="card">
          <h3><a href="/catalog">Component Catalog</a></h3>
          <p>Full inventory of components, sections, and page templates served by the MCP backend.</p>
        </article>
      </div>
    </section>

    <section class="panel" style="margin-top:10px">
      <h2 style="margin-top:0">Machine endpoints</h2>
      <div class="endpoints">
        <span class="endpoint">MCP &nbsp;&nbsp;&nbsp;https://designsystem.nikolayvalev.com/mcp</span>
        <span class="endpoint">Health  https://designsystem.nikolayvalev.com/healthz</span>
        <span class="endpoint">JSON &nbsp;&nbsp;https://designsystem.nikolayvalev.com/?format=json</span>
      </div>
    </section>
  `;

  sendHtml(
    res,
    renderSitePage({
      title: 'Many brands, one codebase — React design system by Nikolay Valev',
      description: PITCH,
      pathname: '/',
      body,
    }),
  );
}
