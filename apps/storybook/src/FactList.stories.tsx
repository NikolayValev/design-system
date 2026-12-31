import type { Meta, StoryObj } from "@storybook/react";
import { FactList } from "@nikolayvalev/design-system";

const meta = {
  title: "Components/Fact List",
  component: FactList,
  tags: ["autodocs", "experimental"],
  args: {
    facts: [
      { label: "Author", value: "Tove Jansson" },
      { label: "Published", value: "1972" },
      {
        label: "On your lists",
        value: "Summer reading, Islands, Books to give to people",
      },
      {
        label: "ISBN",
        value: <span className="slashed-zero">978-0-9542217-1-3</span>,
      },
    ],
  },
} satisfies Meta<typeof FactList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="max-w-md">
      <FactList {...args} />
    </div>
  ),
};
