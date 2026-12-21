import type { IncomingMessage, ServerResponse } from "node:http";
import {
  AA_NORMAL_TEXT,
  FLOOR_TEXT_PAIRS,
  measureVisionContrast,
  visionThemes,
  type ContrastMeasurement,
  type VisionTheme,
} from "@nikolayvalev/design-system";
import {
  escapeHtml,
  renderSitePage,
  sendHtml,
  sendJson,
  wantsHtml,
} from "./_lib/site.js";

/*
 * The floor report. Every number here comes from `measureVisionContrast`, the
 * same function `pnpm validate` uses to fail the build, so the page can't claim
 * a pass the build didn't check.
 */

const PAIR_LABELS: Record<string, string> = {
  "foreground/background": "Body text on the page",
  "mutedForeground/background": "Secondary text on the page",
  "surfaceForeground/surface": "Text on a card",
  "mutedForeground/surface": "Secondary text on a card",
  "accentForeground/accent": "Label on a primary button",
  "secondaryForeground/secondary": "Label on a secondary button",
  "dangerForeground/danger": "Label on a destructive button",
};

function pairKey(m: ContrastMeasurement): string {
  return `${m.foreground}/${m.background}`;
}

function formatRatio(m: ContrastMeasurement | undefined): string {
  if (!m) return "";
  if (m.ratio === null) {
    return `<span title="This slot holds a gradient, so it can't be measured as one colour.">not measurable</span>`;
  }
  const verdict = m.passes ? "passes" : "fails";
  return `${m.ratio.toFixed(2)}:1 <span class="floor-verdict">${verdict}</span>`;
}

/** A sample painted entirely in the vision's own colours (the Own Palette Rule). */
function swatch(vision: VisionTheme, m: ContrastMeasurement): string {
  const colors = vision.colors[m.mode];
  return `<span class="floor-swatch" aria-hidden="true" style="background:${escapeHtml(colors[m.background])};color:${escapeHtml(colors[m.foreground])}">Aa</span>`;
}

function renderVision(vision: VisionTheme): string {
  const measurements = measureVisionContrast(vision);
  const rows = Object.keys(PAIR_LABELS)
    .map((key) => {
      const light = measurements.find(
        (m) => m.mode === "light" && pairKey(m) === key,
      );
      const dark = measurements.find(
        (m) => m.mode === "dark" && pairKey(m) === key,
      );
      return `
        <tr>
          <th scope="row">${escapeHtml(PAIR_LABELS[key])}</th>
          <td>${light ? swatch(vision, light) : ""} ${formatRatio(light)}</td>
          <td>${dark ? swatch(vision, dark) : ""} ${formatRatio(dark)}</td>
        </tr>`;
    })
    .join("");

  return `
    <section class="panel" style="margin-top:10px" aria-labelledby="floor-${escapeHtml(vision.id)}">
      <h2 id="floor-${escapeHtml(vision.id)}" style="margin-top:0">${escapeHtml(vision.name)} <code>${escapeHtml(vision.id)}</code></h2>
      <div class="table-wrap">
      <table class="floor-table">
        <thead>
          <tr><th scope="col">Pair</th><th scope="col">Light</th><th scope="col">Dark</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      </div>
    </section>`;
}

function summarize() {
  const all = visionThemes.flatMap((vision) =>
    measureVisionContrast(vision).map((m) => ({ vision: vision.id, ...m })),
  );
  const measured = all.filter((m) => m.ratio !== null);
  const lowest = measured.reduce((min, m) =>
    (m.ratio as number) < (min.ratio as number) ? m : min,
  );
  return {
    visions: visionThemes.length,
    pairs: all.length,
    measured: measured.length,
    passing: measured.filter((m) => m.passes).length,
    notMeasurable: all.length - measured.length,
    lowest: {
      vision: lowest.vision,
      mode: lowest.mode,
      pair: pairKey(lowest),
      ratio: Number((lowest.ratio as number).toFixed(2)),
    },
    threshold: AA_NORMAL_TEXT,
    visionsDetail: visionThemes.map((vision) => ({
      id: vision.id,
      measurements: measureVisionContrast(vision),
    })),
  };
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const summary = summarize();

  if (!wantsHtml(req)) {
    sendJson(res, summary);
    return;
  }

  const body = `
    <style>
      .floor-table { width: 100%; min-width: 420px; border-collapse: collapse; font-size: 15px; }
      .floor-table th, .floor-table td { text-align: left; padding: 8px 10px; border-top: 1px solid var(--vde-color-border); vertical-align: middle; }
      .floor-table thead th { border-top: 0; color: var(--text-muted); font-weight: 500; }
      .floor-table tbody th { font-weight: 400; }
      .floor-swatch { display: inline-block; min-width: 2.2em; padding: 2px 6px; margin-right: 6px; border-radius: 4px; border: 1px solid var(--vde-color-border); text-align: center; font-weight: 600; }
      .floor-verdict { color: var(--text-muted); }
    </style>

    <section class="panel">
      <span class="pill">Floor report</span>
      <h1 class="hero-title">Every vision, measured</h1>
      <p class="hero-subtitle">
        Each vision has to keep its text readable in light and dark mode. The build checks
        ${FLOOR_TEXT_PAIRS.length} text and background pairs in every vision, in both modes,
        against WCAG AA (${AA_NORMAL_TEXT}:1) and fails if any pair misses. This page shows the same
        numbers the build checks.
      </p>
    </section>

    <section class="panel" style="margin-top:10px">
      <div class="grid">
        <article class="card">
          <h3>${summary.passing} of ${summary.measured} pairs pass</h3>
          <p>Across ${summary.visions} visions, in both modes.</p>
        </article>
        <article class="card">
          <h3>Lowest: ${summary.lowest.ratio}:1</h3>
          <p>${escapeHtml(summary.lowest.vision)}, ${summary.lowest.mode} mode, ${escapeHtml(PAIR_LABELS[summary.lowest.pair] ?? summary.lowest.pair).toLowerCase()}.</p>
        </article>
        <article class="card">
          <h3>${summary.notMeasurable} not measurable</h3>
          <p>Pairs where a slot holds a gradient rather than one colour. They're listed below, not counted as passing.</p>
        </article>
        <article class="card">
          <h3>The rest of the floor</h3>
          <p>Interactive text is clamped to 14px or more and body line-height to 1.5 or more in the CSS emitter, and axe checks focus and names on every story in CI.</p>
        </article>
      </div>
    </section>

    ${visionThemes.map(renderVision).join("")}
  `;

  sendHtml(
    res,
    renderSitePage({
      title: "Floor report — Design System",
      description: `Contrast for every text pair in all ${summary.visions} visions, in light and dark mode, from the same check that gates the build.`,
      pathname: "/floor",
      body,
    }),
  );
}
