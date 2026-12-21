/*
 * Asserts the floors that PRODUCT.md promises hold in every vision.
 *
 * The point of a system that permits any aesthetic is that it still owes every
 * consumer a legible baseline. These checks are what stop a theme from trading
 * readability for character: they run over the theme source, so a regression is
 * caught where it is authored rather than after it ships.
 */
import {
  visionThemes,
  measureVisionContrast,
  AA_NORMAL_TEXT,
} from "../dist/index.js";

/* Contrast maths lives in src/vde-core/contrast.ts, shared with the portal's
 * floor report, so the number that fails the build is the number people see. */

const MIN_BODY_LINE_HEIGHT = 1.5;

const failures = [];
const skipped = [];

for (const vision of visionThemes) {
  const { id, artisticPillars: pillars } = vision;

  for (const m of measureVisionContrast(vision)) {
    if (m.ratio === null) {
      // y2k_chrome carries a gradient in its `surface` slot; nothing to measure.
      skipped.push(
        `${id} ${m.mode}: ${m.foreground}/${m.background} (non-flat colour)`,
      );
      continue;
    }
    if (!m.passes) {
      failures.push(
        `${id} ${m.mode}: ${m.foreground} on ${m.background} is ${m.ratio.toFixed(2)}:1 (needs ${AA_NORMAL_TEXT}:1)`,
      );
    }
  }

  const { lineHeight, letterSpacing } = pillars.typographyArchitecture;
  if (Number(lineHeight.normal) < MIN_BODY_LINE_HEIGHT) {
    failures.push(
      `${id}: body line-height is ${lineHeight.normal} (needs >= ${MIN_BODY_LINE_HEIGHT})`,
    );
  }
  if (Number(lineHeight.relaxed) < Number(lineHeight.normal)) {
    failures.push(
      `${id}: relaxed line-height (${lineHeight.relaxed}) is tighter than normal (${lineHeight.normal})`,
    );
  }
  if (Number.parseFloat(letterSpacing.normal) < -0.006) {
    failures.push(
      `${id}: body letter-spacing is ${letterSpacing.normal} — crushed tracking on body text`,
    );
  }

  const { radius, borderWeight } = pillars.boundaryLogic;
  for (const step of ["surface", "control", "pill"]) {
    if (typeof radius?.[step] !== "string") {
      failures.push(`${id}: boundaryLogic.radius.${step} is missing`);
    }
  }
  if (/^\d{4,}px$/.test(radius?.surface ?? "")) {
    failures.push(
      `${id}: surface radius is a pill (${radius.surface}) — cards need corners content can sit inside`,
    );
  }

  // A hairline and a wide drop shadow both drawing the same edge is redundant.
  // Only outer layers count: an `inset` shadow is a surface treatment (clay_soft's
  // neumorphic light and shade), not a second definition of the element's edge.
  const ambient = pillars.shadowLightEngine.ambientOcclusion;
  const outerLayers = ambient
    .split(/,(?![^()]*\))/)
    .map((layer) => layer.trim())
    .filter((layer) => !layer.startsWith("inset"));
  const blur = Math.max(
    0,
    ...outerLayers.flatMap((layer) =>
      [...layer.matchAll(/(-?\d+(?:\.\d+)?)px/g)].map((m) =>
        Math.abs(Number(m[1])),
      ),
    ),
  );
  const hasBorder = Number.parseFloat(borderWeight) > 0;
  if (hasBorder && blur > 12) {
    failures.push(
      `${id}: ${borderWeight} border plus a ${blur}px-blur ambient shadow — pick one device to define the edge`,
    );
  }

  for (const [name, curve] of Object.entries(pillars.motionSignature.easing)) {
    const m =
      /cubic-bezier\(\s*[\d.-]+\s*,\s*([\d.-]+)\s*,\s*[\d.-]+\s*,\s*([\d.-]+)\s*\)/.exec(
        curve,
      );
    if (name === "standard" && m && (Number(m[1]) > 1 || Number(m[2]) > 1)) {
      failures.push(
        `${id}: standard easing overshoots (${curve}) — it drives every control transition`,
      );
    }
  }
}

if (skipped.length > 0) {
  console.log(`Skipped ${skipped.length} non-flat colour pair(s):`);
  for (const s of skipped) console.log(`  - ${s}`);
}

if (failures.length > 0) {
  console.error(`\nDesign floor violations (${failures.length}):`);
  for (const f of failures) console.error(`  x ${f}`);
  process.exit(1);
}

console.log(
  `Design floors OK across ${visionThemes.length} visions (contrast, line-height, tracking, radius, edge, motion).`,
);
