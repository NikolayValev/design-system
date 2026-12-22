// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";
import { Input } from "./Input";
import { Checkbox } from "./Checkbox";
import { Textarea } from "./Textarea";
import { Label } from "./Label";

afterEach(cleanup);

describe("Button", () => {
  it("defaults to type=button so it never submits a form by accident", () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Save</Button>
      </form>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.getAttribute("type")).toBe("button");
  });

  it("keeps an explicit submit type", () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("submit");
  });

  it("sets aria-busy and blocks clicks while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Deleting
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Deleting" });
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect((button as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("is reachable with Tab and fires on Enter and Space", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Go</Button>);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button"));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("forwards its ref to the button element", () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });
});

describe("Input", () => {
  it("defaults to a text input and is named by its label", () => {
    render(
      <>
        <Label htmlFor="name">Name</Label>
        <Input id="name" />
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.getAttribute("type")).toBe("text");
  });

  it("passes aria-invalid through for the error style", () => {
    render(<Input aria-label="Email" aria-invalid />);
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
  });

  it("takes typed text and forwards its ref", async () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<Input aria-label="City" ref={ref} />);
    await userEvent.type(screen.getByRole("textbox"), "Varna");
    expect(ref.current?.value).toBe("Varna");
  });
});

describe("Checkbox", () => {
  it("toggles by click on its label and by Space", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Checkbox id="terms" />
        <Label htmlFor="terms">Send me updates</Label>
      </>,
    );
    const box = screen.getByRole("checkbox", { name: "Send me updates" }) as HTMLInputElement;
    await user.click(screen.getByText("Send me updates"));
    expect(box.checked).toBe(true);
    box.focus();
    await user.keyboard(" ");
    expect(box.checked).toBe(false);
  });

  it("does not change while disabled", async () => {
    render(<Checkbox aria-label="Locked" disabled />);
    const box = screen.getByRole("checkbox") as HTMLInputElement;
    await userEvent.click(box);
    expect(box.checked).toBe(false);
  });
});

describe("Textarea", () => {
  it("is a named multi-line textbox that forwards its ref", async () => {
    const ref = React.createRef<HTMLTextAreaElement>();
    render(<Textarea aria-label="Notes" ref={ref} />);
    const area = screen.getByRole("textbox", { name: "Notes" });
    expect(area.tagName).toBe("TEXTAREA");
    await userEvent.type(area, "line one{Enter}line two");
    expect(ref.current?.value).toBe("line one\nline two");
  });
});
