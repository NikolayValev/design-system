import { describe, expect, it } from "vitest";
import {
  AA_NORMAL_TEXT,
  FLOOR_TEXT_PAIRS,
  contrastRatio,
  measureVisionContrast,
  parseFlatColor,
} from "./contrast";
import { visionThemes } from "../vde-themes";

describe("contrastRatio", () => {
  it("gives 21:1 for black on white", () => {
    expect(contrastRatio("oklch(0 0 0)", "oklch(1 0 0)")).toBeCloseTo(21, 1);
  });

  it("gives 1:1 for a colour on itself", () => {
    expect(contrastRatio("oklch(0.6 0.1 200)", "oklch(0.6 0.1 200)")).toBe(1);
  });

  it("reads hsl as well as oklch", () => {
    // eslint-disable-next-line design-system/no-raw-design-values -- parser input, not a style
    expect(contrastRatio("hsl(0 0% 0%)", "hsl(0 0% 100%)")).toBeCloseTo(21, 1);
  });

  it("returns null for a gradient", () => {
    expect(
      contrastRatio("oklch(0 0 0)", "linear-gradient(red, blue)"),
    ).toBeNull();
    expect(parseFlatColor("linear-gradient(red, blue)")).toBeNull();
  });
});

describe("measureVisionContrast", () => {
  it("measures every floor pair in both modes", () => {
    const [vision] = visionThemes;
    expect(measureVisionContrast(vision)).toHaveLength(
      FLOOR_TEXT_PAIRS.length * 2,
    );
  });

  it("finds every measurable pair at or above AA in every vision", () => {
    for (const vision of visionThemes) {
      for (const m of measureVisionContrast(vision)) {
        if (m.ratio === null) continue;
        expect(
          m.ratio,
          `${vision.id} ${m.mode} ${m.foreground}/${m.background}`,
        ).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
      }
    }
  });
});
