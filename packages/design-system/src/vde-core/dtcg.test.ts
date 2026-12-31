import { describe, expect, it } from "vitest";
import { defineConfig, parse } from "@terrazzo/parser";
import { visionThemes } from "../vde-themes";
import { visionToDTCG } from "./dtcg";
import type { DTCGGroup, DTCGToken } from "./dtcg";

/** Every token path in a document, such as `color.accent`. */
function tokenPaths(group: DTCGGroup, prefix = ""): string[] {
  return Object.entries(group).flatMap(([key, value]) => {
    if (key.startsWith("$") || typeof value !== "object" || value === null)
      return [];
    const path = prefix ? `${prefix}.${key}` : key;
    return "$value" in value ? [path] : tokenPaths(value as DTCGGroup, path);
  });
}

function token(group: DTCGGroup, path: string): DTCGToken {
  return path
    .split(".")
    .reduce<unknown>(
      (node, key) => (node as DTCGGroup)[key],
      group,
    ) as DTCGToken;
}

const documents = visionThemes.flatMap((vision) =>
  (["light", "dark"] as const).map((mode) => ({
    vision,
    mode,
    doc: visionToDTCG(vision, mode),
  })),
);

describe("visionToDTCG", () => {
  it("parses as valid DTCG in Terrazzo for every vision and mode", async () => {
    // Terrazzo's default config runs its core/valid-* rules, which throw on any
    // token whose value doesn't match its DTCG type.
    const config = defineConfig({}, { cwd: new URL("file:///") });
    for (const { vision, mode, doc } of documents) {
      const { tokens } = await parse(
        [
          {
            filename: new URL(`file:///${vision.id}.${mode}.tokens.json`),
            src: JSON.stringify(doc),
          },
        ],
        { config },
      );
      expect(Object.keys(tokens).length, `${vision.id} ${mode}`).toBe(
        tokenPaths(doc).length,
      );
    }
  });

  it("uses the same token names in every file, so files can be swapped", () => {
    const reference = tokenPaths(documents[0].doc).sort();
    for (const { vision, mode, doc } of documents) {
      expect(tokenPaths(doc).sort(), `${vision.id} ${mode}`).toEqual(reference);
    }
    expect(reference).toContain("color.accent");
    expect(reference).toContain("shadow.ambient");
    expect(reference).toContain("motion.easing.standard");
  });

  it("keeps each OKLCH colour exactly and adds a hex fallback", () => {
    const zen = visionThemes.find((vision) => vision.id === "zen")!;
    const accent = token(visionToDTCG(zen, "light"), "color.accent");
    expect(accent.$type).toBe("color");
    expect(accent.$value).toMatchObject({
      colorSpace: "oklch",
      components: [0.53, 0.11, 170],
      alpha: 1,
    });
    expect((accent.$value as { hex: string }).hex).toMatch(/^#[0-9a-f]{6}$/);
    // White stays white through the conversion.
    const white = {
      ...zen,
      colors: {
        ...zen.colors,
        light: { ...zen.colors.light, background: "oklch(1 0 0)" },
      },
    };
    expect(
      (
        token(visionToDTCG(white, "light"), "color.background").$value as {
          hex: string;
        }
      ).hex,
      // eslint-disable-next-line design-system/no-raw-design-values -- expected converter output, not a style
    ).toBe("#ffffff");
  });

  it("types a gradient surface as a gradient", () => {
    const y2k = visionThemes.find((vision) => vision.id === "y2k_chrome")!;
    const surface = token(visionToDTCG(y2k, "light"), "color.surface");
    expect(surface.$type).toBe("gradient");
    expect((surface.$value as unknown[]).length).toBe(5);
  });

  it("gives a shadow drawn in a palette colour that mode's colour", () => {
    const theme = visionThemes.find((vision) => vision.id === "workbench")!;
    for (const mode of ["light", "dark"] as const) {
      const doc = visionToDTCG(theme, mode);
      const shadow = token(doc, "shadow.ambient").$value as {
        color: unknown;
        offsetX: { value: number };
      };
      expect(shadow.color).toEqual(token(doc, "color.border").$value);
      expect(shadow.offsetX.value).toBe(5);
    }
  });

  it("reads shadows, easing and durations into their DTCG types", () => {
    const brutalist = visionThemes.find((vision) => vision.id === "brutalist")!;
    const doc = visionToDTCG(brutalist, "light");
    expect(token(doc, "shadow.hard").$type).toBe("shadow");
    expect(token(doc, "motion.duration.fast").$value).toMatchObject({
      unit: "ms",
    });
    expect(token(doc, "motion.easing.standard").$value).toHaveLength(4);
    expect(token(doc, "radius.pill").$value).toMatchObject({
      unit: expect.stringMatching(/^(px|rem)$/),
    });
  });
});
