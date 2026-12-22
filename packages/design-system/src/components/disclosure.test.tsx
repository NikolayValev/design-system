// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./Accordion";

afterEach(cleanup);

function BookTabs(
  props: Partial<React.ComponentProps<typeof Tabs>> & {
    disableNotes?: boolean;
  },
) {
  const { disableNotes, ...rest } = props;
  return (
    <Tabs defaultValue="overview" {...rest}>
      <TabsList aria-label="Book">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="notes" disabled={disableNotes}>
          Notes
        </TabsTrigger>
        <TabsTrigger value="quotes">Quotes</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview panel</TabsContent>
      <TabsContent value="notes">Notes panel</TabsContent>
      <TabsContent value="quotes">Quotes panel</TabsContent>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("renders a named tab list with the selected panel labelled by its tab", () => {
    render(<BookTabs />);
    expect(
      screen
        .getByRole("tablist", { name: "Book" })
        .getAttribute("aria-orientation"),
    ).toBe("horizontal");
    const tab = screen.getByRole("tab", { name: "Overview" });
    expect(tab.getAttribute("aria-selected")).toBe("true");
    const panel = screen.getByRole("tabpanel", { name: "Overview" });
    expect(panel.textContent).toBe("Overview panel");
    expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    expect(screen.queryByText("Notes panel")).toBeNull();
  });

  it("is one Tab stop, and Tab from the list goes to the panel", async () => {
    const user = userEvent.setup();
    render(<BookTabs />);
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Overview" }),
    );
    expect(screen.getByRole("tab", { name: "Notes" }).tabIndex).toBe(-1);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("tabpanel"));
  });

  it("moves and selects with the arrow keys, wrapping at the ends", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<BookTabs onValueChange={onValueChange} />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Notes" }),
    );
    expect(screen.getByRole("tabpanel").textContent).toBe("Notes panel");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Overview" }),
    );
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Quotes" }),
    );
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([
      "notes",
      "quotes",
      "overview",
      "quotes",
    ]);
  });

  it("jumps with Home and End and skips disabled tabs", async () => {
    const user = userEvent.setup();
    render(<BookTabs disableNotes />);
    await user.tab();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Quotes" }),
    );
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Overview" }),
    );
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Quotes" }),
    );
  });

  it("in manual mode, arrows move focus and Enter selects", async () => {
    const user = userEvent.setup();
    render(<BookTabs activationMode="manual" />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Notes" }),
    );
    expect(screen.getByRole("tabpanel").textContent).toBe("Overview panel");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("tabpanel").textContent).toBe("Notes panel");
  });

  it("uses Up and Down when vertical", async () => {
    const user = userEvent.setup();
    render(<BookTabs orientation="vertical" />);
    expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe(
      "vertical",
    );
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Notes" }),
    );
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Notes" }),
    );
  });

  it("reports one change per click and follows a controlled value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <BookTabs value="overview" onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole("tab", { name: "Quotes" }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("quotes");
    expect(screen.getByRole("tabpanel").textContent).toBe("Overview panel");
    rerender(<BookTabs value="quotes" onValueChange={onValueChange} />);
    expect(screen.getByRole("tabpanel").textContent).toBe("Quotes panel");
  });

  it("throws when a part is used outside Tabs", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TabsTrigger value="x">X</TabsTrigger>)).toThrow(
      "TabsTrigger must be rendered inside Tabs",
    );
    spy.mockRestore();
  });
});

function Faq(props: Partial<React.ComponentProps<typeof Accordion>>) {
  const base = { type: "single", defaultValue: "shipping" } as const;
  return (
    <Accordion {...base} {...(props as object)}>
      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping</AccordionTrigger>
        <AccordionContent>Ships in two days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Returns</AccordionTrigger>
        <AccordionContent>Thirty days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="gifts" disabled>
        <AccordionTrigger>Gifts</AccordionTrigger>
        <AccordionContent>Wrapped on request.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

describe("Accordion", () => {
  it("puts each trigger in a heading and wires it to a labelled region", () => {
    render(<Faq />);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    const trigger = screen.getByRole("button", { name: "Shipping" });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const region = screen.getByRole("region", { name: "Shipping" });
    expect(trigger.getAttribute("aria-controls")).toBe(region.id);
    const closed = screen.getByRole("button", { name: "Returns" });
    expect(closed.getAttribute("aria-expanded")).toBe("false");
    expect(
      document.getElementById(closed.getAttribute("aria-controls")!)?.hidden,
    ).toBe(true);
  });

  it("uses the heading level it is given", () => {
    render(<Faq headingLevel={2} />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
  });

  it("in single mode, opening one closes the other, and the open one can close", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Faq onValueChange={onValueChange as never} />);
    await user.click(screen.getByRole("button", { name: "Returns" }));
    expect(
      screen
        .getByRole("button", { name: "Shipping" })
        .getAttribute("aria-expanded"),
    ).toBe("false");
    expect(screen.getByRole("region", { name: "Returns" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Returns" }));
    expect(screen.queryByRole("region")).toBeNull();
    expect(onValueChange.mock.calls).toEqual([["returns"], [null]]);
  });

  it("keeps the open section open when collapsible is false", async () => {
    const user = userEvent.setup();
    render(<Faq collapsible={false} />);
    await user.click(screen.getByRole("button", { name: "Shipping" }));
    expect(
      screen
        .getByRole("button", { name: "Shipping" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("in multiple mode, keeps several sections open", async () => {
    const user = userEvent.setup();
    render(<Faq type="multiple" defaultValue={["shipping"]} />);
    await user.click(screen.getByRole("button", { name: "Returns" }));
    expect(screen.getAllByRole("region")).toHaveLength(2);
  });

  it("toggles with Enter and Space, and moves with the arrows, Home and End", async () => {
    const user = userEvent.setup();
    render(<Faq />);
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Shipping" }),
    );
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Returns" }),
    );
    await user.keyboard("{Enter}");
    expect(screen.getByRole("region", { name: "Returns" })).toBeTruthy();
    await user.keyboard(" ");
    expect(screen.queryByRole("region", { name: "Returns" })).toBeNull();
    // Gifts is disabled, so Down wraps to the first trigger.
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Shipping" }),
    );
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Returns" }),
    );
    await user.keyboard("{Home}{ArrowUp}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Returns" }),
    );
  });

  it("leaves arrow keys alone inside an open panel", async () => {
    const user = userEvent.setup();
    render(
      <Accordion type="single" defaultValue="a">
        <AccordionItem value="a">
          <AccordionTrigger>A</AccordionTrigger>
          <AccordionContent>
            <input aria-label="Inside" />
          </AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    const input = screen.getByRole("textbox", { name: "Inside" });
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(input);
  });
});
