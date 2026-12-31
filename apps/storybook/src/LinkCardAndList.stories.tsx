import type { Meta, StoryObj } from "@storybook/react";
import { LinkCard, LinkList, LinkListItem } from "@nikolayvalev/design-system";
import { placeholder } from "./docs/placeholder";

/**
 * Two ways to list pages you can open. `LinkCard` is for things people pick by
 * looking; `LinkList` is for things they pick by reading. In both, the whole
 * card or row is the link, and its name is only the heading.
 */
const meta = {
  title: "Components/Link Card and List",
  component: LinkCard,
  tags: ["autodocs", "experimental"],
  args: {
    href: "#summer",
    heading: "Summer reading",
    description: "Fourteen books, picked by vote. Three finished.",
    meta: "Club · 14 books",
    media: <img src={placeholder("Summer reading")} alt="" />,
  },
} satisfies Meta<typeof LinkCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Card: Story = {
  render: (args) => (
    <div className="max-w-sm">
      <LinkCard {...args} />
    </div>
  ),
};

export const List: Story = {
  render: () => (
    <LinkList aria-label="Reading lists">
      <LinkListItem
        href="#summer"
        heading="Summer reading"
        description="Fourteen books, picked by vote. Three finished."
        meta="Club"
      />
      <LinkListItem
        href="#lighthouses"
        heading="Lighthouses"
        description="Novels and histories with a lamp room in them."
        meta="Own"
      />
      <LinkListItem href="#empty" heading="Nothing in it yet" meta="Own" />
    </LinkList>
  ),
};
