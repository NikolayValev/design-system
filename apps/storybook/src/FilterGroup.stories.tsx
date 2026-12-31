import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { FilterGroup } from "@nikolayvalev/design-system";

const options = [
  { value: "all", label: "All" },
  { value: "novels", label: "Novels" },
  { value: "history", label: "History" },
  { value: "poems", label: "Poems" },
];

function Example(): JSX.Element {
  const [value, setValue] = useState("novels");
  return (
    <FilterGroup
      label="Filter books"
      options={options}
      value={value}
      onValueChange={setValue}
    />
  );
}

/**
 * A row of buttons that narrows a list, one choice at a time. To keep the
 * choice in the page's address, pair it with `useQueryParam`, as
 * Showcase/Reading lists does.
 */
const meta = {
  title: "Components/Filter Group",
  component: FilterGroup,
  tags: ["autodocs", "experimental"],
  args: {
    label: "Filter books",
    options,
    value: "novels",
    onValueChange: () => {},
  },
  render: () => <Example />,
} satisfies Meta<typeof FilterGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
