import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ArtifactKind, ArtifactSummary } from '../src/tools/designSystemTools.js';
import { getComponentList, getPageList, getSectionList } from '../src/tools/designSystemTools.js';
import { escapeHtml, renderSitePage, sendHtml, sendJson, wantsHtml } from './_lib/site.js';

type CatalogPayload = {
  generatedAt: string;
  components: ArtifactSummary[];
  sections: ArtifactSummary[];
  pages: ArtifactSummary[];
};

const KIND_LABELS: Record<ArtifactKind, { title: string; blurb: string }> = {
  component: { title: 'Components', blurb: 'The building blocks. Each reads only --vde-* variables.' },
  section: { title: 'Sections', blurb: 'Page sections composed from the components.' },
  page: { title: 'Page templates', blurb: 'Whole pages composed from sections.' },
};

function renderArtifactPanel(kind: ArtifactKind, artifacts: ArtifactSummary[]): string {
  const label = KIND_LABELS[kind];
  const rows = artifacts
    .map(artifact => `<li><code>${escapeHtml(artifact.name)}</code></li>`)
    .join('');

  return `
    <article class="card">
      <h3>${label.title} <span class="catalog-count">${artifacts.length}</span></h3>
      <p>${label.blurb}</p>
      <ul class="catalog-list">${rows}</ul>
    </article>
  `;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const [components, sections, pages] = await Promise.all([getComponentList(), getSectionList(), getPageList()]);
    const payload: CatalogPayload = {
      generatedAt: new Date().toISOString(),
      components,
      sections,
      pages,
    };

    if (!wantsHtml(req)) {
      sendJson(res, payload);
      return;
    }

    const body = `
      <style>
        .catalog-count { margin-left: 6px; font-weight: 500; color: var(--text-muted); }
        .catalog-list { list-style: none; padding: 0 !important; display: flex; flex-wrap: wrap; gap: 6px; }
        .catalog-list code { display: inline-block; padding: 4px 8px; font-size: 14px; }
      </style>
      <section class="panel">
        <span class="pill">Catalog</span>
        <h1 class="hero-title">Everything in the system</h1>
        <p class="hero-subtitle">
          ${components.length} components, ${sections.length} sections and ${pages.length} page templates.
          This list is read live from the same source an AI agent sees through the MCP tools
          <code>list_components</code>, <code>list_sections</code> and <code>list_pages</code>.
        </p>
      </section>

      <section class="panel">
        <div class="grid">
          ${renderArtifactPanel('component', components)}
          ${renderArtifactPanel('section', sections)}
          ${renderArtifactPanel('page', pages)}
        </div>
      </section>
    `;

    sendHtml(
      res,
      renderSitePage({
        title: 'Catalog - Design System Platform',
        description: 'Live component, section, and page inventory.',
        pathname: '/catalog',
        body,
      }),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load catalog';
    sendJson(
      res,
      {
        error: 'catalog_unavailable',
        message,
      },
      500,
    );
  }
}
