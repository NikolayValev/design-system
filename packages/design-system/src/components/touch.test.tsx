// @vitest-environment jsdom
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "./Button";
import { Input } from "./Input";
import { Textarea } from "./Textarea";

const nodeRequire = createRequire(path.join(process.cwd(), "package.json"));

afterEach(cleanup);

/** The CSS an element's classes compile to inside `@media (pointer: coarse)`. */
async function touchCss(element: Element): Promise<string> {
  const compiler = await compile('@import "tailwindcss";', {
    loadStylesheet: async (_id, base) => {
      const file = nodeRequire.resolve("tailwindcss/index.css");
      return { path: file, base, content: await readFile(file, "utf8") };
    },
  });
  const css = compiler.build([...element.classList]);
  return css
    .split("@media (pointer:coarse)")
    .slice(1)
    .join("\n");
}

describe("touch floors", () => {
  it.each([
    ["Input", <Input key="i" aria-label="field" />],
    ["Textarea", <Textarea key="t" aria-label="field" />],
  ])("%s uses the 16px body step, so iOS does not zoom", async (_name, field) => {
    render(field);
    const css = await touchCss(screen.getByLabelText("field"));
    expect(css).toContain("font-size: var(--vde-font-size-body)");
  });

  it.each(["sm", "md", "lg"] as const)(
    "Button %s has a tap area of at least 44px",
    async (size) => {
      render(<Button size={size}>Save</Button>);
      const css = await touchCss(screen.getByRole("button"));
      expect(css).toContain("height: max(100%, 2.75rem)");
      expect(css).toContain("width: max(100%, 2.75rem)");
    },
  );
});
