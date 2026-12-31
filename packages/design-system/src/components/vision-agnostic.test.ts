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
    const solidStage = [
      "museum",
      "brutalist",
      "swiss_international",
      "workbench",
    ];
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

/*
 * The control, heading and label tokens replaced classes the components had
 * hard-coded. Every vision that existed before them must resolve to exactly
 * those old values, since a visual change to an existing component is breaking.
 */
describe("the control, heading and label tokens", () => {
  const unchanged = {
    "--vde-control-edge": "transparent",
    "--vde-control-shadow": "var(--vde-shadow-ambient)",
    "--vde-control-shadow-hover": "var(--vde-control-shadow)",
    "--vde-control-shadow-press": "var(--vde-control-shadow)",
    "--vde-control-outline-background": "transparent",
    "--vde-control-outline-shadow": "none",
    "--vde-control-outline-shadow-hover": "var(--vde-control-outline-shadow)",
    "--vde-control-hover-translate": "none",
    "--vde-control-press-translate": "0 1px",
    "--vde-control-marker": "var(--vde-color-accent)",
    "--vde-control-marker-size": "0.125rem",
    "--vde-switch-track": "var(--vde-color-border)",
    "--vde-switch-thumb": "var(--vde-color-background)",
    "--vde-switch-thumb-checked": "var(--vde-color-background)",
    "--vde-switch-thumb-shadow": "var(--vde-shadow-ambient)",
    "--vde-link-card-shadow": "var(--vde-shadow-ambient)",
    "--vde-heading-transform": "none",
    "--vde-heading-synthesis": "weight",
    "--vde-label-transform": "none",
  };

  it.each(
    visionThemes
      .filter((vision) => vision.id !== "workbench")
      .map((vision) => [vision.id, vision] as const),
  )("leave %s as it was", (_id, vision) => {
    expect(visionToCSSVariables(vision)).toMatchObject(unchanged);
  });

  it("have the same defaults in global.css, for a page with no vision", async () => {
    const css = await readFile(path.join(here, "../styles/global.css"), "utf8");
    for (const [name, value] of Object.entries(unchanged)) {
      expect(css).toContain(`${name}: ${value};`);
    }
  });
});
