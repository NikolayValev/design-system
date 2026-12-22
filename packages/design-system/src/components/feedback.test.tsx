// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import React from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./Tooltip";
import { Toaster, useToast, type ToastOptions } from "./Toast";

beforeAll(() => {
  // jsdom lacks pointer capture, used by the toast's swipe handling.
  const proto = window.HTMLElement.prototype as unknown as Record<
    string,
    unknown
  >;
  proto.hasPointerCapture ??= () => false;
  proto.setPointerCapture ??= () => {};
  proto.releasePointerCapture ??= () => {};
  // Radix's popper measures the trigger with ResizeObserver, which jsdom lacks.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

afterEach(cleanup);

function ShareButton() {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button aria-label="Share list">S</Button>
        </TooltipTrigger>
        <TooltipContent>Share with your book club</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

describe("Tooltip", () => {
  it("opens on keyboard focus and describes the trigger", async () => {
    const user = userEvent.setup();
    render(<ShareButton />);
    await user.tab();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip.textContent).toBe("Share with your book club");
    const trigger = screen.getByRole("button", { name: "Share list" });
    expect(trigger.getAttribute("aria-describedby")).toBe(tooltip.id);
  });

  it("opens on hover and closes when the trigger is pressed", async () => {
    const user = userEvent.setup();
    render(<ShareButton />);
    const trigger = screen.getByRole("button", { name: "Share list" });
    await user.hover(trigger);
    await screen.findByRole("tooltip");
    await user.click(trigger);
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("closes on Escape and keeps focus on the trigger", async () => {
    const user = userEvent.setup();
    render(<ShareButton />);
    await user.tab();
    await screen.findByRole("tooltip");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Share list" }),
    );
  });
});

function Trigger({ options }: { options: ToastOptions }) {
  const { toast } = useToast();
  return <Button onClick={() => toast(options)}>Notify</Button>;
}

describe("Toaster and useToast", () => {
  it("shows a toast in a named notifications region", async () => {
    const user = userEvent.setup();
    render(
      <Toaster>
        <Trigger
          options={{
            title: "List deleted",
            description: "14 books moved to your library.",
          }}
        />
      </Toaster>,
    );
    const region = screen.getByRole("region", { name: /Notifications/ });
    await user.click(screen.getByRole("button", { name: "Notify" }));
    const title = await screen.findByText("List deleted");
    expect(region.contains(title)).toBe(true);
    expect(region.textContent).toContain("14 books moved to your library.");
  });

  it("runs the action and dismisses from the close button", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    render(
      <Toaster>
        <Trigger
          options={{
            title: "List deleted",
            action: {
              label: "Undo",
              altText: "Restore it from Trash",
              onClick: onUndo,
            },
          }}
        />
      </Toaster>,
    );
    await user.click(screen.getByRole("button", { name: "Notify" }));
    await user.click(await screen.findByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Notify" }));
    await user.click(await screen.findByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(screen.queryByText("List deleted")).toBeNull());
  });

  it("closes by itself after its duration", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <Toaster>
        <Trigger options={{ title: "Saved", duration: 1000 }} />
      </Toaster>,
    );
    await user.click(screen.getByRole("button", { name: "Notify" }));
    expect(await screen.findByText("Saved")).toBeTruthy();
    await act(async () => {
      vi.advanceTimersByTime(1500);
    });
    await waitFor(() => expect(screen.queryByText("Saved")).toBeNull());
    vi.useRealTimers();
  });

  it("keeps only the newest toasts up to the limit", async () => {
    const user = userEvent.setup();
    function Many() {
      const { toast } = useToast();
      return (
        <Button
          onClick={() => {
            ["One", "Two", "Three"].forEach((title) => toast({ title }));
          }}
        >
          Notify
        </Button>
      );
    }
    render(
      <Toaster limit={2}>
        <Many />
      </Toaster>,
    );
    await user.click(screen.getByRole("button", { name: "Notify" }));
    await screen.findByText("Three");
    expect(screen.queryByText("One")).toBeNull();
    expect(screen.getByText("Two")).toBeTruthy();
  });

  it("throws when useToast is used outside a Toaster", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Trigger options={{ title: "x" }} />)).toThrow(
      "useToast must be used inside a Toaster",
    );
    spy.mockRestore();
  });
});
