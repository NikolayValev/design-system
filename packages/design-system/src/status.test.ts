import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as pkg from "./index";
import { componentStatus, getComponentStatus } from "./status";

const srcDir = dirname(fileURLToPath(import.meta.url));

/** Every component file in the package, by its main export's name. */
function componentFiles(): string[] {
  return ["components", "charts", "sections", "pages"].flatMap((dir) =>
    readdirSync(join(srcDir, dir))
      .filter(
        (f) =>
          /^[A-Z][A-Za-z]+\.tsx$/.test(f) && !/\.(test|stories)\.tsx$/.test(f),
      )
      .map((f) => f.replace(/\.tsx$/, "")),
  );
}

describe("componentStatus", () => {
  it("has an entry for every component file, and none for files that don't exist", () => {
    expect(Object.keys(componentStatus).sort()).toEqual(
      componentFiles().sort(),
    );
  });

  it("names exports that the package actually has", () => {
    for (const name of Object.keys(componentStatus)) {
      expect(pkg, name).toHaveProperty(name);
    }
  });

  it("gives a deprecated component a note saying what to use instead", () => {
    for (const [name, entry] of Object.entries(componentStatus)) {
      if (entry.status === "deprecated") expect(entry.note, name).toBeTruthy();
    }
  });

  it("looks a component up by name", () => {
    expect(getComponentStatus("Dialog")?.status).toBe("ready");
    expect(getComponentStatus("NavigationOrb")?.status).toBe("experimental");
    expect(getComponentStatus("Nope")).toBeUndefined();
  });
});
