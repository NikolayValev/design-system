/*
 * The floors every vision must keep (PRODUCT.md, DESIGN.md). `pnpm validate`
 * runs these over the built-in visions and fails the build on any violation;
 * they're exported so a custom vision can be checked the same way, in a test
 * or a script, before it ships.
 */
import { AA_NORMAL_TEXT, measureVisionContrast } from "./contrast";
import type { VisionTheme } from "./types";

export const MIN_BODY_LINE_HEIGHT = 1.5;

export type FloorRule =
  | "contrast"
  | "line-height"
  | "tracking"
  | "radius"
  | "edge"
  | "motion";

export interface FloorViolation {
  rule: FloorRule;
  /** What failed and by how much, in a sentence. */
  message: string;
}

export interface FloorReport {
  violations: FloorViolation[];
  /** Pairs that couldn't be measured because a slot holds a gradient. */
  skipped: string[];
}

/** Every floor check for one vision, in both modes. An empty `violations` list means it passes. */
export function checkVisionFloors(vision: VisionTheme): FloorReport {
  const violations: FloorViolation[] = [];
  const skipped: string[] = [];
  const pillars = vision.artisticPillars;

  for (const m of measureVisionContrast(vision)) {
    if (m.ratio === null) {
      skipped.push(
        `${m.mode}: ${m.foreground}/${m.background} (non-flat colour)`,
      );
      continue;
    }
    if (!m.passes) {
      violations.push({
        rule: "contrast",
        message: `${m.mode}: ${m.foreground} on ${m.background} is ${m.ratio.toFixed(2)}:1 (needs ${AA_NORMAL_TEXT}:1)`,
      });
    }
  }

  const { lineHeight, letterSpacing } = pillars.typographyArchitecture;
  if (Number(lineHeight.normal) < MIN_BODY_LINE_HEIGHT) {
    violations.push({
      rule: "line-height",
      message: `body line-height is ${lineHeight.normal} (needs >= ${MIN_BODY_LINE_HEIGHT})`,
    });
  }
  if (Number(lineHeight.relaxed) < Number(lineHeight.normal)) {
    violations.push({
      rule: "line-height",
      message: `relaxed line-height (${lineHeight.relaxed}) is tighter than normal (${lineHeight.normal})`,
    });
  }
  if (Number.parseFloat(letterSpacing.normal) < -0.006) {
    violations.push({
      rule: "tracking",
      message: `body letter-spacing is ${letterSpacing.normal}, which crushes body text`,
    });
  }

  const { radius, borderWeight } = pillars.boundaryLogic;
  for (const step of ["surface", "control", "pill"] as const) {
    if (typeof radius?.[step] !== "string") {
      violations.push({
        rule: "radius",
        message: `boundaryLogic.radius.${step} is missing`,
      });
    }
  }
  if (/^\d{4,}px$/.test(radius?.surface ?? "")) {
    violations.push({
      rule: "radius",
      message: `surface radius is a pill (${radius.surface}); cards need corners content can sit inside`,
    });
  }

  // A hairline and a wide drop shadow both drawing the same edge is redundant.
  // Only outer layers count: an inset shadow is a surface treatment, not an edge.
  const outerLayers = pillars.shadowLightEngine.ambientOcclusion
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
  if (Number.parseFloat(borderWeight) > 0 && blur > 12) {
    violations.push({
      rule: "edge",
      message: `${borderWeight} border plus a ${blur}px-blur ambient shadow; pick one device to define the edge`,
    });
  }

  for (const [name, curve] of Object.entries(pillars.motionSignature.easing)) {
    const m =
      /cubic-bezier\(\s*[\d.-]+\s*,\s*([\d.-]+)\s*,\s*[\d.-]+\s*,\s*([\d.-]+)\s*\)/.exec(
        curve,
      );
    if (name === "standard" && m && (Number(m[1]) > 1 || Number(m[2]) > 1)) {
      violations.push({
        rule: "motion",
        message: `standard easing overshoots (${curve}); it drives every control transition`,
      });
    }
  }

  return { violations, skipped };
}
