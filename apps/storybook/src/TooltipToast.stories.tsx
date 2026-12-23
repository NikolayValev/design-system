import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "@storybook/test";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  Toaster,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  useToast,
} from "@nikolayvalev/design-system";

/**
 * Tooltip and Toast, built on Radix Primitives and styled with `--vde-*`
 * tokens. The open stories are the visual baselines; the interaction
 * stories walk focus, Escape and the toast's action in a real browser.
 */
const shareIcon = (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    className="h-4 w-4"
  >
    <circle cx="4" cy="8" r="2" />
    <circle cx="12" cy="4" r="2" />
    <circle cx="12" cy="12" r="2" />
    <path d="M5.8 7l4.4-2M5.8 9l4.4 2" />
  </svg>
);

function ListHeader({ tooltipOpen }: { tooltipOpen?: boolean }): JSX.Element {
  const { toast } = useToast();
  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>Summer reading</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <Tooltip defaultOpen={tooltipOpen}>
          <TooltipTrigger asChild>
            <Button variant="outline" aria-label="Share list">
              {shareIcon}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Share with your book club</TooltipContent>
        </Tooltip>
        <Button
          variant="destructive"
          onClick={() =>
            toast({
              title: "List deleted",
              description: "14 books moved to your library.",
              action: {
                label: "Undo",
                altText: "Restore the list from Trash",
                onClick: () => {},
              },
            })
          }
        >
          Delete list
        </Button>
      </CardContent>
    </Card>
  );
}

function Page({ tooltipOpen }: { tooltipOpen?: boolean }): JSX.Element {
  return (
    <Toaster>
      <TooltipProvider delayDuration={200}>
        <ListHeader tooltipOpen={tooltipOpen} />
      </TooltipProvider>
    </Toaster>
  );
}

const meta = {
  title: "Components/Tooltip and Toast",
  tags: ["ready"],
  component: Page,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The open stories check the whole document, so content in a portal is
 * covered. `region` is off for them: a story is a fragment, not a page, so
 * it has no landmarks for the card to sit in.
 */
const wholeDocumentA11y = {
  a11y: {
    context: "body",
    config: { rules: [{ id: "region", enabled: false }] },
  },
};

export const TooltipOpen: Story = {
  args: { tooltipOpen: true },
  parameters: wholeDocumentA11y,
};

/** A success and a failure toast, held open for the baseline. */
export const Toasts: Story = {
  parameters: wholeDocumentA11y,
  render: () => (
    <ToastProvider label="Notifications" duration={Infinity}>
      <Toast open>
        <ToastTitle>List deleted</ToastTitle>
        <ToastDescription>14 books moved to your library.</ToastDescription>
        <ToastAction altText="Restore the list from Trash">Undo</ToastAction>
        <ToastClose />
      </Toast>
      <Toast open variant="danger">
        <ToastTitle>Couldn't share the list</ToastTitle>
        <ToastDescription>
          Check your connection and try again.
        </ToastDescription>
        <ToastClose />
      </Toast>
      <ToastViewport />
    </ToastProvider>
  ),
};

export const TooltipKeyboard: Story = {
  tags: ["skip-visual"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const share = canvas.getByRole("button", { name: "Share list" });

    await userEvent.tab();
    await expect(share).toHaveFocus();
    const tooltip = await page.findByRole("tooltip");
    await expect(tooltip).toHaveTextContent("Share with your book club");
    await expect(share).toHaveAccessibleDescription(
      "Share with your book club",
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("tooltip")).toBeNull());
    await expect(share).toHaveFocus();
    share.blur();
  },
};

export const ToastFromAction: Story = {
  tags: ["skip-visual"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("button", { name: "Delete list" }));
    const region = page.getByRole("region", { name: /Notifications/ });
    await waitFor(() => expect(region).toHaveTextContent("List deleted"));
    await userEvent.click(page.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(region).not.toHaveTextContent("List deleted"));
  },
};
