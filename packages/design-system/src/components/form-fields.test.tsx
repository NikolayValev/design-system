// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field } from "./Field";
import { Input } from "./Input";
import { Radio, RadioGroup } from "./RadioGroup";
import { Switch } from "./Switch";
import { Label } from "./Label";

afterEach(cleanup);

describe("Field", () => {
  it("names the control by its label and describes it with the hint", () => {
    render(
      <Field label="Email" hint="Only for receipts.">
        <Input type="email" />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy)?.textContent).toBe("Only for receipts.");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
  });

  it("adds the error to the description and marks the control invalid", () => {
    render(
      <Field label="Email" hint="Only for receipts." error="Enter an email address.">
        <Input type="email" />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    const ids = (input.getAttribute("aria-describedby") ?? "").split(" ");
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
      "Only for receipts.",
      "Enter an email address.",
    ]);
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("keeps the control's own id and aria-describedby", () => {
    render(
      <>
        <p id="extra">Extra note</p>
        <Field label="Name" hint="As on your card.">
          <Input id="custom" aria-describedby="extra" />
        </Field>
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.id).toBe("custom");
    expect(input.getAttribute("aria-describedby")).toBe("extra custom-hint");
  });

  it("marks the control required", () => {
    render(
      <Field label="City" required>
        <Input />
      </Field>,
    );
    expect((screen.getByRole("textbox") as HTMLInputElement).required).toBe(true);
  });
});

describe("RadioGroup", () => {
  it("is a named group with one checked option", () => {
    render(
      <RadioGroup legend="Plan" defaultValue="free">
        <Radio value="free" label="Free" />
        <Radio value="pro" label="Pro" description="$8 a month" />
      </RadioGroup>,
    );
    expect(screen.getByRole("group", { name: "Plan" })).toBeTruthy();
    expect((screen.getByRole("radio", { name: "Free" }) as HTMLInputElement).checked).toBe(true);
    const pro = screen.getByRole("radio", { name: "Pro" });
    expect(document.getElementById(pro.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "$8 a month",
    );
  });

  it("selects on click and reports the new value", async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup legend="Plan" defaultValue="free" onValueChange={onValueChange}>
        <Radio value="free" label="Free" />
        <Radio value="pro" label="Pro" />
      </RadioGroup>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Pro" }));
    expect(onValueChange).toHaveBeenCalledWith("pro");
    expect((screen.getByRole("radio", { name: "Pro" }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole("radio", { name: "Free" }) as HTMLInputElement).checked).toBe(false);
  });

  it("follows the value prop when controlled", async () => {
    function Controlled(): JSX.Element {
      const [value, setValue] = React.useState("free");
      return (
        <>
          <RadioGroup legend="Plan" value={value} onValueChange={setValue}>
            <Radio value="free" label="Free" />
            <Radio value="pro" label="Pro" />
          </RadioGroup>
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("radio", { name: "Pro" }));
    expect(screen.getByRole("status").textContent).toBe("pro");
  });

  it("puts every radio under one generated name", () => {
    render(
      <RadioGroup legend="Size">
        <Radio value="s" label="Small" />
        <Radio value="l" label="Large" />
      </RadioGroup>,
    );
    const names = screen.getAllByRole("radio").map((radio) => radio.getAttribute("name"));
    expect(new Set(names).size).toBe(1);
    expect(names[0]).toBeTruthy();
  });

  it("describes the group with its error", () => {
    render(
      <RadioGroup legend="Plan" error="Pick a plan.">
        <Radio value="free" label="Free" />
      </RadioGroup>,
    );
    const group = screen.getByRole("group", { name: "Plan" });
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(group.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "Pick a plan.",
    );
  });

  it("refuses a Radio outside a group", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Radio value="x" label="Lost" />)).toThrow(/inside a RadioGroup/);
    spy.mockRestore();
  });
});

describe("Switch", () => {
  it("is a named switch that toggles on click and on Space", async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    render(
      <>
        <Label htmlFor="digest">Weekly digest</Label>
        <Switch id="digest" onCheckedChange={onCheckedChange} />
      </>,
    );
    const toggle = screen.getByRole("switch", { name: "Weekly digest" });
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    await user.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    await user.keyboard(" ");
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("stays put when controlled until the parent changes it", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Sync" checked={false} onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
  });

  it("does not toggle while disabled", async () => {
    render(<Switch aria-label="Sync" disabled />);
    await userEvent.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
  });
});
