import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, userEvent, waitFor, within } from "@storybook/test";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@nikolayvalev/design-system";

/**
 * DropdownMenu and Select, built on Radix Primitives and styled with
 * `--vde-*` tokens. The open stories are the visual baselines; the
 * keyboard stories walk the arrow keys, typeahead and Escape in a real
 * browser.
 */
function ListToolbar({
  menuOpen,
  selectOpen,
}: {
  menuOpen?: boolean;
  selectOpen?: boolean;
}): JSX.Element {
  const [showFinished, setShowFinished] = React.useState(true);
  const [density, setDensity] = React.useState("comfortable");

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>Summer reading</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-56 space-y-2">
            <Label htmlFor="list-sort">Sort by</Label>
            <Select defaultValue="recent" name="sort" defaultOpen={selectOpen}>
              <SelectTrigger id="list-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Your activity</SelectLabel>
                  <SelectItem value="recent">Recently added</SelectItem>
                  <SelectItem value="progress">Reading progress</SelectItem>
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>The book</SelectLabel>
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="author">Author</SelectItem>
                  <SelectItem value="length" disabled>
                    Length
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <DropdownMenu defaultOpen={menuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">List actions</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-60">
              <DropdownMenuItem>
                Rename<DropdownMenuShortcut>R</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                Share with club<DropdownMenuShortcut>S</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem disabled>Export as PDF</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={showFinished}
                onCheckedChange={setShowFinished}
                // Keep the menu open so several settings can be changed in one go.
                onSelect={(event) => event.preventDefault()}
              >
                Show finished books
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Density</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={density}
                onValueChange={setDensity}
              >
                <DropdownMenuRadioItem value="comfortable">
                  Comfortable
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="compact">
                  Compact
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive>Delete list</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}

const meta = {
  title: "Components/Menu and Select",
  tags: ["ready"],
  component: ListToolbar,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ListToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The open stories check the whole document, so the list in its portal is
 * covered. `aria-hidden-focus` is off for them: an open menu or select hides
 * the page from assistive technology while focus stays in the list, which is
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

export const MenuOpen: Story = {
  args: { menuOpen: true },
  parameters: overlayA11y,
};

export const SelectOpen: Story = {
  args: { selectOpen: true },
  parameters: overlayA11y,
};

export const MenuKeyboard: Story = {
  tags: ["skip-visual"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "List actions" });

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await page.findByRole("menu");
    await waitFor(() =>
      expect(page.getByRole("menuitem", { name: /Rename/ })).toHaveFocus(),
    );

    // Down skips the disabled item. The checkbox keeps the menu open; typing jumps to a match.
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(
      page.getByRole("menuitemcheckbox", { name: "Show finished books" }),
    ).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(
      page.getByRole("menuitemcheckbox", { name: "Show finished books" }),
    ).toHaveAttribute("aria-checked", "false");
    await userEvent.keyboard("c");
    await expect(
      page.getByRole("menuitemradio", { name: "Comfortable" }),
    ).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const SelectKeyboard: Story = {
  tags: ["skip-visual"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const combobox = canvas.getByRole("combobox", { name: "Sort by" });

    combobox.focus();
    await userEvent.keyboard("{Enter}");
    await page.findByRole("listbox");
    await waitFor(() =>
      expect(
        page.getByRole("option", { name: "Recently added" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
    await expect(combobox).toHaveTextContent("Title");
    await expect(combobox).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await page.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("listbox")).toBeNull());
    await expect(combobox).toHaveTextContent("Title");
  },
};
