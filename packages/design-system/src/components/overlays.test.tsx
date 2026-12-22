// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./Dialog";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "./Popover";

afterEach(cleanup);

function DeleteList({ onDelete = () => {} }: { onDelete?: () => void }) {
  return (
    <>
      <Button>Before</Button>
      <Dialog>
        <DialogTrigger asChild>
          <Button>Delete list</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete "Summer reading"?</DialogTitle>
            <DialogDescription>
              The 14 books stay in your library.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={onDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

describe("Dialog", () => {
  it("opens as a named, described modal dialog with focus inside", async () => {
    const user = userEvent.setup();
    render(<DeleteList />);
    await user.click(screen.getByRole("button", { name: "Delete list" }));
    const dialog = screen.getByRole("dialog", {
      name: 'Delete "Summer reading"?',
    });
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute("aria-describedby")).toBe(
      screen.getByText("The 14 books stay in your library.").id,
    );
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    );
  });

  it("keeps Tab and Shift+Tab inside the dialog", async () => {
    const user = userEvent.setup();
    render(<DeleteList />);
    await user.click(screen.getByRole("button", { name: "Delete list" }));
    const dialog = screen.getByRole("dialog");
    for (let i = 0; i < 6; i += 1) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
    for (let i = 0; i < 6; i += 1) {
      await user.tab({ shift: true });
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DeleteList />);
    const trigger = screen.getByRole("button", { name: "Delete list" });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("closes from Cancel and from the corner button", async () => {
    const user = userEvent.setup();
    render(<DeleteList />);
    await user.click(screen.getByRole("button", { name: "Delete list" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await user.click(screen.getByRole("button", { name: "Delete list" }));
    await user.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("hides the page behind it from assistive technology", async () => {
    const user = userEvent.setup();
    render(<DeleteList />);
    await user.click(screen.getByRole("button", { name: "Delete list" }));
    expect(screen.queryByRole("button", { name: "Before" })).toBeNull();
    expect(
      screen.getByRole("button", { name: "Before", hidden: true }),
    ).toBeTruthy();
  });

  it("can leave out the corner button and rename it", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Dialog defaultOpen>
        <DialogContent closeLabel="Close dialog">
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Close dialog" })).toBeTruthy();
    rerender(
      <Dialog defaultOpen>
        <DialogContent hideCloseButton>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.queryByRole("button", { name: "Close dialog" })).toBeNull();
    await user.keyboard("{Escape}");
  });

  it("follows a controlled open state", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog open={false} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          <Button>Open</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

function Filter() {
  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">Filter</Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Filter books">
          <label>
            Author <input />
          </label>
          <PopoverClose asChild>
            <Button>Apply</Button>
          </PopoverClose>
        </PopoverContent>
      </Popover>
      <Button>Outside</Button>
    </>
  );
}

describe("Popover", () => {
  it("opens a named panel, wired to its trigger, with focus inside", async () => {
    const user = userEvent.setup();
    render(<Filter />);
    const trigger = screen.getByRole("button", { name: "Filter" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const panel = screen.getByRole("dialog", { name: "Filter books" });
    expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
    await waitFor(() =>
      expect(panel.contains(document.activeElement)).toBe(true),
    );
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Filter />);
    const trigger = screen.getByRole("button", { name: "Filter" });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("closes from a close button inside it", async () => {
    const user = userEvent.setup();
    render(<Filter />);
    await user.click(screen.getByRole("button", { name: "Filter" }));
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("closes on a click outside and leaves the page usable", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Filter />
        <Button onClick={onClick}>Elsewhere</Button>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Filter" }));
    expect(screen.getByRole("button", { name: "Elsewhere" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
