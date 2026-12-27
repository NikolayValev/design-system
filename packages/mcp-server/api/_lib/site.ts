import type { IncomingMessage, ServerResponse } from "node:http";
import {
  getVisionThemeById,
  visionToCSSVariables,
} from "@nikolayvalev/design-system";

/*
 * The portal is the surface people judge this system by, and it used to be
 * styled by a second palette hand-rolled in this file — a near-black navy, a
 * mint brand, an amber secondary and a radial halo behind the whole page. None
 * of it came from the token layer, so the site advertising the design system was
 * the one place not using it.
 *
 * It now renders a real vision. `quiet_workshop` is the same identity the
 * author's own site runs, so the portal and nikolayvalev.com agree, and it
 * exercises both modes rather than hardcoding one.
 */
const PORTAL_VISION = "quiet_workshop";

/** Link previews need absolute URLs, and the domain is fixed (docs/PUBLIC_PORTAL.md). */
const SITE_ORIGIN = "https://designsystem.nikolayvalev.com";

function portalTokens(mode: "light" | "dark"): string {
  const vision = getVisionThemeById(PORTAL_VISION);
  if (!vision) {
    throw new Error(`Portal vision "${PORTAL_VISION}" is not in the catalog`);
  }
  return Object.entries(visionToCSSVariables(vision, mode))
    .map(([name, value]) => `        ${name}: ${value};`)
    .join("\n");
}

const NAV_LINKS = [
  { href: "/engineers", label: "Get started" },
  { href: "/docs", label: "Architecture" },
  { href: "/catalog", label: "Catalog" },
  { href: "/floor", label: "Floor report" },
  { href: "/tokens", label: "Tokens" },
  { href: "/recruiters", label: "Overview" },
];

const TOOL_LINKS = [
  { href: "/playground", label: "Playground" },
  { href: "/storybook", label: "Storybook" },
  { href: "https://github.com/NikolayValev/design-system", label: "GitHub" },
];

/*
 * HTML unless the caller asks for JSON. Link preview bots and crawlers often
 * send a wildcard Accept header, or none; they used to get JSON, so a
 * shared link had no title or image.
 */
export function wantsHtml(req: IncomingMessage): boolean {
  const accept = String(req.headers.accept ?? "").toLowerCase();
  const url = new URL(req.url ?? "/", "http://localhost");
  const format = url.searchParams.get("format");
  if (format === "json") return false;
  if (accept.includes("text/html") || accept.includes("application/xhtml+xml")) {
    return true;
  }
  return !accept.includes("application/json");
}

export function sendJson(
  res: ServerResponse,
  payload: unknown,
  statusCode = 200,
): void {
  res.statusCode = statusCode;
  res.setHeader("vary", "Accept");
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

export function sendHtml(
  res: ServerResponse,
  html: string,
  statusCode = 200,
): void {
  res.statusCode = statusCode;
  res.setHeader("vary", "Accept");
  res.setHeader("content-type", "text/html; charset=utf-8");
  res.end(html);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderNavLinks(pathname: string): string {
  const pages = NAV_LINKS.map((link) => {
    const current = pathname === link.href ? ' aria-current="page"' : "";
    return `<a class="nav-link" href="${link.href}"${current}>${link.label}</a>`;
  }).join("");
  const tools = TOOL_LINKS.map(
    (link) => `<a class="nav-link nav-tool" href="${link.href}">${link.label}</a>`,
  ).join("");
  return `${pages}<span class="nav-divider" aria-hidden="true"></span>${tools}`;
}

/*
 * The header used to be a sidebar that turned into one long row of pills on a
 * phone, which scrolled sideways. On narrow screens the links now sit behind a
 * <details> menu, so nothing on the page is wider than the screen and no
 * script is needed.
 */
function renderHeader(pathname: string): string {
  const links = renderNavLinks(pathname);
  return `
    <header class="site-header">
      <div class="container header-row">
        <a class="brand" href="/" aria-label="Design System home">
          <span class="brand-mark" aria-hidden="true">NV<span>/</span>DS</span>
          <span class="brand-name">Design System</span>
        </a>
        <nav class="nav-inline" aria-label="Site">${links}</nav>
        <details class="nav-menu">
          <summary>Menu</summary>
          <nav class="nav-stack" aria-label="Site">${links}</nav>
        </details>
      </div>
    </header>`;
}

function renderFooter(): string {
  return `
    <footer class="site-footer">
      <div class="container footer-row">
        <p>Built by <a href="https://nikolayvalev.com">Nikolay Valev</a>. MIT licensed.</p>
        <p>
          <a href="https://github.com/NikolayValev/design-system">GitHub</a>
          <a href="https://www.npmjs.com/package/@nikolayvalev/design-system">npm</a>
          <a href="/mcp">MCP endpoint</a>
        </p>
      </div>
    </footer>`;
}

export function renderSitePage({
  title,
  description,
  pathname,
  body,
}: {
  title: string;
  description: string;
  pathname: string;
  body: string;
}): string {
  const pageTitle = escapeHtml(title);
  const pageDescription = escapeHtml(description);
  const pageUrl = escapeHtml(new URL(pathname, SITE_ORIGIN).href);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${pageTitle}</title>
    <meta name="description" content="${pageDescription}" />
    <link rel="canonical" href="${pageUrl}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Design System by Nikolay Valev" />
    <meta property="og:title" content="${pageTitle}" />
    <meta property="og:description" content="${pageDescription}" />
    <meta property="og:url" content="${pageUrl}" />
    <meta property="og:image" content="${SITE_ORIGIN}/showcase/social-card.jpg" />
    <meta property="og:image:width" content="1280" />
    <meta property="og:image:height" content="640" />
    <meta property="og:image:alt" content="One app screen cut into bands, each band in a different vision" />
    <meta name="twitter:card" content="summary_large_image" />
    <style>
      :root {
${portalTokens("light")}
        /* The portal's own names, mapped onto the vision's tokens. They must not
           reuse a name the vision emits (--muted is a surface colour there), or
           the dark-mode block below re-declares it and silently wins. */
        --bg: var(--vde-color-background);
        --panel: var(--vde-color-surface);
        --panel-alt: var(--vde-color-muted);
        --text: var(--vde-color-foreground);
        --text-muted: var(--vde-color-muted-foreground);
        --brand: var(--vde-color-accent);
        --brand-2: var(--vde-color-secondary-foreground);
        --line: var(--vde-color-border);
      }

      @media (prefers-color-scheme: dark) {
        :root {
${portalTokens("dark")}
        }
      }

      *, *::before, *::after { box-sizing: border-box; }

      html { -webkit-text-size-adjust: 100%; }

      body {
        margin: 0;
        font-family: var(--vde-font-body);
        font-size: 16px;
        line-height: 1.6;
        background: var(--bg);
        color: var(--text);
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        /* Nothing on the page may be wider than the screen. Wide content
           (code, tables) scrolls inside its own box instead. */
        overflow-x: clip;
      }

      a { color: var(--brand); text-underline-offset: 3px; }
      a:focus-visible, summary:focus-visible {
        outline: 2px solid var(--vde-color-ring);
        outline-offset: 2px;
        border-radius: 4px;
      }

      .container {
        width: 100%;
        max-width: 1120px;
        margin: 0 auto;
        padding: 0 clamp(16px, 4vw, 32px);
      }

      /* ── Header ── */
      .site-header {
        position: sticky;
        top: 0;
        z-index: 20;
        background: color-mix(in oklab, var(--bg) 88%, transparent);
        backdrop-filter: blur(10px);
        border-bottom: 1px solid var(--line);
      }

      .header-row {
        display: flex;
        align-items: center;
        gap: 24px;
        min-height: 64px;
      }

      .brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        color: var(--text);
        text-decoration: none;
        flex-shrink: 0;
      }

      .brand-mark {
        font-weight: 800;
        letter-spacing: 0.12em;
        font-size: 14px;
      }

      .brand-mark span { color: var(--brand); }
      .brand-name { font-weight: 600; font-size: 15px; color: var(--text-muted); }

      .nav-inline {
        display: flex;
        align-items: center;
        gap: 4px;
        margin-left: auto;
      }

      .nav-link {
        padding: 8px 10px;
        border-radius: 8px;
        font-size: 14px;
        color: var(--text-muted);
        text-decoration: none;
        white-space: nowrap;
      }

      .nav-link:hover { color: var(--text); background: var(--panel-alt); }
      .nav-link[aria-current="page"] { color: var(--text); font-weight: 600; }
      .nav-divider { width: 1px; height: 20px; background: var(--line); margin: 0 6px; }

      .nav-menu { display: none; margin-left: auto; position: relative; }
      .nav-menu summary {
        list-style: none;
        cursor: pointer;
        padding: 8px 14px;
        border: 1px solid var(--line);
        border-radius: 999px;
        font-size: 14px;
        font-weight: 600;
      }
      .nav-menu summary::-webkit-details-marker { display: none; }

      .nav-stack {
        position: absolute;
        right: 0;
        top: calc(100% + 8px);
        width: min(260px, calc(100vw - 32px));
        display: flex;
        flex-direction: column;
        padding: 8px;
        background: var(--panel);
        border: 1px solid var(--line);
        border-radius: 12px;
        box-shadow: 0 16px 40px color-mix(in oklab, var(--text) 12%, transparent);
      }

      .nav-stack .nav-divider { width: auto; height: 1px; margin: 6px 4px; }

      @media (max-width: 900px) {
        .nav-inline { display: none; }
        .nav-menu { display: block; }
      }

      /* ── Main ── */
      .main {
        flex: 1;
        width: 100%;
        min-width: 0;
        padding-top: clamp(32px, 6vw, 64px);
        padding-bottom: 72px;
      }

      .main > * { min-width: 0; }

      /* Sections: separated by space and a hairline rather than each one boxed. */
      .panel {
        padding: 40px 0 0;
        margin: 40px 0 0 !important;
        border-top: 1px solid var(--line);
      }

      .main > .panel:first-child,
      .main > style + .panel {
        padding-top: 0;
        margin-top: 0 !important;
        border-top: 0;
      }

      .pill {
        display: inline-block;
        margin: 0 10px 14px 0;
        font-size: 14px;
        font-weight: 600;
        letter-spacing: 0.04em;
        color: var(--brand);
      }

      .hero-title {
        margin: 0 0 16px;
        font-family: var(--vde-font-display);
        font-size: clamp(34px, 5.5vw, 56px);
        line-height: 1.08;
        letter-spacing: -0.02em;
        max-width: 18ch;
      }

      .hero-subtitle {
        margin: 0;
        color: var(--text-muted);
        max-width: 68ch;
        font-size: clamp(16px, 1.6vw, 18px);
        line-height: 1.6;
      }

      h2 {
        font-family: var(--vde-font-display);
        font-size: clamp(22px, 2.6vw, 28px);
        line-height: 1.2;
        letter-spacing: -0.01em;
        margin: 0 0 16px;
      }

      h3 { font-size: 17px; line-height: 1.35; margin: 20px 0 6px; color: var(--text); }

      p { overflow-wrap: break-word; }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
        gap: 16px;
        margin-top: 8px;
      }

      .grid > * { min-width: 0; }

      .card {
        position: relative;
        border: 1px solid var(--line);
        border-radius: 14px;
        padding: 20px;
        background: var(--panel);
        transition: border-color 0.15s, transform 0.15s;
      }

      .card:has(h3 a):hover { border-color: var(--brand); transform: translateY(-2px); }

      .card h3 { margin: 0 0 8px; }
      .card h3 a { color: var(--text); text-decoration: none; }
      /* The heading link covers the whole card, so the card is one target. */
      .card h3 a::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
      .card p { margin: 0; color: var(--text-muted); line-height: 1.55; font-size: 15px; }
      .card ul, .card ol { margin: 10px 0 0; padding-left: 20px; }

      pre, code {
        font-family: var(--vde-font-mono), ui-monospace, monospace;
      }

      pre {
        max-width: 100%;
        background: var(--panel-alt);
        border: 1px solid var(--line);
        border-radius: 10px;
        padding: 16px 18px;
        overflow-x: auto;
        font-size: 14px;
        line-height: 1.55;
        color: var(--text);
        margin: 12px 0;
      }

      code {
        font-size: 0.9em;
        background: var(--panel-alt);
        color: var(--text);
        padding: 1px 6px;
        border-radius: 5px;
        overflow-wrap: anywhere;
      }

      pre code { background: none; padding: 0; overflow-wrap: normal; }

      .step {
        display: flex;
        gap: 16px;
        padding: 20px 0;
        border-top: 1px solid var(--line);
      }

      .step:first-of-type { border-top: 0; }

      .step-num {
        flex-shrink: 0;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: var(--brand);
        color: var(--vde-color-accent-foreground);
        font-size: 14px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      /* min-width: 0 lets a long code block scroll inside the step instead of
         pushing the whole page sideways. */
      .step-body { flex: 1; min-width: 0; }
      .step-body p { margin: 4px 0 0; color: var(--text-muted); font-size: 15px; line-height: 1.55; }
      .step-title { font-weight: 600; font-size: 17px; color: var(--text) !important; margin: 2px 0 0 !important; }

      .lead-muted { color: var(--text-muted); font-size: 15px; line-height: 1.55; margin: 0 0 16px; }

      .endpoints {
        display: grid;
        gap: 0;
        margin-top: 8px;
        border: 1px solid var(--line);
        border-radius: 12px;
        overflow: hidden;
      }

      .endpoint {
        font-family: var(--vde-font-mono), ui-monospace, monospace;
        font-size: 14px;
        color: var(--text);
        background: var(--panel);
        border-top: 1px solid var(--line);
        padding: 12px 16px;
        overflow-wrap: anywhere;
      }

      .endpoint:first-child { border-top: 0; }

      .table-wrap { max-width: 100%; overflow-x: auto; }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      /* ── Footer ── */
      .site-footer { border-top: 1px solid var(--line); }
      .footer-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 12px;
        padding-top: 24px;
        padding-bottom: 32px;
        font-size: 14px;
        color: var(--text-muted);
      }
      .footer-row p { margin: 0; }
      .footer-row a { margin-left: 16px; }
      .footer-row p:first-child a { margin-left: 0; }

      @media (prefers-reduced-motion: reduce) {
        .card { transition: none; }
        .card:has(h3 a):hover { transform: none; }
      }
    </style>
  </head>
  <body>
    ${renderHeader(pathname)}
    <main class="main container">
      ${body}
    </main>
    ${renderFooter()}
  </body>
</html>`;
}
