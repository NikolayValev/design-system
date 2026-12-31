import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "@storybook/test";
import { ImageGallery, MotionSafeImage } from "@nikolayvalev/design-system";
import { placeholder } from "./docs/placeholder";

const screens = [
  { src: placeholder("The shelf"), alt: "The shelf, with fourteen books" },
  {
    src: placeholder("Adding a book", 1280, 800, true),
    still: placeholder("Adding a book"),
    alt: "Adding a book by its title",
  },
  {
    src: placeholder("A tall page", 1100, 2000),
    alt: "One book's page, top to bottom",
  },
  { src: placeholder("Settings", 1600, 700), alt: "The settings" },
];

const meta = {
  title: "Components/Image Gallery",
  component: ImageGallery,
  tags: ["autodocs", "experimental"],
  args: { label: "Reading app screenshots", images: screens },
} satisfies Meta<typeof ImageGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PhoneScreenshots: Story = {
  args: {
    ratio: "tall",
    images: ["Shelf", "Book", "Notes"].map((name) => ({
      src: placeholder(name, 780, 1690),
      alt: `The ${name.toLowerCase()} screen on a phone`,
    })),
  },
};

/** An animated picture that becomes a still when the device asks for less motion. */
export const AnimatedImage: Story = {
  tags: ["skip-visual"],
  render: () => (
    <MotionSafeImage
      src={placeholder("Moving", 640, 400, true)}
      still={placeholder("Still", 640, 400)}
      alt="A grey square sliding from side to side"
      className="block max-w-full"
    />
  ),
};

// The viewer hides the page behind it, which axe reads as hidden focusable
// controls, and a story has no landmarks. Same exceptions as Dialog.
const viewerA11y = {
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

export const ViewerKeyboard: Story = {
  tags: ["skip-visual"],
  parameters: viewerA11y,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const opener = canvas.getByRole("button", {
      name: "Enlarge: Adding a book by its title",
    });

    const openViewer = async () => {
      opener.focus();
      await userEvent.keyboard("{Enter}");
      return page.findByRole("dialog", { name: "Reading app screenshots" });
    };

    const viewer = await openViewer();
    const next = within(viewer).getByRole("button", { name: "Next image" });
    const before = next.getBoundingClientRect();
    await userEvent.keyboard("{ArrowRight}");
    await expect(
      within(viewer).getByRole("img", {
        name: "One book's page, top to bottom",
      }),
    ).toBeInTheDocument();
    // The buttons stay put while images of different shapes go past.
    await expect(next.getBoundingClientRect().left).toBe(before.left);
    await expect(next.getBoundingClientRect().top).toBe(before.top);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(opener).toHaveFocus();

    // Left open, so the accessibility check covers the viewer.
    await openViewer();
  },
};
