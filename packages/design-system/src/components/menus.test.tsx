// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";
import { Label } from "./Label";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./DropdownMenu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./Select";

// jsdom lacks the pointer-capture and scrolling calls that Radix's
// listbox uses; stub them so the components can run.
beforeAll(() => {
  const proto = window.HTMLElement.prototype as unknown as Record<
    string,
    unknown
  >;
  proto.hasPointerCapture ??= () => false;
  proto.releasePointerCapture ??= () => {};
  proto.scrollIntoView ??= () => {};
});

afterEach(cleanup);

function BookActions({
  onRename = () => {},
  onDelete = () => {},
}: {
  onRename?: () => void;
  onDelete?: () => void;
}) {
  const [showFinished, setShowFinished] = React.useState(true);
  const [sort, setSort] = React.useState("recent");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">List actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={onRename}>Rename</DropdownMenuItem>
        <DropdownMenuItem disabled>Duplicate</DropdownMenuItem>
        <DropdownMenuItem destructive onSelect={onDelete}>
          Delete
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={showFinished}
          onCheckedChange={setShowFinished}
        >
          Show finished books
        </DropdownMenuCheckboxItem>
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="recent">
            Recently added
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="title">Title</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe("DropdownMenu", () => {
  it("opens from the button as a menu, with focus on the first item", async () => {
    const user = userEvent.setup();
    render(<BookActions />);
    const trigger = screen.getByRole("button", { name: "List actions" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    trigger.focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(menu.getAttribute("aria-labelledby")).toBe(trigger.id);
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("menuitem", { name: "Rename" }),
      ),
    );
  });

  it("moves with the arrows, skips disabled items, and runs the chosen item", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<BookActions onDelete={onDelete} />);
    screen.getByRole("button", { name: "List actions" }).focus();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(
      screen.getByRole("menuitem", { name: "Delete" }),
    );
    expect(
      screen
        .getByRole("menuitem", { name: "Duplicate" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    await user.keyboard("{Enter}");
    expect(onDelete).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("toggles checkbox items and picks radio items with the right roles", async () => {
    const user = userEvent.setup();
    render(<BookActions />);
    await user.click(screen.getByRole("button", { name: "List actions" }));
    const finished = await screen.findByRole("menuitemcheckbox", {
      name: "Show finished books",
    });
    expect(finished.getAttribute("aria-checked")).toBe("true");
    await user.click(finished);
    await user.click(screen.getByRole("button", { name: "List actions" }));
    expect(
      (
        await screen.findByRole("menuitemcheckbox", {
          name: "Show finished books",
        })
      ).getAttribute("aria-checked"),
    ).toBe("false");
    await user.click(screen.getByRole("menuitemradio", { name: "Title" }));
    await user.click(screen.getByRole("button", { name: "List actions" }));
    expect(
      (
        await screen.findByRole("menuitemradio", { name: "Title" })
      ).getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("closes on Escape and returns focus to the button", async () => {
    const user = userEvent.setup();
    render(<BookActions />);
    const trigger = screen.getByRole("button", { name: "List actions" });
    trigger.focus();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });
});

function SortSelect({
  onValueChange,
}: {
  onValueChange?: (value: string) => void;
}) {
  return (
    <form data-testid="form">
      <Label htmlFor="sort">Sort by</Label>
      <Select name="sort" onValueChange={onValueChange}>
        <SelectTrigger id="sort">
          <SelectValue placeholder="Choose an order" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="recent">Recently added</SelectItem>
          <SelectItem value="title">Title</SelectItem>
          <SelectItem value="author" disabled>
            Author
          </SelectItem>
        </SelectContent>
      </Select>
    </form>
  );
}

describe("Select", () => {
  it("is a combobox named by its label, showing the placeholder", () => {
    render(<SortSelect />);
    const combobox = screen.getByRole("combobox", { name: "Sort by" });
    expect(combobox.getAttribute("aria-expanded")).toBe("false");
    expect(combobox.textContent).toContain("Choose an order");
  });

  it("opens a listbox and picks an option, which shows in the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<SortSelect onValueChange={onValueChange} />);
    await user.click(screen.getByRole("combobox", { name: "Sort by" }));
    const listbox = await screen.findByRole("listbox");
    expect(listbox).toBeTruthy();
    expect(
      screen
        .getByRole("option", { name: "Author" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    await user.click(screen.getByRole("option", { name: "Title" }));
    expect(onValueChange).toHaveBeenCalledWith("title");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(
      screen.getByRole("combobox", { name: "Sort by" }).textContent,
    ).toContain("Title");
  });

  it("submits its value with the form", async () => {
    const user = userEvent.setup();
    render(<SortSelect />);
    await user.click(screen.getByRole("combobox", { name: "Sort by" }));
    await user.click(
      await screen.findByRole("option", { name: "Recently added" }),
    );
    const form = screen.getByTestId("form") as HTMLFormElement;
    await waitFor(() => expect(new FormData(form).get("sort")).toBe("recent"));
  });

  it("closes on Escape without changing the value, and focus returns", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<SortSelect onValueChange={onValueChange} />);
    const combobox = screen.getByRole("combobox", { name: "Sort by" });
    await user.click(combobox);
    await screen.findByRole("listbox");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(onValueChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(combobox);
  });
});
