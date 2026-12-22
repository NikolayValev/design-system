import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { visionThemes } from "../vde-themes";
import { visionToCSSVariables } from "../vde-core";

const here = path.dirname(fileURLToPath(import.meta.url));

/**
 * CLAUDE.md and DESIGN.md: components read `--vde-*` and never branch on the
 * active vision. GalleryStage, NavigationOrb and AtmosphereProvider used to
 * check the vision's id; this keeps any component from doing it again.
 */
describe("components never branch on the vision", () => {
  it("no component reads the active vision's id", async () => {
    const files = (await readdir(here)).filter(
      (name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name),
    );
    const offenders: string[] = [];
    for (const name of files) {
      const source = await readFile(path.join(here, name), "utf8");
      if (
        /activeVision\.id|visionId\s*===|resolvePhysics|resolveMaterial|resolveMode/.test(
          source,
        )
      ) {
        offenders.push(name);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe("the tokens that replaced those branches", () => {
  const byId = Object.fromEntries(
    visionThemes.map((vision) => [vision.id, visionToCSSVariables(vision)]),
  );

  it("are emitted for every vision", () => {
    for (const vars of Object.values(byId)) {
      expect(vars["--vde-gallery-adaptive-background"]).toBeTruthy();
      expect(vars["--vde-nav-orb-open-scale"]).toBeTruthy();
      expect(vars["--vde-atmosphere-archive-layer"]).toBeTruthy();
      expect(vars["--vde-atmosphere-nexus-layer"]).toBeTruthy();
    }
  });

  it("keep each vision's old behavior", () => {
    const solidStage = ["museum", "brutalist", "swiss_international"];
    const nexus = ["immersive", "solarpunk", "y2k_chrome", "clay_soft"];

    for (const [id, vars] of Object.entries(byId)) {
      expect(vars["--vde-gallery-adaptive-background"], id).toBe(
        solidStage.includes(id)
          ? "var(--vde-gallery-material-background)"
          : "color-mix(in oklab, var(--vde-color-surface) 78%, transparent)",
      );
      expect(vars["--vde-nav-orb-open-scale"], id).toBe(
        solidStage.includes(id) ? "1" : "1.06",
      );
      expect(vars["--vde-atmosphere-nexus-layer"], id).toBe(
        nexus.includes(id) ? "1" : "0",
      );
      expect(vars["--vde-atmosphere-archive-layer"], id).toBe(
        nexus.includes(id) ? "0" : "1",
      );
    }

    expect(byId.swiss_international["--vde-nav-orb-bounce-duration"]).toBe(
      "0ms",
    );
    expect(byId.brutalist["--vde-nav-orb-bounce-duration"]).toBe("0ms");
    expect(byId.museum["--vde-nav-orb-bounce-easing"]).toBe("linear");
  });
});
