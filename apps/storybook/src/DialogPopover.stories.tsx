import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "@storybook/test";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@nikolayvalev/design-system";

/**
 * Dialog and Popover, built on Radix Primitives for focus management and
 * dismissal, styled only with `--vde-*` tokens. The open stories are the
 * visual baselines; the keyboard stories walk focus trapping, Escape and
 * focus return in a real browser.
 */
const body =
  "m-0 [font-size:var(--vde-font-size-body)] [line-height:var(--vde-line-height-normal)]";

function ListPage({
  dialogOpen,
  popoverOpen,
}: {
  dialogOpen?: boolean;
  popoverOpen?: boolean;
}): JSX.Element {
  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>Summer reading</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className={body}>14 books, 3 finished. Shared with the book club.</p>
        <div className="flex flex-wrap gap-3">
          <Popover defaultOpen={popoverOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline">Filter</Button>
            </PopoverTrigger>
            <PopoverContent aria-labelledby="filter-heading" align="start">
              <div className="space-y-4">
                <h2
                  id="filter-heading"
                  className="m-0 font-medium [font-size:var(--vde-font-size-body)]"
                >
                  Filter books
                </h2>
                <p className="m-0 [font-size:var(--vde-font-size-ui)] [color:var(--vde-color-muted-foreground)]">
                  Show only books by one author.
                </p>
                <PopoverClose asChild>
                  <Button size="sm">Apply filter</Button>
                </PopoverClose>
              </div>
            </PopoverContent>
          </Popover>

          <Dialog defaultOpen={dialogOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive">Delete list</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete "Summer reading"?</DialogTitle>
                <DialogDescription>
                  The list goes away for everyone in the club. The 14 books stay
                  in your library.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <Label htmlFor="confirm-list-name">
                  Type the list name to confirm
                </Label>
                <Input id="confirm-list-name" autoComplete="off" />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button variant="destructive">Delete list</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}

const meta = {
  title: "Components/Dialog and Popover",
  tags: ["ready"],
  component: ListPage,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ListPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The open stories check the whole document, so the overlay in its portal is
 * covered. `aria-hidden-focus` is off for them: a modal overlay hides the
 * page from assistive technology while focus is trapped inside it, which is
 * the intended behavior, but axe still sees focusable buttons in the hidden
 * page and flags them. `region` is off too: a story is a fragment, not a
 * page, so it has no landmarks for the portal content to sit in. Landmarks
 * are the host page's job.
 */
const overlayA11y = {
  a11y: {
    context: "body",
    config: {
      rules: [
        { id: "aria-hidden-focus", enabled: false },
        { id: "region", enabled: false },
      ],
    },
  },
};

export const DialogOpen: Story = {
  args: { dialogOpen: true },
  parameters: overlayA11y,
};

export const PopoverOpen: Story = {
  args: { popoverOpen: true },
  parameters: overlayA11y,
};

export const DialogKeyboard: Story = {
  tags: ["skip-visual"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Delete list" });

    await userEvent.click(trigger);
    const dialog = await page.findByRole("dialog", {
      name: 'Delete "Summer reading"?',
    });
    await expect(dialog).toHaveAccessibleDescription(
      "The list goes away for everyone in the club. The 14 books stay in your library.",
    );
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    );

    // Focus stays inside, both ways round.
    for (let i = 0; i < 5; i += 1) {
      await userEvent.tab();
      await expect(dialog.contains(document.activeElement)).toBe(true);
    }
    for (let i = 0; i < 5; i += 1) {
      await userEvent.tab({ shift: true });
      await expect(dialog.contains(document.activeElement)).toBe(true);
    }

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const PopoverKeyboard: Story = {
  tags: ["skip-visual"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Filter" });

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const panel = await page.findByRole("dialog", { name: "Filter books" });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() =>
      expect(panel.contains(document.activeElement)).toBe(true),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(trigger).toHaveFocus();

    await userEvent.keyboard(" ");
    await page.findByRole("dialog", { name: "Filter books" });
    await userEvent.click(page.getByRole("button", { name: "Apply filter" }));
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
  },
};
