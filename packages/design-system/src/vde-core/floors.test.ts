import { describe, expect, it } from "vitest";
import { visionThemes } from "../vde-themes";
import { checkVisionFloors } from "./floors";
import { harborTheme } from "../../templates/vision.template";

describe("checkVisionFloors", () => {
  it("passes every built-in vision", () => {
    for (const vision of visionThemes) {
      expect(checkVisionFloors(vision).violations, vision.id).toEqual([]);
    }
  });

  it("passes the make-your-own-vision template, so the starting point is valid", () => {
    expect(checkVisionFloors(harborTheme)).toEqual({
      violations: [],
      skipped: [],
    });
  });

  it("says which pair failed and by how much", () => {
    const washedOut = {
      ...harborTheme,
      colors: {
        ...harborTheme.colors,
        light: { ...harborTheme.colors.light, accent: "oklch(0.7 0.11 250)" },
      },
    };
    const { violations } = checkVisionFloors(washedOut);
    expect(violations).toHaveLength(1);
    expect(violations[0].rule).toBe("contrast");
    expect(violations[0].message).toMatch(
      /^light: accentForeground on accent is \d\.\d\d:1 \(needs 4\.5:1\)$/,
    );
  });

  it("catches line-height, tracking, radius, edge and motion problems", () => {
    const pillars = harborTheme.artisticPillars;
    const broken = {
      ...harborTheme,
      artisticPillars: {
        ...pillars,
        typographyArchitecture: {
          ...pillars.typographyArchitecture,
          lineHeight: { tight: "1.1", normal: "1.3", relaxed: "1.2" },
          letterSpacing: {
            ...pillars.typographyArchitecture.letterSpacing,
            normal: "-0.02em",
          },
        },
        boundaryLogic: {
          ...pillars.boundaryLogic,
          radius: { ...pillars.boundaryLogic.radius, surface: "9999px" },
        },
        shadowLightEngine: {
          ...pillars.shadowLightEngine,
          // eslint-disable-next-line design-system/no-raw-design-values -- a theme value under test, not a style
          ambientOcclusion: "0 12px 32px rgba(0, 0, 0, 0.3)",
        },
        motionSignature: {
          ...pillars.motionSignature,
          easing: {
            ...pillars.motionSignature.easing,
            standard: "cubic-bezier(0.2, 1.4, 0.3, 1)",
          },
        },
      },
    };
    const rules = checkVisionFloors(broken).violations.map((v) => v.rule);
    expect(new Set(rules)).toEqual(
      new Set(["line-height", "tracking", "radius", "edge", "motion"]),
    );
  });

  it("skips pairs that hold a gradient instead of failing them", () => {
    const y2k = visionThemes.find((v) => v.id === "y2k_chrome")!;
    expect(checkVisionFloors(y2k).skipped.length).toBeGreaterThan(0);
  });
});
