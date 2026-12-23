import type { IncomingMessage, ServerResponse } from "node:http";
import {
  DTCG_FORMAT_VERSION,
  visionThemes,
  visionToDTCG,
  type ThemeMode,
} from "@nikolayvalev/design-system";
import {
  escapeHtml,
  renderSitePage,
  sendHtml,
  sendJson,
  wantsHtml,
} from "./_lib/site.js";

/*
 * Design tokens for every vision, in the DTCG format. The JSON comes from
 * `visionToDTCG`, the same function that writes dist/tokens/ in the npm
 * package, so the download and the package can't disagree.
 *
 *   /tokens                          the page, or an index as JSON
 *   /tokens/<vision>.<mode>.tokens.json   one file
 */

const MODES: ThemeMode[] = ["light", "dark"];
const FILE = /^([a-z0-9_]+)\.(light|dark)\.tokens\.json$/;

function fileName(visionId: string, mode: ThemeMode): string {
  return `${visionId}.${mode}.tokens.json`;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", "http://localhost");
  const requested =
    url.searchParams.get("file") ?? url.pathname.replace(/^\/(?:api\/)?tokens\/?/, "");

  if (requested) {
    const match = FILE.exec(requested);
    const vision = match && visionThemes.find((v) => v.id === match[1]);
    if (!match || !vision) {
      sendJson(res, { error: `No token file named "${requested}".` }, 404);
      return;
    }
    res.setHeader("access-control-allow-origin", "*");
    res.setHeader("content-disposition", `inline; filename="${requested}"`);
    sendJson(res, visionToDTCG(vision, match[2] as ThemeMode));
    return;
  }

  const files = visionThemes.flatMap((vision) =>
    MODES.map((mode) => ({
      vision: vision.id,
      name: vision.name,
      mode,
      url: `/tokens/${fileName(vision.id, mode)}`,
    })),
  );

  if (!wantsHtml(req)) {
    sendJson(res, { format: `DTCG ${DTCG_FORMAT_VERSION}`, files });
    return;
  }

  const rows = visionThemes
    .map(
      (vision) => `
        <tr>
          <th scope="row">${escapeHtml(vision.name)}</th>
          ${MODES.map(
            (mode) =>
              `<td><a href="/tokens/${fileName(vision.id, mode)}">${mode}</a></td>`,
          ).join("")}
        </tr>`,
    )
    .join("");

  const body = `
    <style>
      .tokens-table { width: 100%; min-width: 360px; border-collapse: collapse; font-size: 15px; }
      .tokens-table th, .tokens-table td { text-align: left; padding: 8px 10px; border-top: 1px solid var(--vde-color-border); }
      .tokens-table thead th { border-top: 0; color: var(--text-muted); font-weight: 500; }
      .tokens-table tbody th { font-weight: 400; }
    </style>
    <section class="panel">
      <span class="pill">Design tokens</span>
      <h1 class="hero-title">Every vision as DTCG tokens</h1>
      <p class="hero-subtitle">
        Each vision is exported in the Design Tokens Community Group format (${DTCG_FORMAT_VERSION}),
        one file per mode. Every file uses the same token names, so a tool can switch vision or mode
        by swapping the file. Colours keep their OKLCH values and carry a hex fallback.
      </p>
    </section>
    <section class="panel" style="margin-top:10px">
      <div class="grid">
        <article class="card">
          <h3>What's in a file</h3>
          <p>Colours, font stacks, line heights, letter spacing, type scale, radii, border width, shadows, and motion durations and easing.</p>
        </article>
        <article class="card">
          <h3>Where it opens</h3>
          <p>Tokens Studio, Style Dictionary and Terrazzo read the format directly. Each file is also in the npm package under <code>@nikolayvalev/design-system/tokens/</code>.</p>
        </article>
      </div>
    </section>
    <section class="panel" style="margin-top:10px">
      <h2>Download</h2>
      <div class="table-wrap">
        <table class="tokens-table">
          <thead><tr><th scope="col">Vision</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
  `;

  sendHtml(
    res,
    renderSitePage({
      title: "Design tokens — Design System",
      description: `All ${visionThemes.length} visions as DTCG ${DTCG_FORMAT_VERSION} token files, in light and dark mode.`,
      pathname: "/tokens",
      body,
    }),
  );
}
